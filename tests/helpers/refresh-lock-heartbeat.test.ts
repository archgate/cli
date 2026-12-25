// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 Archgate
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  setSystemTime,
  spyOn,
  test,
} from "bun:test";
import * as fs from "node:fs";
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { withRefreshLock } from "../../src/helpers/refresh-lock";
import { safeRmSync } from "../test-utils";

/** The name a live holder that sorts before any new caller would file. */
const HOLDER = `${String(1).padStart(15, "0")}-00000000-0000-4000-8000-000000000000`;

/** A clock that only `Bun.sleep` moves, so machine load cannot affect it. */
interface VirtualClock {
  /** Virtual milliseconds slept so far. */
  elapsed: () => number;
}

/** Undoes the installed clock; the suite's teardown runs it. */
let restoreClock: (() => void) | undefined;

/**
 * Replace the wall clock, the monotonic clock, and `Bun.sleep` with one
 * virtual clock until the test ends. Install it before filing entries, whose
 * ages it measures.
 *
 * @param lateMs - How much longer than requested every sleep lasts.
 * @param onAdvance - Runs after each sleep with the virtual time elapsed.
 */
function installVirtualClock({
  lateMs = 0,
  onAdvance,
}: {
  lateMs?: number;
  onAdvance?: (elapsed: number) => void;
} = {}): VirtualClock {
  const wall = Date.now();
  const mono = performance.now();
  let elapsed = 0;
  const monoSpy = spyOn(performance, "now");
  const sleepSpy = spyOn(Bun, "sleep");
  restoreClock = () => {
    sleepSpy.mockRestore();
    monoSpy.mockRestore();
    setSystemTime();
  };
  setSystemTime(new Date(wall));
  monoSpy.mockImplementation(() => mono + elapsed);
  sleepSpy.mockImplementation(async (ms) => {
    elapsed += Number(ms) + lateMs;
    setSystemTime(new Date(wall + elapsed));
    onAdvance?.(elapsed);
  });
  return { elapsed: () => elapsed };
}

// A waiter refreshes its entry while it polls, because other callers remove
// entries left untouched for `staleMs`.
describe("withRefreshLock heartbeat", () => {
  let tempDir: string;
  let lockDir: string;

  beforeEach(() => {
    tempDir = mkdtempSync(join(tmpdir(), "archgate-refresh-heartbeat-"));
    lockDir = join(tempDir, "refresh-lock");
  });

  afterEach(() => {
    restoreClock?.();
    restoreClock = undefined;
    safeRmSync(tempDir);
  });

  /** A live entry filed by another process that holds the lock. */
  function holderEntry(): string {
    mkdirSync(lockDir, { recursive: true });
    const path = join(lockDir, HOLDER);
    writeFileSync(path, "4242");
    return path;
  }

  // Others reap entries untouched for `staleMs`, so a waiter whose refreshes
  // keep failing withdraws before it can be mistaken for dead.
  test("withdraws once its refreshes have failed for half the stale window", async () => {
    const clock = installVirtualClock();
    holderEntry();
    const touchSpy = spyOn(fs, "utimesSync").mockImplementation(() => {
      throw Object.assign(new Error("denied"), { code: "EPERM" });
    });
    try {
      let ran = false;
      await withRefreshLock(
        async () => {
          ran = true;
          expect(readdirSync(lockDir)).toEqual([HOLDER]);
        },
        lockDir,
        { staleMs: 60, waitMs: 5_000, pollMs: 5 }
      );
      expect(ran).toBe(true);
      expect(clock.elapsed()).toBeGreaterThanOrEqual(30);
      expect(clock.elapsed()).toBeLessThan(60);
    } finally {
      touchSpy.mockRestore();
    }
  });

  // A poll interval longer than the stale window must not let a waiter sleep
  // past the point where others would reap it.
  test("withdraws on time when polls are slower than the stale window", async () => {
    const clock = installVirtualClock();
    holderEntry();
    const touchSpy = spyOn(fs, "utimesSync").mockImplementation(() => {
      throw Object.assign(new Error("denied"), { code: "EPERM" });
    });
    try {
      await withRefreshLock(async () => {}, lockDir, {
        staleMs: 60,
        pollMs: 1_000,
        waitMs: 5_000,
      });
      expect(clock.elapsed()).toBeLessThan(60);
    } finally {
      touchSpy.mockRestore();
    }
  });

  // The second case makes every timer fire late: a healthy waiter must still
  // refresh before its withdrawal point rather than give up.
  test.each([0, 50])(
    "stays in line when polls are slower than the stale window and timers fire %i ms late",
    async (lateMs) => {
      const realTouch = fs.utimesSync;
      const holder = join(lockDir, HOLDER);
      const clock = installVirtualClock({
        lateMs,
        // The holder keeps its own entry fresh, then finishes.
        onAdvance: (elapsed) => {
          if (elapsed >= 1_000) fs.rmSync(holder, { force: true });
          else realTouch(holder, new Date(), new Date());
        },
      });
      holderEntry();
      const touched: number[] = [];
      const touchSpy = spyOn(fs, "utimesSync").mockImplementation((...args) => {
        touched.push(clock.elapsed());
        realTouch(...args);
      });
      try {
        await withRefreshLock(
          async () => {
            // It acquired the lock once the holder finished, rather than
            // withdrawing and running while the holder's entry still stood.
            expect(existsSync(holder)).toBe(false);
            expect(readdirSync(lockDir)).toHaveLength(1);
          },
          lockDir,
          { staleMs: 400, pollMs: 1_000, waitMs: 5_000 }
        );
        expect(clock.elapsed()).toBeLessThan(1_200);
        // Several refreshes, so the gap check below compares real intervals.
        expect(touched.length).toBeGreaterThanOrEqual(3);
        const gaps = touched.slice(1).map((at, i) => at - (touched[i] ?? at));
        expect(gaps.filter((gap) => gap >= 400)).toEqual([]);
      } finally {
        touchSpy.mockRestore();
      }
    }
  );

  test("keeps waiting through a refresh failure that recovers", async () => {
    const holder = holderEntry();
    let touches = 0;
    const realTouch = fs.utimesSync;
    const touchSpy = spyOn(fs, "utimesSync").mockImplementation((...args) => {
      touches += 1;
      if (touches === 1) {
        throw Object.assign(new Error("busy"), { code: "EBUSY" });
      }
      // The holder finishes once this waiter has refreshed successfully.
      fs.rmSync(holder, { force: true });
      realTouch(...args);
    });
    try {
      await withRefreshLock(
        async () => {
          // Still filed: it ran holding the lock, not after withdrawing.
          expect(readdirSync(lockDir)).toHaveLength(1);
          expect(existsSync(holder)).toBe(false);
        },
        lockDir,
        { staleMs: 10_000, waitMs: 5_000, pollMs: 5 }
      );
      expect(touches).toBeGreaterThan(1);
    } finally {
      touchSpy.mockRestore();
    }
  });

  // Waiters reap entries by age, so the holder's must be refreshed for as long
  // as the task runs. Aging it by hand, with no waiter to reap it, keeps the
  // outcome independent of how promptly the refresh timer fires.
  test("keeps the holder's entry fresh for as long as its task runs", async () => {
    const abandoned = new Date(0);
    const staleMs = 100;
    const intervalSpy = spyOn(globalThis, "setInterval");
    let refreshes = 0;
    try {
      await withRefreshLock(
        async () => {
          const path = join(lockDir, readdirSync(lockDir)[0]);
          const giveUpAt = performance.now() + 20_000;
          fs.utimesSync(path, abandoned, abandoned);
          while (refreshes < 2 && performance.now() < giveUpAt) {
            // oxlint-disable-next-line no-await-in-loop -- polling for a timer
            await Bun.sleep(5);
            if (statSync(path).mtimeMs > 0) {
              refreshes += 1;
              fs.utimesSync(path, abandoned, abandoned);
            }
          }
        },
        lockDir,
        { staleMs }
      );

      expect(refreshes).toBe(2);
      // The requested period leaves room for a late refresh before expiry.
      const periods = intervalSpy.mock.calls.map(([, ms]) => ms);
      expect(periods).toHaveLength(1);
      expect(periods[0]).toBeLessThanOrEqual(staleMs / 2);
      expect(readdirSync(lockDir)).toEqual([]);
    } finally {
      intervalSpy.mockRestore();
    }
  });

  test("bounds the first wait when the wall clock stands still", async () => {
    // A wall clock that never passes the entry's timestamp, as after a step
    // backwards, must not hold the caller past `waitMs`.
    const clock = spyOn(Date, "now").mockReturnValue(1_000_000);
    try {
      const started = performance.now();
      const result = await withRefreshLock(async () => "ran", lockDir, {
        waitMs: 50,
      });

      expect(result).toBe("ran");
      expect(performance.now() - started).toBeLessThan(2_000);
      expect(readdirSync(lockDir)).toEqual([]);
    } finally {
      clock.mockRestore();
    }
  });
  test("bounds the wait for a live holder when the wall clock steps back", async () => {
    holderEntry();
    const base = Date.now();
    let calls = 0;
    // Real time while filing and the first wait, then a step back of an hour
    // once the caller is polling the live holder.
    const clock = spyOn(Date, "now").mockImplementation(() => {
      calls++;
      return calls <= 2 ? base + calls : base - 3_600_000;
    });
    try {
      const started = performance.now();
      const result = await withRefreshLock(async () => "ran", lockDir, {
        waitMs: 50,
        pollMs: 5,
      });

      expect(result).toBe("ran");
      expect(performance.now() - started).toBeLessThan(2_000);
      // The caller withdrew its own entry; the live holder's stays.
      expect(readdirSync(lockDir)).toEqual([HOLDER]);
    } finally {
      clock.mockRestore();
    }
  });
});
