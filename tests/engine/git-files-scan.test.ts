// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 Archgate
import { describe, expect, test, beforeEach, afterEach, spyOn } from "bun:test";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { resolveScopedFiles } from "../../src/engine/git-files";
import { UserError } from "../../src/helpers/user-error";
import { git, safeRmSync } from "../test-utils";

describe("resolveScopedFiles while the tree is changing", () => {
  let tempDir: string;

  beforeEach(() => {
    tempDir = mkdtempSync(join(tmpdir(), "archgate-git-files-scan-test-"));
  });

  afterEach(() => {
    safeRmSync(tempDir);
  });

  function failEveryScan() {
    return spyOn(Bun.Glob.prototype, "scan").mockImplementation(() => {
      throw Object.assign(new Error("ENOENT: removed"), { code: "ENOENT" });
    });
  }

  test("skips the gitignore warning instead of failing the run", async () => {
    await git(["init"], tempDir);
    const scanSpy = failEveryScan();
    try {
      expect(await resolveScopedFiles(tempDir, ["dist/**/*.js"])).toEqual([]);
      expect(scanSpy).toHaveBeenCalled();
    } finally {
      scanSpy.mockRestore();
    }
  });

  test("fails with a user error when the scan decides the scope", async () => {
    const scanSpy = failEveryScan();
    try {
      const error = await resolveScopedFiles(tempDir, ["dist/**/*.js"], {
        respectGitignore: false,
      }).catch((err: unknown) => err);
      expect(error).toBeInstanceOf(UserError);
    } finally {
      scanSpy.mockRestore();
    }
  });
});
