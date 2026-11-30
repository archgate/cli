// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 Archgate

// ---------------------------------------------------------------------------
// Action handler tests — exercise the upgrade command via parseAsync() to
// cover the action handler's upgrade flow: binary downloads, telemetry
// tracking, and error paths.
// ---------------------------------------------------------------------------

import {
  afterEach,
  beforeEach,
  describe,
  expect,
  type Mock,
  spyOn,
  test,
} from "bun:test";
import { existsSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { Command } from "@commander-js/extra-typings";

import { registerUpgradeCommand } from "../../src/commands/upgrade";
import * as binaryUpgrade from "../../src/helpers/binary-upgrade";
import * as credentialStore from "../../src/helpers/credential-store";
import * as exitModule from "../../src/helpers/exit";
import { internalPath } from "../../src/helpers/paths";
import * as telemetryModule from "../../src/helpers/telemetry";

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

describe("upgrade action handler (upgrade flow)", () => {
  let logSpy: Mock<typeof console.log>;
  let errorSpy: Mock<typeof console.error>;
  let exitSpy: Mock<typeof exitModule.exitWith>;
  let fetchVersionSpy: Mock<typeof binaryUpgrade.fetchLatestGitHubVersion>;
  let getArtifactSpy: Mock<typeof binaryUpgrade.getArtifactInfo>;
  let downloadSpy: Mock<typeof binaryUpgrade.downloadReleaseBinary>;
  let replaceSpy: Mock<typeof binaryUpgrade.replaceBinary>;
  let trackSpy: Mock<typeof telemetryModule.trackUpgradeResult>;
  let credsSpy: Mock<typeof credentialStore.loadCredentials>;
  let originalExecPath: string;
  let originalIsTTY: boolean | undefined;
  /** A real directory, so the command's cleanup is exercised rather than a no-op. */
  let fakeExtractDir: string;

  beforeEach(() => {
    fakeExtractDir = mkdtempSync(join(tmpdir(), "archgate-upgrade-test-"));
    logSpy = spyOn(console, "log").mockImplementation(() => {});
    errorSpy = spyOn(console, "error").mockImplementation(() => {});
    exitSpy = spyOn(exitModule, "exitWith").mockImplementation(() => {
      throw new Error("process.exit");
    });

    // Default: newer version available, binary install, artifact found
    fetchVersionSpy = spyOn(
      binaryUpgrade,
      "fetchLatestGitHubVersion"
    ).mockResolvedValue("v99.0.0");
    getArtifactSpy = spyOn(binaryUpgrade, "getArtifactInfo").mockReturnValue({
      name: "archgate-test-x64",
      ext: ".tar.gz",
      binaryName: "archgate",
    });
    downloadSpy = spyOn(
      binaryUpgrade,
      "downloadReleaseBinary"
    ).mockResolvedValue({
      binaryPath: join(fakeExtractDir, "new-binary"),
      tmpDir: fakeExtractDir,
    });
    replaceSpy = spyOn(binaryUpgrade, "replaceBinary").mockImplementation(
      () => {}
    );
    trackSpy = spyOn(telemetryModule, "trackUpgradeResult").mockImplementation(
      () => {}
    );
    // Prevent real credential store lookups in maybeUpdatePlugins
    credsSpy = spyOn(credentialStore, "loadCredentials").mockResolvedValue(
      null
    );

    // Set execPath to ~/.archgate/bin/ so isBinaryInstall() returns true
    originalExecPath = process.execPath;
    Object.defineProperty(process, "execPath", {
      value: join(internalPath("bin"), "archgate"),
      writable: true,
      configurable: true,
    });

    // Non-TTY stdin to skip interactive prompts in maybeUpdatePlugins
    originalIsTTY = process.stdin.isTTY;
    Object.defineProperty(process.stdin, "isTTY", {
      value: false,
      configurable: true,
    });
  });

  afterEach(() => {
    rmSync(fakeExtractDir, { recursive: true, force: true });
    logSpy.mockRestore();
    errorSpy.mockRestore();
    exitSpy.mockRestore();
    fetchVersionSpy.mockRestore();
    getArtifactSpy.mockRestore();
    downloadSpy.mockRestore();
    replaceSpy.mockRestore();
    trackSpy.mockRestore();
    credsSpy.mockRestore();
    Object.defineProperty(process, "execPath", {
      value: originalExecPath,
      writable: true,
      configurable: true,
    });
    Object.defineProperty(process.stdin, "isTTY", {
      value: originalIsTTY,
      configurable: true,
    });
  });

  function makeProgram(): Command {
    const program = new Command().exitOverride();
    registerUpgradeCommand(program);
    return program;
  }

  // -- Successful binary upgrade --

  test("downloads and replaces binary when newer version available", async () => {
    await makeProgram().parseAsync(["node", "test", "upgrade"]);

    expect(downloadSpy).toHaveBeenCalledTimes(1);
    expect(replaceSpy).toHaveBeenCalledTimes(1);
    // The archive inside it can exceed 100 MB, so a successful upgrade must
    // not leave the extraction directory behind.
    expect(existsSync(fakeExtractDir)).toBe(false);

    const output = logSpy.mock.calls
      .map((c: unknown[]) => String(c[0]))
      .join("\n");
    expect(output).toContain("upgraded to 99.0.0");
  });

  // -- Telemetry --

  test("tracks successful upgrade with version info", async () => {
    await makeProgram().parseAsync(["node", "test", "upgrade"]);

    expect(trackSpy).toHaveBeenCalledTimes(1);
    const data = trackSpy.mock.calls[0][0];
    expect(data.to_version).toBe("99.0.0");
    expect(data.install_method).toBe("binary");
    expect(data.success).toBe(true);
  });

  test("tracks failed upgrade on download error", async () => {
    downloadSpy.mockRejectedValue(new Error("download failed"));

    expect(
      makeProgram().parseAsync(["node", "test", "upgrade"])
    ).rejects.toThrow("process.exit");

    expect(exitSpy).toHaveBeenCalledWith(1);
    const failCall = trackSpy.mock.calls.find((c) => !c[0].success);
    expect(failCall).toBeDefined();
  });

  // -- Version checks --

  test("already up-to-date when remote equals current", async () => {
    const pkg = await import("../../package.json");
    fetchVersionSpy.mockResolvedValue(`v${pkg.default.version}`);

    expect(
      makeProgram().parseAsync(["node", "test", "upgrade"])
    ).rejects.toThrow("process.exit");

    expect(exitSpy).toHaveBeenCalledWith(0);
    const output = logSpy.mock.calls
      .map((c: unknown[]) => String(c[0]))
      .join("\n");
    expect(output).toContain("already up-to-date");
    expect(downloadSpy).not.toHaveBeenCalled();
  });

  test("null version from GitHub exits 1", async () => {
    fetchVersionSpy.mockResolvedValue(null);

    expect(
      makeProgram().parseAsync(["node", "test", "upgrade"])
    ).rejects.toThrow("process.exit");

    expect(exitSpy).toHaveBeenCalledWith(1);
    const errOutput = errorSpy.mock.calls
      .map((c: unknown[]) => c.map(String).join(" "))
      .join("\n");
    expect(errOutput).toContain("Failed to fetch release info");
  });

  // The `return` after `exitWith` keeps the upgrade from continuing when the
  // exit is intercepted (exitWith is stubbed to resolve here).
  describe("stops at the exit when exitWith returns", () => {
    beforeEach(() => {
      exitSpy.mockImplementation(
        // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- stand-in for a Promise<never> that resolves so the code after it runs
        (async () => {
          // Returns instead of exiting.
        }) as unknown as typeof exitModule.exitWith
      );
    });

    test("already up-to-date", async () => {
      const pkg = await import("../../package.json");
      fetchVersionSpy.mockResolvedValue(`v${pkg.default.version}`);

      await makeProgram().parseAsync(["node", "test", "upgrade"]);
      expect(exitSpy).toHaveBeenCalledWith(0);
      expect(downloadSpy).not.toHaveBeenCalled();
    });

    test("no release info", async () => {
      fetchVersionSpy.mockResolvedValue(null);

      await makeProgram().parseAsync(["node", "test", "upgrade"]);
      expect(exitSpy).toHaveBeenCalledWith(1);
      expect(downloadSpy).not.toHaveBeenCalled();
    });

    test("unsupported platform", async () => {
      getArtifactSpy.mockReturnValue(null);

      await makeProgram().parseAsync(["node", "test", "upgrade"]);
      expect(exitSpy).toHaveBeenCalledWith(1);
      expect(downloadSpy).not.toHaveBeenCalled();
    });
  });

  // -- Binary upgrade error paths --

  test("unsupported platform exits 1", async () => {
    getArtifactSpy.mockReturnValue(null);

    expect(
      makeProgram().parseAsync(["node", "test", "upgrade"])
    ).rejects.toThrow("process.exit");

    expect(exitSpy).toHaveBeenCalledWith(1);
    const errOutput = errorSpy.mock.calls
      .map((c: unknown[]) => c.map(String).join(" "))
      .join("\n");
    expect(errOutput).toContain("Unsupported platform");
  });

  test("download failure logs error with manual hint", async () => {
    downloadSpy.mockRejectedValue(new Error("connection reset"));

    expect(
      makeProgram().parseAsync(["node", "test", "upgrade"])
    ).rejects.toThrow("process.exit");

    const errOutput = errorSpy.mock.calls
      .map((c: unknown[]) => c.map(String).join(" "))
      .join("\n");
    expect(errOutput).toContain("Failed to upgrade binary");
    expect(errOutput).toContain("connection reset");
  });

  // -- ExitPromptError --

  test("re-throws ExitPromptError from download", async () => {
    const exitPromptError = new Error("user cancelled");
    exitPromptError.name = "ExitPromptError";
    downloadSpy.mockRejectedValue(exitPromptError);

    expect(
      makeProgram().parseAsync(["node", "test", "upgrade"])
    ).rejects.toThrow("user cancelled");

    expect(exitSpy).not.toHaveBeenCalled();
  });

  // -- Plugin update after upgrade --

  test("offers plugin update after successful upgrade", async () => {
    await makeProgram().parseAsync(["node", "test", "upgrade"]);

    // With stdin not TTY and no --plugins flag, maybeUpdatePlugins
    // still runs but loadCredentials returns null (mocked), so it
    // logs "Not logged in" and returns
    expect(credsSpy).toHaveBeenCalledTimes(1);
  });
});
