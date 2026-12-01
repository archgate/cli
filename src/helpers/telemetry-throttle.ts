// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 Archgate
/**
 * telemetry-throttle.ts — Sends at most one `check` event per repo per hour.
 * Skipped runs are counted in `~/.archgate/telemetry-throttle.json` and sent
 * on the next event as `runs_since_last_event`. A lock file serializes runs;
 * any lock or file error falls back to sending (best-effort).
 */

import { rename, rm } from "node:fs/promises";

import { z } from "zod";

import { logDebug } from "./log";
import {
  createPathIfNotExists,
  findProjectRoot,
  internalPath,
  tryCurrentDir,
} from "./paths";
import { withRefreshLock } from "./refresh-lock";
import { hashRepoId } from "./repo";

const THROTTLE_FILE = "telemetry-throttle.json";
const LOCK_DIR = "telemetry-throttle-lock";

/**
 * Lock timings: wait at most 250 ms, then decide without the lock; an entry
 * untouched for 5 s was left by a crashed run and is reaped.
 */
export const LOCK_TIMINGS = { waitMs: 250, pollMs: 10, staleMs: 5000 };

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
 * Decide whether this run sends its event, and record the decision. The
 * read-decide-write runs under a lock so overlapping runs cannot both send;
 * a run that cannot get the lock in time decides without it.
 *
 * @param key - From {@link throttleKey}.
 * @param now - Current time in ms; injectable for tests. Defaults to the time
 * the lock is taken, so a run that waited is never dated before the run that
 * held the lock.
 */
export async function consumeThrottle(
  key: string,
  now?: number
): Promise<ThrottleDecision> {
  // The shared entry-per-run lock (refresh-lock.ts) never removes another
  // run's entry, so cleanup of a crashed run cannot break a live owner.
  return withRefreshLock(
    async () => decide(key, now ?? Date.now()),
    internalPath(LOCK_DIR),
    LOCK_TIMINGS
  );
}

async function decide(key: string, now: number): Promise<ThrottleDecision> {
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

  // Unsaved, the decision cannot stick: send, so a skip never vanishes. The
  // earlier skips stay in the file for the next saved event, so report none
  // here to avoid counting them twice.
  if (!(await writeState(state))) return { send: true, runsSinceLastEvent: 0 };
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
  const target = internalPath(THROTTLE_FILE);
  // Write then rename so a concurrent reader never sees a half-written file.
  const tmp = `${target}.${process.pid}.tmp`;
  try {
    createPathIfNotExists(internalPath());
    await Bun.write(tmp, JSON.stringify(state));
    await rename(tmp, target);
    return true;
  } catch (err) {
    logDebug("Telemetry throttle state write failed (ignored):", String(err));
    // Leave no temp file behind; `force` ignores one that was never written.
    await rm(tmp, { force: true }).catch((rmErr: unknown) => {
      logDebug("Telemetry throttle temp cleanup failed:", String(rmErr));
    });
    return false;
  }
}
