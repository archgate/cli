// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 Archgate

// ---------------------------------------------------------------------------
// Action handler test for the check command's stdin file list: a pipe that
// cannot be read is ignored, and the check runs on the argument files alone.
// ---------------------------------------------------------------------------

import {
  afterEach,
  beforeEach,
  describe,
  expect,
  mock,
  spyOn,
  test,
} from "bun:test";

import { Command } from "@commander-js/extra-typings";

import { registerCheckCommand } from "../../src/commands/check";
import type { LoadResult } from "../../src/engine/loader";
import * as loaderModule from "../../src/engine/loader";
import type { ReportSummary } from "../../src/engine/reporter";
import * as reporterModule from "../../src/engine/reporter";
import * as runnerModule from "../../src/engine/runner";
import * as exitModule from "../../src/helpers/exit";
import * as pathsModule from "../../src/helpers/paths";
import * as stackDetectModule from "../../src/helpers/stack-detect";
import * as stdinModule from "../../src/helpers/stdin";
import * as telemetryModule from "../../src/helpers/telemetry";

const SUMMARY: ReportSummary = {
  pass: true,
  total: 0,
  passed: 0,
  failed: 0,
  warnings: 0,
  errors: 0,
  infos: 0,
  ruleErrors: 0,
  warningsExceeded: false,
  strictAdvisoryExceeded: false,
  truncated: false,
  suppressed: 0,
  suppressionWarnings: [],
  unparsedAdrs: [],
  briefingWarnings: [],
  results: [],
  durationMs: 5,
};

describe("check action handler — stdin file list", () => {
  let originalStdinIsTTY: boolean | undefined;

  beforeEach(() => {
    spyOn(console, "log").mockImplementation(() => {});
    spyOn(console, "error").mockImplementation(() => {});
    spyOn(exitModule, "exitWith").mockImplementation(() => {
      throw new Error("process.exit");
    });
    spyOn(pathsModule, "findProjectRoot").mockReturnValue("/fake/project");
    spyOn(loaderModule, "loadRuleAdrs").mockResolvedValue([
      // Deliberately incomplete fake LoadResult: only the array length is
      // exercised here, not ADR/ruleSet contents.
      // oxlint-disable-next-line typescript/no-unsafe-type-assertion
      { type: "loaded", value: {} } as unknown as LoadResult,
    ]);
    spyOn(reporterModule, "buildSummary").mockReturnValue(SUMMARY);
    spyOn(reporterModule, "getExitCode").mockReturnValue(0);
    spyOn(reporterModule, "reportConsole").mockImplementation(() => {});
    spyOn(reporterModule, "reportJSON").mockImplementation(() => {});
    spyOn(stackDetectModule, "detectStack").mockResolvedValue({
      languages: [],
      runtimes: [],
      frameworks: [],
    });
    spyOn(telemetryModule, "recordCheckResult").mockImplementation(() => {});

    originalStdinIsTTY = process.stdin.isTTY;
    Object.defineProperty(process.stdin, "isTTY", {
      value: false,
      configurable: true,
    });
  });

  afterEach(() => {
    mock.restore();
    Object.defineProperty(process.stdin, "isTTY", {
      value: originalStdinIsTTY,
      configurable: true,
    });
  });

  test("an unreadable stdin pipe is ignored and the check still runs", async () => {
    const stdinSpy = spyOn(stdinModule, "readStdinText").mockRejectedValue(
      new Error("EBADF: stdin closed")
    );
    const runChecksSpy = spyOn(runnerModule, "runChecks").mockResolvedValue({
      results: [],
      totalDurationMs: 5,
    });
    const program = new Command().exitOverride();
    registerCheckCommand(program);

    expect(
      program.parseAsync(["node", "test", "check", "src/a.ts"])
    ).rejects.toThrow("process.exit");

    expect(stdinSpy).toHaveBeenCalled();
    expect(exitModule.exitWith).toHaveBeenCalledWith(0);
    expect(runChecksSpy.mock.calls[0]?.[2]).toMatchObject({
      files: ["src/a.ts"],
    });
  });
});
