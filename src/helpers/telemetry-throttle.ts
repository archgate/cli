// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 Archgate
/**
 * telemetry-throttle.ts — Sends at most one `check` event per repo per hour.
 * Skipped runs are counted in `~/.archgate/telemetry-throttle.json` and sent
 * on the next event as `runs_since_last_event`. Best-effort: concurrent runs
 * may lose a count, and any file error falls back to sending.
 */

import { rename } from "node:fs/promises";

import { z } from "zod";

import { logDebug } from "./log";
import {
  createPathIfNotExists,
  findProjectRoot,
  internalPath,
  tryCurrentDir,
} from "./paths";
import { hashRepoId } from "./repo";

const THROTTLE_FILE = "telemetry-throttle.json";

/** One event per repo per this window. */
export const THROTTLE_WINDOW_MS = 60 * 60 * 1000;

/** Entries untouched for this long are dropped, so the file stays small. */
const ENTRY_TTL_MS = 30 * 24 * 60 * 60 * 1000;

const ThrottleStateSchema = z.record(
  z.string(),
  z.object({ lastSentAt: z.number(), skipped: z.number().int().nonnegative() })
);

type ThrottleState = z.infer<typeof ThrottleStateSchema>;

export interface ThrottleDecision {
  /** Whether this run should send its event. */
  send: boolean;
  /** Runs skipped since the last event sent for this key (only meaningful when `send`). */
  runsSinceLastEvent: number;
}

/**
 * Build the throttle key for a run. Uses the hashed `repo_id` when the repo
 * has a parseable origin remote, otherwise a hash of the project root (or
 * cwd) path, so repos without a remote are still throttled per directory.
 */
export function throttleKey(repoId: string | null): string {
  if (repoId !== null && repoId !== "") return `repo:${repoId}`;
  let dir: string | null = null;
  try {
    dir = findProjectRoot();
  } catch (err) {
    // Deleted cwd: findProjectRoot throws a UserError — fall through.
    logDebug(
      "Telemetry throttle project lookup failed (ignored):",
      String(err)
    );
  }
  dir ??= tryCurrentDir() ?? "unknown";
  return `path:${hashRepoId(dir)}`;
}

/**
 * Decide whether this run sends its event, and record the decision.
 *
 * @param key - From {@link throttleKey}.
 * @param now - Current time in ms; injectable for tests.
 */
export async function consumeThrottle(
  key: string,
  now: number = Date.now()
): Promise<ThrottleDecision> {
  const state = await readState();
  const entry = key in state ? state[key] : undefined;
  const priorSkips = entry?.skipped ?? 0;

  // A clock that moved backwards (now < lastSentAt) counts as outside the window.
  const withinWindow =
    entry !== undefined &&
    now >= entry.lastSentAt &&
    now - entry.lastSentAt < THROTTLE_WINDOW_MS;

  let decision: ThrottleDecision;
  if (withinWindow) {
    entry.skipped++;
    decision = { send: false, runsSinceLastEvent: entry.skipped };
  } else {
    decision = { send: true, runsSinceLastEvent: priorSkips };
    state[key] = { lastSentAt: now, skipped: 0 };
  }

  for (const [k, v] of Object.entries(state)) {
    if (now - v.lastSentAt > ENTRY_TTL_MS) delete state[k];
  }

  // A skip whose count could not be saved would vanish: send instead.
  const saved = await writeState(state);
  if (!saved && !decision.send) {
    return { send: true, runsSinceLastEvent: priorSkips };
  }
  return decision;
}

async function readState(): Promise<ThrottleState> {
  try {
    const file = Bun.file(internalPath(THROTTLE_FILE));
    if (!(await file.exists())) return {};
    const parsed = ThrottleStateSchema.safeParse(await file.json());
    return parsed.success ? parsed.data : {};
  } catch (err) {
    logDebug("Telemetry throttle state read failed (ignored):", String(err));
    return {};
  }
}

/** @returns Whether the state was saved. */
async function writeState(state: ThrottleState): Promise<boolean> {
  try {
    createPathIfNotExists(internalPath());
    const target = internalPath(THROTTLE_FILE);
    // Write then rename so a concurrent reader never sees a half-written file.
    const tmp = `${target}.${process.pid}.tmp`;
    await Bun.write(tmp, JSON.stringify(state));
    await rename(tmp, target);
    return true;
  } catch (err) {
    logDebug("Telemetry throttle state write failed (ignored):", String(err));
    return false;
  }
}
