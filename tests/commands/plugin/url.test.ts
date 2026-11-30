// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 Archgate
import {
  describe,
  expect,
  test,
  beforeEach,
  afterEach,
  type Mock,
  spyOn,
} from "bun:test";

import { Command } from "@commander-js/extra-typings";

import { registerPluginUrlCommand } from "../../../src/commands/plugin/url";
import * as editorDetect from "../../../src/helpers/editor-detect";
import {
  buildCodexMarketplaceUrl,
  buildCursorMarketplaceUrl,
  buildMarketplaceUrl,
  buildVscodeMarketplaceUrl,
} from "../../../src/helpers/plugin-install";

describe("registerPluginUrlCommand", () => {
  test("registers 'url' as a subcommand", () => {
    const program = new Command();
    registerPluginUrlCommand(program);
    const sub = program.commands.find((c) => c.name() === "url");
    expect(sub).toBeDefined();
  });

  test("has a description", () => {
    const program = new Command();
    registerPluginUrlCommand(program);
    const sub = program.commands.find((c) => c.name() === "url")!;
    expect(sub.description()).toBeTruthy();
  });

  test("accepts --editor option without default (auto-detect when omitted)", () => {
    const program = new Command();
    registerPluginUrlCommand(program);
    const sub = program.commands.find((c) => c.name() === "url")!;
    const editorOpt = sub.options.find((o) => o.long === "--editor");
    expect(editorOpt).toBeDefined();
    expect(editorOpt!.defaultValue).toBeUndefined();
  });

  test("--editor option restricts choices to valid editors", () => {
    const program = new Command();
    registerPluginUrlCommand(program);
    const sub = program.commands.find((c) => c.name() === "url")!;
    const editorOpt = sub.options.find((o) => o.long === "--editor")!;
    expect(editorOpt.argChoices).toEqual([
      "claude",
      "cursor",
      "vscode",
      "copilot",
      "opencode",
      "codex",
    ]);
  });
});

// ---------------------------------------------------------------------------
// Action handler
// ---------------------------------------------------------------------------

describe("plugin url action handler", () => {
  let logSpy: Mock<typeof console.log>;

  beforeEach(() => {
    logSpy = spyOn(console, "log").mockImplementation(() => {});
  });

  afterEach(() => {
    logSpy.mockRestore();
  });

  function makeProgram(): Command {
    const program = new Command().exitOverride();
    registerPluginUrlCommand(program);
    return program;
  }

  test("--editor claude prints the Claude marketplace URL", async () => {
    const program = makeProgram();
    await program.parseAsync(["node", "test", "url", "--editor", "claude"]);

    const output = logSpy.mock.calls
      .map((c: unknown[]) => String(c[0]))
      .join("\n");
    expect(output).toBe(buildMarketplaceUrl());
  });

  test("--editor cursor prints the Cursor marketplace URL", async () => {
    const program = makeProgram();
    await program.parseAsync(["node", "test", "url", "--editor", "cursor"]);

    const output = logSpy.mock.calls
      .map((c: unknown[]) => String(c[0]))
      .join("\n");
    expect(output).toBe(buildCursorMarketplaceUrl());
  });

  test("--editor vscode prints the VS Code marketplace URL", async () => {
    const program = makeProgram();
    await program.parseAsync(["node", "test", "url", "--editor", "vscode"]);

    const output = logSpy.mock.calls
      .map((c: unknown[]) => String(c[0]))
      .join("\n");
    expect(output).toBe(buildVscodeMarketplaceUrl());
  });

  test("--editor copilot prints the shared VS Code marketplace URL", async () => {
    const program = makeProgram();
    await program.parseAsync(["node", "test", "url", "--editor", "copilot"]);

    const output = logSpy.mock.calls
      .map((c: unknown[]) => String(c[0]))
      .join("\n");
    expect(output).toBe(buildVscodeMarketplaceUrl());
  });

  test("--editor codex prints the Codex marketplace URL", async () => {
    const program = makeProgram();
    await program.parseAsync(["node", "test", "url", "--editor", "codex"]);

    const output = logSpy.mock.calls
      .map((c: unknown[]) => String(c[0]))
      .join("\n");
    expect(output).toBe(buildCodexMarketplaceUrl());
  });

  test("--editor opencode prints authenticated install message", async () => {
    const program = makeProgram();
    await program.parseAsync(["node", "test", "url", "--editor", "opencode"]);

    const output = logSpy.mock.calls
      .map((c: unknown[]) => String(c[0]))
      .join("\n");
    expect(output).toContain("archgate plugin install --editor opencode");
    expect(output).toContain("N/A");
  });

  test("non-TTY without --editor defaults to Claude URL", async () => {
    // In test environment, process.stdin.isTTY is typically falsy (non-TTY),
    // so the action falls through to the default "claude" editor.
    const originalIsTTY = process.stdin.isTTY;
    try {
      Object.defineProperty(process.stdin, "isTTY", {
        value: false,
        configurable: true,
      });

      const program = makeProgram();
      await program.parseAsync(["node", "test", "url"]);

      const output = logSpy.mock.calls
        .map((c: unknown[]) => String(c[0]))
        .join("\n");
      expect(output).toBe(buildMarketplaceUrl());
    } finally {
      Object.defineProperty(process.stdin, "isTTY", {
        value: originalIsTTY,
        configurable: true,
      });
    }
  });

  test("routes a detection failure through the command error boundary", async () => {
    const originalIsTTY = process.stdin.isTTY;
    const errorSpy = spyOn(console, "error").mockImplementation(() => {});
    const exitSpy = spyOn(process, "exit").mockImplementation(() => {
      throw new Error("process.exit");
    });
    const detectSpy = spyOn(editorDetect, "detectEditors").mockRejectedValue(
      new Error("editor probe failed")
    );
    try {
      Object.defineProperty(process.stdin, "isTTY", {
        value: true,
        configurable: true,
      });

      expect(makeProgram().parseAsync(["node", "test", "url"])).rejects.toThrow(
        "process.exit"
      );

      // An unexpected probe failure is a bug, not user error → exit 2.
      expect(exitSpy.mock.calls.at(-1)?.[0]).toBe(2);
      const errOut = errorSpy.mock.calls
        .map((c: unknown[]) => c.map(String).join(" "))
        .join("\n");
      expect(errOut).toContain("editor probe failed");
    } finally {
      Object.defineProperty(process.stdin, "isTTY", {
        value: originalIsTTY,
        configurable: true,
      });
      detectSpy.mockRestore();
      exitSpy.mockRestore();
      errorSpy.mockRestore();
    }
  });

  test("TTY without --editor detects editors and prints the selected one", async () => {
    const originalIsTTY = process.stdin.isTTY;
    const detectSpy = spyOn(editorDetect, "detectEditors").mockResolvedValue(
      []
    );
    const promptSpy = spyOn(
      editorDetect,
      "promptSingleEditorSelection"
    ).mockResolvedValue("cursor");
    try {
      Object.defineProperty(process.stdin, "isTTY", {
        value: true,
        configurable: true,
      });

      const program = makeProgram();
      await program.parseAsync(["node", "test", "url"]);

      expect(detectSpy).toHaveBeenCalledTimes(1);
      expect(promptSpy).toHaveBeenCalledTimes(1);
      const output = logSpy.mock.calls
        .map((c: unknown[]) => String(c[0]))
        .join("\n");
      expect(output).toBe(buildCursorMarketplaceUrl());
    } finally {
      Object.defineProperty(process.stdin, "isTTY", {
        value: originalIsTTY,
        configurable: true,
      });
      detectSpy.mockRestore();
      promptSpy.mockRestore();
    }
  });
});
