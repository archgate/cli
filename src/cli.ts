#!/usr/bin/env bun
// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 Archgate
import {
  Command,
  type CommandUnknownOpts,
  Option,
} from "@commander-js/extra-typings";
import { semver } from "bun";

import packageJson from "../package.json";
import { registerAdrCommand } from "./commands/adr/index";
import { registerCheckCommand } from "./commands/check";
import { registerCleanCommand } from "./commands/clean";
import {
  isCredentialHelperInvocation,
  registerCredentialCommand,
} from "./commands/credential";
import { registerDoctorCommand } from "./commands/doctor";
import { registerInitCommand } from "./commands/init";
import { registerLoginCommand } from "./commands/login";
import { registerPluginCommand } from "./commands/plugin/index";
import { registerReviewContextCommand } from "./commands/review-context";
import { registerSessionContextCommand } from "./commands/session-context";
import { registerTelemetryCommand } from "./commands/telemetry";
import { registerUpgradeCommand } from "./commands/upgrade";
import { cleanupStaleBinary } from "./helpers/binary-upgrade";
import {
  beginCommand,
  classifyErrorKind,
  exitWith,
  finalizeCommand,
} from "./helpers/exit";
import { installGit } from "./helpers/git";
import { logError, setLogLevel } from "./helpers/log";
import { createPathIfNotExists, paths } from "./helpers/paths";
import { getPlatformInfo, isSupportedPlatform } from "./helpers/platform";
import {
  addBreadcrumb,
  captureException,
  flushSentry,
  initSentry,
} from "./helpers/sentry";
import { installStreamErrorGuards } from "./helpers/stream-guards";
import {
  flushTelemetry,
  initTelemetry,
  trackCommand,
} from "./helpers/telemetry";
import { showFirstRunNoticeIfNeeded } from "./helpers/telemetry-config";
import { maybeCheckForUpdates } from "./helpers/update-check";
import { UserError } from "./helpers/user-error";

// Pre-main environment guards — these are user-facing errors (exit 1), not bugs.
// The Bun check must throw (logError requires Bun APIs). The rest use logError
// for clean output.
if (typeof Bun === "undefined")
  // oxlint-disable-next-line unicorn/prefer-type-error -- checks the runtime, not a value's type
  throw new Error(
    "You need to run `archgate` with Bun. Do `bunx archgate [command]`"
  );

// A piped consumer closing early (`archgate ... | head`, an agent harness
// tearing down) makes stream writes emit EPIPE `error` events; without
// listeners those escalate to fatal uncaught exceptions. Install before any
// output happens.
installStreamErrorGuards();

if (!semver.satisfies(Bun.version, ">=1.2.21")) {
  logError(
    "You need to update Bun to version 1.2.21 or higher.",
    `Current version: ${Bun.version}`
  );
  process.exit(1);
}

if (!isSupportedPlatform()) {
  const { runtime } = getPlatformInfo();
  logError(
    "Archgate only supports macOS, Linux, and Windows.",
    `Detected platform: ${runtime}/${process.arch}`
  );
  process.exit(1);
}

createPathIfNotExists(paths.cacheFolder);

// Fire-and-forget: remove leftover .old binary from a previous Windows upgrade.
// No await — this must never block startup or affect the user's command.
void cleanupStaleBinary();

async function main() {
  // Started by git as its credential helper, stdout is the protocol channel
  // and git waits for this process to exit: startup skips everything that
  // could write there or wait on the network — the git install check,
  // telemetry, and the update notice.
  const helper = isCredentialHelperInvocation(process.argv);
  if (!helper) await installGit();

  // Start error tracking and telemetry initialization concurrently without
  // awaiting: the preAction hook awaits this promise right before the first
  // telemetry event fires, so `repo_id` is always present on `command_executed`
  // events, while paths that never reach preAction (--help, --version) leave
  // the ~150ms of SDK parse and repo_id resolution off the critical path.
  const telemetryReady: Promise<unknown> = helper
    ? Promise.resolve()
    : Promise.all([initSentry(), initTelemetry()]);

  const logLevelOption = new Option("--log-level <level>", "Set log verbosity")
    .choices(["error", "warn", "info", "debug"] as const)
    .default("info" as const);

  const program = new Command()
    .name("archgate")
    .version(packageJson.version)
    .description("AI governance for software development")
    .addOption(logLevelOption);

  // Track command execution for Sentry breadcrumbs and PostHog analytics.
  //
  // Commander invokes the hook callback with (hookedCommand, actionCommand);
  // the second arg is the actual subcommand being executed. We use the action
  // command so `adr create` etc. resolves correctly instead of always "root".
  program.hook("preAction", async (_hookedCommand, actionCommand) => {
    // Show one-time privacy disclosure before the first real command.
    showFirstRunNoticeIfNeeded();

    // Ensure telemetry SDKs are initialized before emitting any events.
    // By the time a real command's preAction fires, the init promises have
    // usually already resolved (they started before command registration),
    // so this await is effectively free in practice.
    await telemetryReady;

    const rootOpts = program.opts();
    setLogLevel(rootOpts.logLevel);
    const fullCommand = getFullCommandName(actionCommand);
    addBreadcrumb("command", `Running: ${fullCommand}`);
    // Collect which options were used (presence only, no values)
    const opts = actionCommand.opts();
    const optionFlags: Record<string, unknown> = {};
    const optionsUsed: string[] = [];
    for (const key of Object.keys(opts)) {
      const val = opts[key];
      const used = val !== undefined && val !== false;
      optionFlags[`opt_${key}`] = used;
      if (used) optionsUsed.push(key);
    }
    const depth = fullCommand === "root" ? 0 : fullCommand.split(" ").length;
    optionFlags.command_depth = depth;
    optionFlags.options_used = optionsUsed;
    trackCommand(fullCommand, optionFlags);
    beginCommand(fullCommand);
  });

  program.hook("postAction", (_hookedCommand, actionCommand) => {
    const fullCommand = getFullCommandName(actionCommand);
    finalizeCommand(fullCommand, 0, "success");
  });

  registerInitCommand(program);
  registerLoginCommand(program);
  registerAdrCommand(program);
  registerCheckCommand(program);
  registerReviewContextCommand(program);
  registerSessionContextCommand(program);
  registerPluginCommand(program);
  registerUpgradeCommand(program);
  registerCleanCommand(program);
  registerDoctorCommand(program);
  registerTelemetryCommand(program);
  registerCredentialCommand(program);

  const updateCheckPromise = helper
    ? Promise.resolve(null)
    : maybeCheckForUpdates(packageJson.version);
  await program.parseAsync(process.argv);
  const notice = await updateCheckPromise;
  if (notice !== null && notice !== "") console.log(notice);

  if (!helper) await Promise.all([flushTelemetry(), flushSentry()]);

  // Belt-and-braces: force exit so any stray handle left by a third-party
  // SDK (posthog-node, @sentry/node-core, etc.) can't linger and make the
  // CLI feel laggy. All flushes above have already completed.
  process.exit(0);
}

/**
 * Reconstruct the full command name from Commander's command chain.
 * E.g., "adr create" from the "create" subcommand of "adr".
 */
function getFullCommandName(command: CommandUnknownOpts | null): string {
  const parts: string[] = [];
  let current = command;
  while (current) {
    const name = current.name();
    if (name && name !== "archgate") {
      parts.unshift(name);
    }
    current = current.parent;
  }
  return parts.join(" ") || "root";
}

main().catch(async (err: unknown) => {
  // User pressed Ctrl+C during an Inquirer prompt — exit silently
  if (err instanceof Error && err.name === "ExitPromptError") {
    await exitWith(130, { outcome: "cancelled" });
  }

  // Expected user-facing error that escaped a command boundary — same
  // policy as handleCommandError(): log it, exit 1, never send to Sentry.
  if (err instanceof UserError) {
    logError(err.message);
    await exitWith(1, {
      outcome: "user_error",
      errorKind: classifyErrorKind(err),
    });
  }

  captureException(err, { command: "main" });
  logError(String(err));
  await exitWith(2, {
    outcome: "internal_error",
    errorKind: classifyErrorKind(err),
  });
});
