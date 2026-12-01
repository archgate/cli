// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 Archgate
/**
 * telemetry-throttle.ts — Sends at most one `check` event per repo per hour.
 * Skipped runs are counted in `~/.archgate/telemetry-throttle.json` and sent
 * on the next event as `runs_since_last_event`. A lock file serializes runs;
 * any lock or file error falls back to sending (best-effort).
 */

import { randomUUID } from "node:crypto";
import {
  link,
  readFile,
  rename,
  stat,
  unlink,
  writeFile,
} from "node:fs/promises";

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
const LOCK_FILE = "telemetry-throttle.lock";

/** How long a run waits for the lock before sending without it. */
const LOCK_WAIT_MS = 250;
const LOCK_POLL_MS = 10;
/** A lock older than this was left by a crashed run and is removed. */
export const LOCK_STALE_MS = 5000;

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
 * a run that cannot get the lock in time sends.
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
  const token = await acquireLock(performance.now() + LOCK_WAIT_MS);
  if (token === null) return { send: true, runsSinceLastEvent: 0 };
  try {
    return await decide(key, now ?? Date.now());
  } finally {
    await releaseLock(token);
  }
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

  // A skip whose count could not be saved would vanish: send instead. The
  // earlier skips stay in the file for the next saved event, so report none
  // here to avoid counting them twice.
  const saved = await writeState(state);
  if (!saved && !decision.send) {
    return { send: true, runsSinceLastEvent: 0 };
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

function lockPath(): string {
  return internalPath(LOCK_FILE);
}

/**
 * Take the lock by creating its file exclusively, holding a token unique to
 * this attempt. Returns the token, or null if not taken in time.
 */
async function acquireLock(deadline: number): Promise<string | null> {
  const token = `${process.pid}-${randomUUID()}`;
  try {
    createPathIfNotExists(internalPath());
    await writeFile(lockPath(), token, { flag: "wx" });
    return token;
  } catch (err) {
    if (!isErrorCode(err, "EEXIST")) {
      logDebug("Telemetry throttle lock failed (ignored):", String(err));
      return null;
    }
  }
  if (await removeStaleLock()) return acquireLock(deadline);
  if (performance.now() >= deadline) {
    logDebug("Telemetry throttle lock busy; sending without it");
    return null;
  }
  await Bun.sleep(LOCK_POLL_MS);
  return acquireLock(deadline);
}

/** Remove a lock left by a crashed run; true if the lock is gone. */
async function removeStaleLock(): Promise<boolean> {
  try {
    const staleToken = await readFile(lockPath(), "utf8");
    const { mtimeMs } = await stat(lockPath());
    if (Date.now() - mtimeMs <= LOCK_STALE_MS) return false;
    return await removeLockHolding(staleToken);
  } catch (err) {
    // ENOENT: released between our attempts, so retry the acquire at once.
    logDebug("Telemetry throttle stale-lock check:", String(err));
    return isErrorCode(err, "ENOENT");
  }
}

async function releaseLock(token: string): Promise<void> {
  try {
    await removeLockHolding(token);
  } catch (err) {
    logDebug("Telemetry throttle lock release failed (ignored):", String(err));
  }
}

/**
 * Remove the lock only if it still holds `token`. The lock is first renamed
 * aside (atomic), so another run's new lock can never be deleted: if the
 * token differs, it is linked back, which fails rather than overwrite a newer
 * lock. Returns whether the token's lock was removed.
 */
async function removeLockHolding(token: string): Promise<boolean> {
  const aside = `${lockPath()}.${randomUUID()}`;
  await rename(lockPath(), aside);
  try {
    if ((await readFile(aside, "utf8")) === token) return true;
    await link(aside, lockPath());
    return false;
  } finally {
    await unlink(aside);
  }
}

function isErrorCode(err: unknown, code: string): boolean {
  return err instanceof Error && "code" in err && err.code === code;
}
