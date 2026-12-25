// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 Archgate
/**
 * Performance regression tests for CLI startup and exit latency: leaked
 * timers holding the event loop open, and import-time cost such as a static
 * `inquirer` import. Commands run end-to-end via `Bun.spawn`, and the fastest
 * of several runs counts: a regression slows every run, load only some.
 */

import { describe, expect, test } from "bun:test";
import { resolve } from "node:path";

const CLI_PATH = resolve(import.meta.dir, "..", "..", "src", "cli.ts");

/**
 * Ceiling for a trivially-fast command. Normal runs sit well under 2s even on
 * slow CI, while a leaked exit-path timer pushes them to 3.5-4s, so 4000ms
 * separates the two with headroom.
 *
 * @see https://github.com/archgate/cli/pull/213 — the leak this budget guards
 */
const FAST_COMMAND_MAX_MS = 4000;

/**
 * Run the CLI with the given args and return the wall-clock duration.
 *
 * `NODE_ENV=test` suppresses event capture, so no real traffic is sent while
 * the telemetry and Sentry SDKs still initialize and flush — the path a timer
 * leak lives on. `ARCHGATE_TELEMETRY` stays unset to exercise the enabled path.
 *
 * @param args - Arguments passed to the CLI after the script path.
 * @param timeoutMs - Kill the command after this long and report the time.
 * @returns Wall-clock milliseconds from spawn to process exit.
 * @throws When the command fails by itself, since a crash can look fast.
 */
async function timeCli(args: string[], timeoutMs: number): Promise<number> {
  const start = performance.now();
  const proc = Bun.spawn(["bun", "run", CLI_PATH, ...args], {
    stdout: "pipe",
    stderr: "pipe",
    timeout: timeoutMs,
    env: {
      ...process.env,
      NO_COLOR: "1",
      NODE_ENV: "test",
      // Intentionally NOT disabling telemetry — we want the SDK init +
      // flush path to run so any leaked timer shows up as a wall-clock
      // regression. The NODE_ENV=test guard suppresses event delivery.
    },
  });

  // Drained concurrently with the exit wait so a full pipe cannot block it.
  const [stdout, stderr, exitCode] = await Promise.all([
    new Response(proc.stdout).text(),
    new Response(proc.stderr).text(),
    proc.exited,
  ]);
  const elapsed = performance.now() - start;
  if (exitCode !== 0 && elapsed < timeoutMs) {
    throw new Error(
      `\`archgate ${args.join(" ")}\` exited with ${exitCode}:\n${stdout}${stderr}`
    );
  }
  return elapsed;
}

/** Runs a command gets to meet its budget before the test fails. */
const MAX_ATTEMPTS = 5;

/** Window all runs share, inside the suite's 60s per-test timeout. */
const RETRY_WINDOW_MS = 45_000;

/**
 * Time a command until one run meets the budget, or the attempts or the
 * retry window run out.
 *
 * @param args - Arguments passed to the CLI.
 * @param budgetMs - Budget the fastest run must stay under.
 * @param likelyCause - What a genuine regression here usually means.
 * @returns The fastest run, and the message to fail with when it is too slow.
 */
async function fastestRun(
  args: string[],
  budgetMs: number,
  likelyCause: string
): Promise<{ fastest: number; message: string }> {
  const samples: number[] = [];
  let remainingMs = RETRY_WINDOW_MS;
  while (
    samples.length < MAX_ATTEMPTS &&
    remainingMs >= budgetMs &&
    !samples.some((s) => s < budgetMs)
  ) {
    // oxlint-disable-next-line no-await-in-loop -- runs are serial on purpose
    const elapsed = await timeCli(args, remainingMs);
    samples.push(elapsed);
    remainingMs -= Math.ceil(elapsed);
  }
  return {
    fastest: Math.min(...samples),
    message:
      `\`archgate ${args.join(" ")}\` missed its ${budgetMs}ms budget in every run ` +
      `(${samples.map((s) => Math.round(s)).join(", ")}ms). ${likelyCause}`,
  };
}

const LEAKED_TIMER_CAUSE =
  "This usually means a new un-cancelled `setTimeout` / `Bun.sleep` is keeping the event loop alive after the command completes. " +
  "Grep for `Promise.race` + `setTimeout` and make sure every timer id is captured and `clearTimeout`'d in a `.finally`.";

describe("CLI performance — exit tail regression guard", () => {
  test.each(["--version", "--help"])(
    "`%s` finishes within budget (no leaked exit-path timer)",
    async (flag) => {
      const { fastest, message } = await fastestRun(
        [flag],
        FAST_COMMAND_MAX_MS,
        LEAKED_TIMER_CAUSE
      );
      expect(fastest, message).toBeLessThan(FAST_COMMAND_MAX_MS);
    }
  );
});

// ---------------------------------------------------------------------------
// Startup latency budgets
// ---------------------------------------------------------------------------
//
// Tighter than the exit-tail guard above, these protect against import-time
// cost: a static `import inquirer` (~200ms) or a heavy dependency entering the
// top-level import chain. Each sits at ~5x its idle-machine baseline.

/**
 * Budget for commands that do zero project I/O — pure startup + parse +
 * exit. These exercise the full import chain but touch no .archgate/ files.
 */
const STARTUP_ONLY_MAX_MS = 1000;

/**
 * Budget for commands that do light project I/O (read + parse ADR files).
 */
const LIGHT_COMMAND_MAX_MS = 1500;

/**
 * Budget for commands that do heavy project I/O (load rules, scan files,
 * run checks). `check` runs in ~750ms on an idle machine.
 */
const HEAVY_COMMAND_MAX_MS = 4000;

const SLOW_STARTUP_CAUSE =
  "This usually means a heavy dependency was added to the static import chain " +
  "(e.g. inquirer, a new SDK) or an async init is blocking before command parsing. " +
  "Profile with: bun -e \"const t=performance.now(); await import('./src/...'); " +
  'console.log(performance.now()-t)"';

describe("CLI performance — startup latency budget", () => {
  test.each<[string, string[], number]>([
    ["--help", ["--help"], STARTUP_ONLY_MAX_MS],
    ["--version", ["--version"], STARTUP_ONLY_MAX_MS],
    ["adr list", ["adr", "list"], LIGHT_COMMAND_MAX_MS],
    ["check", ["check"], HEAVY_COMMAND_MAX_MS],
  ])("`%s` stays within its startup budget", async (_label, args, budgetMs) => {
    const { fastest, message } = await fastestRun(
      args,
      budgetMs,
      SLOW_STARTUP_CAUSE
    );
    expect(fastest, message).toBeLessThan(budgetMs);
  });
});
