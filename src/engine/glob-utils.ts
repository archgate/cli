// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 Archgate
/** Glob pattern utilities shared by the rules runner and git file listing. */

import { isAbsolute } from "node:path";

import type { GrepMatch } from "../formats/rules";
import { logDebug } from "../helpers/log";
import { UserError } from "../helpers/user-error";

/**
 * Find every line of `content` matching `pattern`, as 1-based line/column
 * `GrepMatch`es labelled with `file`. Shared by `ctx.grep` (one file) and
 * `ctx.grepFiles` (many).
 */
export function matchLines(
  content: string,
  pattern: RegExp,
  file: string
): GrepMatch[] {
  const lines = content.split("\n");
  // Clone the pattern and drive it with `exec()`, resetting `lastIndex` per
  // line. `String.prototype.match` with a global (`/g`) pattern returns every
  // match but strips the `index`, collapsing the reported column to 1;
  // `exec()` always carries `index`. Cloning also keeps a caller's stateful
  // `/g` regex from leaking `lastIndex` across our per-line scan.
  const linePattern = new RegExp(pattern.source, pattern.flags);
  const matches: GrepMatch[] = [];
  for (let i = 0; i < lines.length; i++) {
    linePattern.lastIndex = 0;
    const match = linePattern.exec(lines[i]);
    if (match) {
      matches.push({
        file,
        line: i + 1,
        column: match.index + 1,
        content: lines[i],
      });
    }
  }
  return matches;
}

/**
 * Validate that a glob pattern cannot escape projectRoot via `..` segments.
 *
 * @throws {UserError} When the pattern contains `..` or is absolute.
 */
function safeGlob(pattern: string): void {
  if (pattern.includes("..")) {
    throw new UserError(
      `Glob pattern "${pattern}" contains ".." — access denied`
    );
  }
  if (isAbsolute(pattern)) {
    throw new UserError(
      `Glob pattern "${pattern}" is absolute — access denied`
    );
  }
}

/**
 * Expand brace groups whose alternatives contain `/` into separate patterns,
 * since Bun.Glob scanning silently returns empty results for those. Braces
 * with only simple alternatives are left for Bun.Glob to handle natively.
 *
 * @see https://github.com/oven-sh/bun/issues/32596 — scanning only; `match()`
 * is unaffected.
 */
export function expandBracePattern(pattern: string): string[] {
  const match = /^(.*?)\{([^{}]+)\}(.*)$/u.exec(pattern);
  if (!match) return [pattern];

  const [, prefix, alternatives, suffix] = match;
  if (!alternatives.includes("/")) {
    // This brace group is safe for Bun.Glob, but check the suffix for others.
    const expandedSuffixes = expandBracePattern(suffix);
    if (expandedSuffixes.length === 1 && expandedSuffixes[0] === suffix) {
      return [pattern];
    }
    return expandedSuffixes.map((s) => `${prefix}{${alternatives}}${s}`);
  }

  const parts = alternatives.split(",");
  return parts.flatMap((part) =>
    expandBracePattern(`${prefix}${part}${suffix}`)
  );
}

/**
 * Match glob patterns against the git-tracked file list in memory instead of
 * walking the filesystem. `Bun.Glob#match()` matches dot-prefixed segments
 * without options and handles `/`-containing brace groups, so patterns come
 * in unexpanded.
 *
 * @see ARCH-023 — why in-memory matching is both faster and simpler.
 * @see ARCH-020 — scanning needs `dot: true`, matching does not.
 */
export function matchTrackedFiles(
  patterns: string[],
  trackedFiles: Set<string>
): Set<string> {
  const globs = patterns.map((p) => new Bun.Glob(p));
  const matched = new Set<string>();
  for (const file of trackedFiles) {
    if (globs.some((g) => g.match(file))) matched.add(file);
  }
  return matched;
}

/**
 * True when at least one of `files` matches any of `patterns`. Undefined or
 * empty `patterns` (an unscoped ADR) match everything.
 */
export function anyFileMatches(
  patterns: string[] | undefined,
  files: Iterable<string>
): boolean {
  if (patterns === undefined || patterns.length === 0) return true;
  const globs = patterns.map((p) => new Bun.Glob(p));
  for (const file of files) {
    if (globs.some((g) => g.match(file))) return true;
  }
  return false;
}

/** Full walks attempted before a changing tree is reported to the user. */
const SCAN_ATTEMPTS = 3;

/**
 * Walk the filesystem for `pattern`, returning `/`-normalized paths. A
 * directory removed mid-walk (a parallel install or build) makes `Bun.Glob`
 * reject with ENOENT, so the walk restarts: a partial listing would let
 * violations through unseen.
 *
 * @throws {UserError} When every attempt hits a vanished directory.
 */
export async function scanProjectFiles(
  projectRoot: string,
  pattern: string
): Promise<string[]> {
  const glob = new Bun.Glob(pattern);
  for (let attempt = 1; attempt <= SCAN_ATTEMPTS; attempt++) {
    const files: string[] = [];
    try {
      // dot: true so patterns can target dot-prefixed paths like `.github/`,
      // `.husky/`, `.vscode/` — first-class source dirs in code repos.
      // See https://github.com/archgate/cli/issues/222.
      // oxlint-disable-next-line no-await-in-loop -- each attempt restarts the walk after the previous one failed
      for await (const file of glob.scan({ cwd: projectRoot, dot: true })) {
        files.push(file.replaceAll("\\", "/"));
      }
      return files;
    } catch (err) {
      const vanished =
        err instanceof Error && "code" in err && err.code === "ENOENT";
      if (!vanished) throw err;
      logDebug(`Scan of "${pattern}" hit a removed directory:`, err.message);
    }
  }
  throw new UserError(
    `Could not list files for "${pattern}": directories were removed while scanning.`,
    "Wait for any running install or build to finish, then try again."
  );
}

/**
 * List project files matching a rule-supplied glob pattern, sorted and
 * `/`-normalized. Every brace-expanded alternative is validated first —
 * expansion can surface absolute or `..` alternatives hidden inside a brace
 * group, and the sandbox contract must hold on both paths below. Fast path:
 * in-memory match against git-tracked files (ARCH-023); fallback: walk.
 */
export async function listMatchingFiles(
  projectRoot: string,
  pattern: string,
  trackedFiles: Set<string> | null
): Promise<string[]> {
  // Expand brace patterns with path separators that Bun.Glob scanning drops.
  // See https://github.com/oven-sh/bun/issues/32596.
  const patterns = expandBracePattern(pattern);
  for (const p of patterns) safeGlob(p);

  if (trackedFiles) {
    return [...matchTrackedFiles(patterns, trackedFiles)].sort();
  }

  const seen = new Set<string>();
  for (const p of patterns) {
    // oxlint-disable-next-line no-await-in-loop -- sequential walk per expanded brace alternative
    for (const file of await scanProjectFiles(projectRoot, p)) seen.add(file);
  }
  return [...seen].sort();
}
