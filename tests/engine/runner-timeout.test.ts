// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 Archgate
import { afterEach, beforeEach, describe, expect, test } from "bun:test";
import { mkdirSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import type { LoadResult } from "../../src/engine/loader";
import { runChecks } from "../../src/engine/runner";
import { safeRmSync } from "../test-utils";

const SHORT_TIMEOUT_MS = 50;
const RULE_DURATION_MS = 400;

const slowAdr: LoadResult = {
  type: "loaded",
  value: {
    adr: {
      frontmatter: {
        id: "TIME-001",
        title: "Slow Rule",
        domain: "general",
        rules: true,
      },
      body: "",
      filePath: "/test.md",
    },
    ruleSet: {
      rules: {
        slow: {
          description: "Takes longer than the short timeout",
          async check() {
            await Bun.sleep(RULE_DURATION_MS);
          },
        },
      },
    },
  },
};

describe("rule timeout from the project config", () => {
  let tempDir: string;

  beforeEach(() => {
    tempDir = mkdtempSync(join(tmpdir(), "archgate-runner-timeout-"));
    mkdirSync(join(tempDir, ".archgate"), { recursive: true });
  });

  afterEach(() => {
    safeRmSync(tempDir);
  });

  async function runWithConfig(
    config: Record<string, unknown>,
    options: { ruleTimeoutMs?: number } = {}
  ): Promise<string | undefined> {
    await Bun.write(
      join(tempDir, ".archgate", "config.json"),
      JSON.stringify(config)
    );
    const { results } = await runChecks(tempDir, [slowAdr], options);
    expect(results).toHaveLength(1);
    return results[0]?.error;
  }

  test("stops a rule after the configured time", async () => {
    expect(await runWithConfig({ ruleTimeoutMs: SHORT_TIMEOUT_MS })).toBe(
      `Rule slow timed out after ${SHORT_TIMEOUT_MS}ms`
    );
  });

  test("uses the default when the config sets no timeout", async () => {
    expect(await runWithConfig({})).toBeUndefined();
  });

  test("an explicit option wins over the config", async () => {
    expect(
      await runWithConfig(
        { ruleTimeoutMs: SHORT_TIMEOUT_MS },
        { ruleTimeoutMs: 30_000 }
      )
    ).toBeUndefined();
  });
});
