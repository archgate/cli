// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 Archgate
import { afterEach, beforeEach, describe, expect, spyOn, test } from "bun:test";
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  rmSync,
  utimesSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import * as pathsModule from "../../src/helpers/paths";
import {
  consumeThrottle,
  LOCK_TIMINGS,
  THROTTLE_WINDOW_MS,
  throttleKey,
} from "../../src/helpers/telemetry-throttle";
import { restoreEnv } from "../test-utils";

describe("telemetry-throttle", () => {
  let tempDir: string;
  let originalHome: string | undefined;
  const T0 = Date.UTC(2026, 11, 1, 12, 0, 0);

  function stateFile(): string {
    return join(tempDir, ".archgate", "telemetry-throttle.json");
  }

  function lockDir(): string {
    return join(tempDir, ".archgate", "telemetry-throttle-lock");
  }

  /** File a lock entry the way another run would, stamped `stamp` ms. */
  function lockEntry(stamp: number): string {
    mkdirSync(lockDir(), { recursive: true });
    const name = `${String(stamp).padStart(15, "0")}-${crypto.randomUUID()}`;
    const path = join(lockDir(), name);
    writeFileSync(path, "12345");
    return path;
  }

  beforeEach(() => {
    tempDir = mkdtempSync(join(tmpdir(), "archgate-throttle-test-"));
    originalHome = Bun.env.HOME;
    Bun.env.HOME = tempDir;
  });

  afterEach(() => {
    restoreEnv("HOME", originalHome);
    rmSync(tempDir, { recursive: true, force: true });
  });

  describe("consumeThrottle", () => {
    test("sends the first run and persists the state", async () => {
      expect(await consumeThrottle("repo:a", T0)).toEqual({
        send: true,
        runsSinceLastEvent: 0,
      });
      expect(existsSync(stateFile())).toBe(true);
    });

    test("skips runs inside the window and reports them on the next send", async () => {
      await consumeThrottle("repo:a", T0);
      expect((await consumeThrottle("repo:a", T0 + 1)).send).toBe(false);
      expect(
        (await consumeThrottle("repo:a", T0 + THROTTLE_WINDOW_MS - 1)).send
      ).toBe(false);

      expect(await consumeThrottle("repo:a", T0 + THROTTLE_WINDOW_MS)).toEqual({
        send: true,
        runsSinceLastEvent: 2,
      });
      // The counter resets after a send.
      expect(
        await consumeThrottle("repo:a", T0 + 2 * THROTTLE_WINDOW_MS)
      ).toEqual({ send: true, runsSinceLastEvent: 0 });
    });

    test("keeps separate windows per key", async () => {
      await consumeThrottle("repo:a", T0);
      expect((await consumeThrottle("repo:b", T0 + 1)).send).toBe(true);
    });

    test("sends when the clock moved backwards", async () => {
      await consumeThrottle("repo:a", T0);
      expect((await consumeThrottle("repo:a", T0 - 1000)).send).toBe(true);
    });

    test("starts over from a corrupt state file", async () => {
      mkdirSync(join(tempDir, ".archgate"), { recursive: true });
      await Bun.write(stateFile(), "{not json");

      expect((await consumeThrottle("repo:a", T0)).send).toBe(true);
      expect((await consumeThrottle("repo:a", T0 + 1)).send).toBe(false);
    });

    test("still sends when the state cannot be written", async () => {
      // A file where the ~/.archgate directory should be makes every write fail.
      writeFileSync(join(tempDir, ".archgate"), "not a directory");

      expect(await consumeThrottle("repo:a", T0)).toEqual({
        send: true,
        runsSinceLastEvent: 0,
      });
      expect((await consumeThrottle("repo:a", T0 + 1)).send).toBe(true);
    });

    test("sends instead of skipping when the skip cannot be saved", async () => {
      await consumeThrottle("repo:a", T0);
      await consumeThrottle("repo:a", T0 + 1);
      // A directory at the temp-file path makes the next write fail while
      // the existing state still reads.
      const blocker = `${stateFile()}.${process.pid}.tmp`;
      mkdirSync(blocker);

      // Sent, but the skip already on disk is left for the next saved event.
      expect(await consumeThrottle("repo:a", T0 + 2)).toEqual({
        send: true,
        runsSinceLastEvent: 0,
      });

      // Once writes work again, the earlier skip is reported exactly once.
      rmSync(blocker, { recursive: true });
      expect((await consumeThrottle("repo:a", T0 + 3)).send).toBe(false);
      expect(await consumeThrottle("repo:a", T0 + THROTTLE_WINDOW_MS)).toEqual({
        send: true,
        runsSinceLastEvent: 2,
      });
    });

    test("overlapping runs for one key send exactly one event", async () => {
      const decisions = await Promise.all(
        // One shared time: the lock may serve runs in any order, and distinct
        // injected times would read as a clock rollback.
        Array.from({ length: 5 }, async () => consumeThrottle("repo:a", T0))
      );

      expect(decisions.filter((d) => d.send)).toHaveLength(1);
      expect(await consumeThrottle("repo:a", T0 + THROTTLE_WINDOW_MS)).toEqual({
        send: true,
        runsSinceLastEvent: 4,
      });
    });

    test("leaves no lock entry behind after a run", async () => {
      await consumeThrottle("repo:a", T0);
      expect(readdirSync(lockDir())).toEqual([]);
    });

    test("dates a run that waited for the lock after the lock is taken", async () => {
      const holder = lockEntry(1);
      const run = consumeThrottle("repo:a");
      await Bun.sleep(50);
      const released = Date.now();
      rmSync(holder);

      expect((await run).send).toBe(true);
      // Dated at or after the release, so the window still covers this time;
      // a timestamp from before the wait would fall outside it and send.
      expect(
        (await consumeThrottle("repo:a", released + THROTTLE_WINDOW_MS - 1))
          .send
      ).toBe(false);
    });

    test("decides without the lock when another run holds it too long", async () => {
      await consumeThrottle("repo:a", T0);
      const holder = lockEntry(1);

      expect((await consumeThrottle("repo:a", T0 + 1)).send).toBe(false);
      // The live holder's entry is left alone.
      expect(existsSync(holder)).toBe(true);
    });

    test("reaps a crashed run's entry but never a live run's", async () => {
      const crashed = lockEntry(1);
      const old = (Date.now() - LOCK_TIMINGS.staleMs - 1000) / 1000;
      utimesSync(crashed, old, old);
      const live = lockEntry(2);

      await consumeThrottle("repo:a", T0);

      expect(existsSync(crashed)).toBe(false);
      expect(existsSync(live)).toBe(true);
    });

    test("reports no skips when an expired window cannot be saved", async () => {
      await consumeThrottle("repo:a", T0);
      await consumeThrottle("repo:a", T0 + 1);
      const blocker = `${stateFile()}.${process.pid}.tmp`;
      mkdirSync(blocker);

      // Sent, but the skip on disk is left for the next saved event.
      expect(await consumeThrottle("repo:a", T0 + THROTTLE_WINDOW_MS)).toEqual({
        send: true,
        runsSinceLastEvent: 0,
      });

      // Once writes work again, that skip is reported exactly once.
      rmSync(blocker, { recursive: true });
      expect(
        await consumeThrottle("repo:a", T0 + THROTTLE_WINDOW_MS + 1)
      ).toEqual({ send: true, runsSinceLastEvent: 1 });
      expect(
        await consumeThrottle("repo:a", T0 + 2 * THROTTLE_WINDOW_MS + 2)
      ).toEqual({ send: true, runsSinceLastEvent: 0 });
    });

    test("removes its temp file when the state file cannot be replaced", async () => {
      // A directory where the state file should be makes the rename fail
      // after the temp file was written.
      mkdirSync(stateFile(), { recursive: true });

      expect(await consumeThrottle("repo:a", T0)).toEqual({
        send: true,
        runsSinceLastEvent: 0,
      });
      expect(existsSync(`${stateFile()}.${process.pid}.tmp`)).toBe(false);
      expect(existsSync(stateFile())).toBe(true);
    });

    test("drops entries older than 30 days", async () => {
      await consumeThrottle("repo:old", T0);
      await consumeThrottle("repo:new", T0 + 31 * 24 * THROTTLE_WINDOW_MS);

      expect(await Bun.file(stateFile()).json()).toContainAllKeys(["repo:new"]);
    });
  });

  describe("throttleKey", () => {
    test("uses the repo id when present", () => {
      expect(throttleKey("0f1e2d3c4b5a6978")).toBe("repo:0f1e2d3c4b5a6978");
    });

    test.each([null, ""])(
      "falls back to a hashed path when the repo id is %p",
      (repoId) => {
        expect(throttleKey(repoId)).toMatch(/^path:[0-9a-f]{16}$/u);
      }
    );

    test("falls back to the cwd when the project lookup throws", () => {
      const spy = spyOn(pathsModule, "findProjectRoot").mockImplementation(
        () => {
          throw new Error("cwd deleted");
        }
      );
      try {
        expect(throttleKey(null)).toMatch(/^path:[0-9a-f]{16}$/u);
        expect(spy).toHaveBeenCalledTimes(1);
      } finally {
        spy.mockRestore();
      }
    });
  });
});
