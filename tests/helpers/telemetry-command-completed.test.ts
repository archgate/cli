// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 Archgate

// Covers the single `command_completed` event sent per CLI run and the per-repo
// throttle on repeated `check` runs, against a fake PostHog SDK. NODE_ENV is
// not "test" here, so `trackEvent` reaches the fake client.

import {
  afterEach,
  beforeEach,
  describe,
  expect,
  mock,
  spyOn,
  test,
} from "bun:test";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import * as exitModule from "../../src/helpers/exit";
import * as repoModule from "../../src/helpers/repo";
import type { RepoContext } from "../../src/helpers/repo";
import * as telemetryModule from "../../src/helpers/telemetry";
import { _resetConfigCache } from "../../src/helpers/telemetry-config";
import { THROTTLE_WINDOW_MS } from "../../src/helpers/telemetry-throttle";
import { restoreEnv } from "../test-utils";

interface CapturePayload {
  distinctId: string;
  event: string;
  properties: Record<string, unknown>;
}

const fakeClients: FakePostHog[] = [];

class FakePostHog {
  readonly captures: CapturePayload[] = [];

  constructor() {
    fakeClients.push(this);
  }

  capture(payload: CapturePayload): void {
    this.captures.push(payload);
  }

  async shutdown(): Promise<void> {
    // Nothing queued to deliver.
  }
}

void mock.module("posthog-node", () => ({ PostHog: FakePostHog }));

const MANAGED_ENV_KEYS = ["CI", "HOME", "ARCHGATE_TELEMETRY", "NODE_ENV"];

const FAKE_REPO: RepoContext = {
  isGit: true,
  host: "github",
  owner: "archgate",
  name: "cli",
  repoId: "0f1e2d3c4b5a6978",
  remoteUrl: "https://github.com/archgate/cli.git",
  defaultBranch: "main",
};

function fakeClient(): FakePostHog {
  const client = fakeClients.at(-1);
  if (client === undefined) throw new Error("PostHog was never constructed");
  return client;
}

/** Run async steps one after another; throttle state depends on order. */
async function runSequentially(steps: (() => Promise<void>)[]): Promise<void> {
  await steps.reduce<Promise<void>>(async (previous, step) => {
    await previous;
    await step();
  }, Promise.resolve());
}

describe("telemetry command_completed", () => {
  let tempDir: string;
  const savedEnv = new Map<string, string | undefined>();
  let repoSpy: ReturnType<typeof spyOn<typeof repoModule, "getRepoContext">>;

  beforeEach(() => {
    tempDir = mkdtempSync(join(tmpdir(), "archgate-command-completed-"));
    for (const key of MANAGED_ENV_KEYS) {
      savedEnv.set(key, Bun.env[key]);
      delete Bun.env[key];
    }
    Bun.env.HOME = tempDir;
    // Not "test": `isTestEnvironment()` would otherwise drop every event.
    // Safe only because the PostHog SDK is faked above.
    Bun.env.NODE_ENV = "telemetry-command-completed";
    fakeClients.length = 0;
    repoSpy = spyOn(repoModule, "getRepoContext").mockResolvedValue(FAKE_REPO);
    telemetryModule._resetTelemetry();
    exitModule._resetExitState();
    _resetConfigCache();
  });

  afterEach(() => {
    telemetryModule._resetTelemetry();
    exitModule._resetExitState();
    _resetConfigCache();
    mock.restore();
    for (const [key, value] of savedEnv) restoreEnv(key, value);
    savedEnv.clear();
    rmSync(tempDir, { recursive: true, force: true });
  });

  describe("command_completed", () => {
    const CHECK_RESULT = {
      total_rules: 3,
      passed: 3,
      failed: 0,
      warnings: 0,
      errors: 0,
      rule_errors: 0,
      pass: true,
      output_format: "json",
      used_staged: false,
      used_base: false,
      used_file_filter: false,
      used_adr_filter: false,
      used_strict: false,
    } as const;

    const T0 = Date.UTC(2026, 11, 1, 12, 0, 0);

    function captures(): CapturePayload[] {
      return fakeClient().captures;
    }

    /** Simulate the telemetry of one `check` run ending with `exitCode` at `now`. */
    async function checkRun(exitCode: number, now: number): Promise<void> {
      telemetryModule.recordCommandOptions({ opt_output: true });
      telemetryModule.recordCheckResult(CHECK_RESULT);
      await telemetryModule.trackCommandResult(
        "check",
        exitCode,
        42,
        { outcome: exitCode === 0 ? "success" : "user_error" },
        now
      );
    }

    test("a check run sends exactly one event carrying options, outcome and check fields", async () => {
      await telemetryModule.initTelemetry();
      exitModule.beginCommand("check");
      telemetryModule.recordCommandOptions({
        opt_output: true,
        options_used: ["output"],
      });
      telemetryModule.recordCheckResult(CHECK_RESULT);

      await exitModule.finalizeCommand("check", 0, "success");
      // A second finalize (postAction after exitWith) must not add an event.
      await exitModule.finalizeCommand("check", 0, "success");

      expect(captures()).toHaveLength(1);
      const [event] = captures();
      expect(event.event).toBe("command_completed");
      expect(event.properties).toMatchObject({
        command: "check",
        opt_output: true,
        options_used: ["output"],
        exit_code: 0,
        outcome: "success",
        error_kind: null,
        total_rules: 3,
        pass: true,
        output_format: "json",
        runs_since_last_event: 0,
        repo_id: FAKE_REPO.repoId,
      });
      expect(event.properties.duration_ms).toBeNumber();
    });

    test("ten check runs within an hour send one event; the next carries the skipped runs", async () => {
      await telemetryModule.initTelemetry();

      await runSequentially(
        Array.from(
          { length: 10 },
          (_, i) => async () => checkRun(i % 2, T0 + i * 60_000)
        )
      );
      expect(captures()).toHaveLength(1);

      await checkRun(0, T0 + THROTTLE_WINDOW_MS);
      expect(captures()).toHaveLength(2);
      expect(captures()[1].properties.runs_since_last_event).toBe(9);
    });

    test("throttles runs without a repo_id even when each uses a new directory", async () => {
      repoSpy.mockResolvedValue({ ...FAKE_REPO, repoId: null });
      await telemetryModule.initTelemetry();

      const originalCwd = process.cwd();
      try {
        await runSequentially(
          Array.from({ length: 5 }, (_, i) => async () => {
            process.chdir(mkdtempSync(join(tempDir, "project-")));
            await checkRun(1, T0 + i * 1000);
          })
        );
      } finally {
        process.chdir(originalCwd);
      }
      expect(captures()).toHaveLength(1);

      await checkRun(1, T0 + THROTTLE_WINDOW_MS);
      expect(captures()[1].properties.runs_since_last_event).toBe(4);
    });

    test.each([2, 130])(
      "never throttles a check that exits %d",
      async (exitCode) => {
        await telemetryModule.initTelemetry();

        await checkRun(0, T0);
        await checkRun(exitCode, T0 + 1000);
        await checkRun(exitCode, T0 + 2000);

        expect(captures()).toHaveLength(3);
        expect(captures()[2].properties.exit_code).toBe(exitCode);
      }
    );

    test("never throttles other commands", async () => {
      await telemetryModule.initTelemetry();

      await runSequentially(
        Array.from(
          { length: 5 },
          (_, i) => async () =>
            telemetryModule.trackCommandResult(
              "adr list",
              0,
              5,
              { outcome: "success" },
              T0 + i
            )
        )
      );

      expect(captures()).toHaveLength(5);
      expect(captures()[0].properties).not.toContainKey(
        "runs_since_last_event"
      );
      expect(captures()[0].properties).not.toContainKey("total_rules");
    });
  });
});
