// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 Archgate
import { z } from "zod";

export const DOMAIN_NAME_PATTERN = /^[a-z][a-z0-9-]*$/u;
const DOMAIN_PREFIX_PATTERN = /^[A-Z][A-Z0-9_]*$/u;

export const DomainNameSchema = z
  .string()
  .min(2)
  .max(32)
  .regex(
    DOMAIN_NAME_PATTERN,
    "domain name must be lowercase kebab-case (e.g. 'security', 'ml-ops')"
  );

export const DomainPrefixSchema = z
  .string()
  .min(2)
  .max(10)
  .regex(
    DOMAIN_PREFIX_PATTERN,
    "domain prefix must be uppercase (e.g. 'SEC', 'MLOPS')"
  );

/**
 * Validate that a path is relative and does not escape the project root.
 * Rejects absolute paths (leading `/`, `\`, or drive letters like `C:\`)
 * and `..` segments that could traverse above the project root.
 */
const RelativePathSchema = z
  .string()
  .min(1, "path must not be empty")
  .refine((p) => !/^[/\\]/u.test(p) && !/^[A-Za-z]:[/\\]/u.test(p), {
    message: "path must be relative (no leading / or drive letter)",
  })
  .refine((p) => !/(^|\/)\.\.($|\/)/u.test(p.replaceAll("\\", "/")), {
    message: "path must not contain '..' segments",
  });

export const PathsConfigSchema = z.object({
  adrs: RelativePathSchema.optional(),
  rules: RelativePathSchema.optional(),
});

// setTimeout fires at once for a delay above this value.
const MAX_TIMER_DELAY_MS = 2_147_483_647;

export const ProjectConfigSchema = z
  .object({
    domains: z.record(DomainNameSchema, DomainPrefixSchema).default({}),
    paths: PathsConfigSchema.optional(),
    baseBranch: z.string().min(1).optional(),
    strict: z.boolean().optional(),
    // An invalid optional number must leave other settings, including strict, usable.
    // oxlint-disable-next-line unicorn/no-useless-undefined
    briefingMaxSectionChars: z.int().positive().optional().catch(undefined),
    ruleTimeoutMs: z
      .int()
      .positive()
      .max(MAX_TIMER_DELAY_MS)
      .optional()
      // oxlint-disable-next-line unicorn/no-useless-undefined
      .catch(undefined),
  })
  .default({ domains: {} });

export type ProjectConfig = z.infer<typeof ProjectConfigSchema>;
