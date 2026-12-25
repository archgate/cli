// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 Archgate
import { describe, expect, test, beforeEach, afterEach, spyOn } from "bun:test";
import { mkdtempSync, mkdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { getGitTrackedFiles } from "../../src/engine/git-files";
import {
  anyFileMatches,
  listMatchingFiles,
  matchLines,
  matchTrackedFiles,
  scanProjectFiles,
} from "../../src/engine/glob-utils";
import { UserError } from "../../src/helpers/user-error";
import { git, safeRmSync } from "../test-utils";

describe("matchLines", () => {
  test("reports the true 1-based column with a global regex", () => {
    // Regression: `String.match` with a `/g` pattern strips `.index` and
    // collapses the column to 1, so `matchLines` uses `exec()` and the column
    // reflects the real match offset.
    const matches = matchLines("const x = TODO;\n", /TODO/gu, "a.ts");
    expect(matches).toHaveLength(1);
    expect(matches[0].line).toBe(1);
    expect(matches[0].column).toBe(11);
  });

  test("non-global regex still reports the true column", () => {
    const matches = matchLines("  needle here\n", /needle/u, "a.ts");
    expect(matches).toHaveLength(1);
    expect(matches[0].column).toBe(3);
  });

  test("does not mutate a caller's stateful global regex", () => {
    const pattern = /x/gu;
    matchLines("x\nx\nx\n", pattern, "a.ts");
    // A leaked lastIndex would make a subsequent test() miss from offset 0.
    expect(pattern.lastIndex).toBe(0);
    expect(pattern.test("x")).toBe(true);
  });
});

describe("matchTrackedFiles", () => {
  test("matches patterns against the tracked set without touching the filesystem", () => {
    const tracked = new Set([
      "src/cli.ts",
      "src/engine/runner.ts",
      "README.md",
    ]);
    const matched = matchTrackedFiles(["src/**/*.ts"], tracked);
    expect(matched).toEqual(new Set(["src/cli.ts", "src/engine/runner.ts"]));
  });

  test("matches dot-prefixed paths without any dot option (ARCH-020 parity)", () => {
    const tracked = new Set([
      ".github/workflows/ci.yml",
      ".husky/pre-commit",
      "src/cli.ts",
    ]);
    const matched = matchTrackedFiles(["**/*.yml"], tracked);
    expect(matched).toEqual(new Set([".github/workflows/ci.yml"]));
  });

  test("handles brace groups with path separators natively (oven-sh/bun#32596)", () => {
    const tracked = new Set(["svc/src/env.ts", "svc/env.ts", "svc/other.ts"]);
    const matched = matchTrackedFiles(["svc/{src/env.ts,env.ts}"], tracked);
    expect(matched).toEqual(new Set(["svc/src/env.ts", "svc/env.ts"]));
  });

  test("unions matches across multiple patterns", () => {
    const tracked = new Set(["a.ts", "b.md", "c.json"]);
    const matched = matchTrackedFiles(["*.ts", "*.md"], tracked);
    expect(matched).toEqual(new Set(["a.ts", "b.md"]));
  });
});

describe("anyFileMatches", () => {
  const files = new Set(["src/cli.ts", "docs/readme.md", ".github/ci.yml"]);

  test.each([
    [["src/**/*.ts"], true],
    [["docs/**"], true],
    [["**/*.yml"], true],
    [["tests/**/*.ts"], false],
    [["tests/**", "src/**/*.md"], false],
    [["tests/**", "src/**/*.ts"], true],
    [["{src,tests}/**/*.ts"], true],
  ])("patterns %j -> %p", (patterns, expected) => {
    expect(anyFileMatches(patterns, files)).toBe(expected);
  });

  test.each<{ patterns: string[] | undefined }>([
    { patterns: undefined },
    { patterns: [] },
  ])("$patterns patterns match everything (unscoped ADR)", ({ patterns }) => {
    expect(anyFileMatches(patterns, files)).toBe(true);
  });

  test("an empty file set matches nothing under a real scope", () => {
    expect(anyFileMatches(["**/*"], new Set())).toBe(false);
  });
});

describe("listMatchingFiles", () => {
  let tempDir: string;

  beforeEach(() => {
    tempDir = mkdtempSync(join(tmpdir(), "archgate-glob-utils-test-"));
  });

  afterEach(() => {
    safeRmSync(tempDir);
  });

  test("fast path: matches against tracked files in memory, sorted", async () => {
    const tracked = new Set(["src/z.ts", "src/a.ts", "docs/readme.md"]);
    const files = await listMatchingFiles(tempDir, "src/**/*.ts", tracked);
    expect(files).toEqual(["src/a.ts", "src/z.ts"]);
  });

  test("fallback path: walks the filesystem when trackedFiles is null", async () => {
    mkdirSync(join(tempDir, "src"), { recursive: true });
    writeFileSync(join(tempDir, "src", "a.ts"), "export const a = 1;");
    writeFileSync(join(tempDir, "src", "b.md"), "# doc");
    const files = await listMatchingFiles(tempDir, "src/**/*.ts", null);
    expect(files).toEqual(["src/a.ts"]);
  });

  // The sandbox contract must hold on the in-memory fast path exactly as it
  // does on the filesystem fallback: brace expansion can surface absolute or
  // `..` alternatives hidden inside a brace group.
  test("fast path rejects absolute paths hidden in brace alternatives", async () => {
    const tracked = new Set(["src/a.ts"]);
    expect(
      listMatchingFiles(tempDir, "{/etc/passwd,src/a.ts}", tracked)
    ).rejects.toThrow("access denied");
  });

  test("fast path rejects .. traversal hidden in brace alternatives", async () => {
    const tracked = new Set(["src/a.ts"]);
    expect(
      listMatchingFiles(tempDir, "{../escape,src/a.ts}", tracked)
    ).rejects.toThrow("access denied");
  });

  test("fallback path rejects absolute paths hidden in brace alternatives", async () => {
    expect(
      listMatchingFiles(tempDir, "{/etc/passwd,src/a.ts}", null)
    ).rejects.toThrow("access denied");
  });

  // The tracked set that in-memory matching consumes must only contain files
  // that exist on disk — `git ls-files --cached` also lists files deleted
  // from the worktree but not yet staged, which a filesystem walk would
  // never return. getGitTrackedFiles subtracts `ls-files --deleted`.
  test("tracked set excludes files deleted from the worktree", async () => {
    await git(["init"], tempDir);
    writeFileSync(join(tempDir, "kept.ts"), "export const k = 1;");
    writeFileSync(join(tempDir, "gone.ts"), "export const g = 1;");
    await git(["add", "."], tempDir);
    safeRmSync(join(tempDir, "gone.ts")); // deleted, deletion NOT staged
    const tracked = await getGitTrackedFiles(tempDir);
    expect(tracked!.has("kept.ts")).toBe(true);
    expect(tracked!.has("gone.ts")).toBe(false);
    const files = await listMatchingFiles(tempDir, "**/*.ts", tracked);
    expect(files).toEqual(["kept.ts"]);
  });
});

describe("scanProjectFiles", () => {
  let tempDir: string;
  let missingDir: string;

  beforeEach(() => {
    tempDir = mkdtempSync(join(tmpdir(), "archgate-scan-test-"));
    missingDir = join(tempDir, "removed");
    writeFileSync(join(tempDir, "a.ts"), "export const a = 1;");
  });

  afterEach(() => {
    safeRmSync(tempDir);
  });

  test("restarts the walk when a directory disappears mid-scan", async () => {
    // Yields a path before failing, so a listing that keeps results from the
    // abandoned walk contains "a.ts" twice.
    const vanished = new Bun.Glob("**/*").scan({ cwd: missingDir, dot: true });
    async function* interruptedWalk() {
      yield "a.ts";
      yield* vanished;
    }
    const scanSpy = spyOn(Bun.Glob.prototype, "scan").mockImplementationOnce(
      interruptedWalk
    );
    try {
      expect(await scanProjectFiles(tempDir, "**/*.ts")).toEqual(["a.ts"]);
      expect(scanSpy).toHaveBeenCalledTimes(2);
    } finally {
      scanSpy.mockRestore();
    }
  });

  test("reports a user error instead of a partial listing when the tree keeps changing", async () => {
    const scanSpy = spyOn(Bun.Glob.prototype, "scan");
    try {
      const error = await scanProjectFiles(missingDir, "**/*.ts").catch(
        (err: unknown) => err
      );
      expect(error).toBeInstanceOf(UserError);
      expect(String(error)).toContain(
        "directories were removed while scanning"
      );
      expect(scanSpy).toHaveBeenCalledTimes(3);
    } finally {
      scanSpy.mockRestore();
    }
  });

  test("propagates failures other than a missing directory", async () => {
    const scanSpy = spyOn(Bun.Glob.prototype, "scan").mockImplementation(() => {
      throw new TypeError("scan exploded");
    });
    try {
      const error = await scanProjectFiles(tempDir, "**/*.ts").catch(
        (err: unknown) => err
      );
      expect(error).toBeInstanceOf(TypeError);
      expect(scanSpy).toHaveBeenCalledTimes(1);
    } finally {
      scanSpy.mockRestore();
    }
  });
});
