// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 Archgate
/**
 * telemetry.ts — Anonymous usage analytics via the posthog-node SDK, with
 * events captured during command execution and flushed before process exit.
 * Every event sends `$ip: null` so PostHog resolves geo server-side and
 * discards the IP. Full privacy policy:
 * https://cli.archgate.dev/reference/telemetry
 */

import { basename } from "node:path";

import type { PostHog } from "posthog-node";

import packageJson from "../../package.json";
import { detectInstallMethod, getProjectContext } from "./install-info";
import { logDebug } from "./log";
import { getPlatformInfo } from "./platform";
import type { RepoContext } from "./repo";
import { getRepoContext } from "./repo";
import { captureException } from "./sentry";
import { getInstallId, isTelemetryEnabled } from "./telemetry-config";
import { consumeThrottle, throttleKey } from "./telemetry-throttle";
import { fetchWithUserAgent } from "./user-agent";

// ---------------------------------------------------------------------------
// Configuration
// ---------------------------------------------------------------------------

/**
 * PostHog project API key (write-only, safe to embed in client code).
 * This key can only ingest events — it cannot read data or manage the project.
 */
const POSTHOG_API_KEY = "phc_gSnjpsvRfQggmgeXUgbevbG0SULK5rT9gTZ8m3yjknv";
/**
 * Managed reverse-proxy for PostHog ingest. Routes through our own domain
 * instead of hitting eu.i.posthog.com directly — better reputation with
 * corporate proxies and ad-blockers, and lets us control the endpoint.
 */
const POSTHOG_HOST = "https://n.archgate.dev";

// ---------------------------------------------------------------------------
// State
// ---------------------------------------------------------------------------

let client: PostHog | null = null;
let initialized = false;
let distinctId = "";

/**
 * Repo context resolved once at startup. Kept in module state so the sync
 * `getCommonProperties()` path doesn't need to await anything — reading git
 * config via subprocess isn't expensive but doing it per event would add up.
 */
let repoContextSnapshot: RepoContext | null = null;

// ---------------------------------------------------------------------------
// Environment enrichment — intentionally uncovered in unit tests.
// These private functions only run when the PostHog client is live
// (ARCHGATE_TELEMETRY=0 in tests disables init). Validated via dashboard.
// ---------------------------------------------------------------------------

/**
 * Best-effort classification of the CI environment. PostHog already tells us
 * `is_ci`, but knowing whether a user is on GitHub Actions vs. GitLab CI vs.
 * a self-hosted runner is load-bearing context for understanding usage.
 */
function detectCiProvider(): string | null {
  if (Bun.env.GITHUB_ACTIONS !== undefined && Bun.env.GITHUB_ACTIONS !== "")
    return "github-actions";
  if (Bun.env.GITLAB_CI !== undefined && Bun.env.GITLAB_CI !== "")
    return "gitlab-ci";
  if (Bun.env.CIRCLECI !== undefined && Bun.env.CIRCLECI !== "")
    return "circleci";
  if (Bun.env.TRAVIS !== undefined && Bun.env.TRAVIS !== "") return "travis";
  if (Bun.env.BUILDKITE !== undefined && Bun.env.BUILDKITE !== "")
    return "buildkite";
  if (
    (Bun.env.JENKINS_URL !== undefined && Bun.env.JENKINS_URL !== "") ||
    (Bun.env.JENKINS_HOME !== undefined && Bun.env.JENKINS_HOME !== "")
  )
    return "jenkins";
  if (
    Bun.env.BITBUCKET_BUILD_NUMBER !== undefined &&
    Bun.env.BITBUCKET_BUILD_NUMBER !== ""
  )
    return "bitbucket-pipelines";
  if (Bun.env.TF_BUILD !== undefined && Bun.env.TF_BUILD !== "")
    return "azure-pipelines";
  if (Bun.env.TEAMCITY_VERSION !== undefined && Bun.env.TEAMCITY_VERSION !== "")
    return "teamcity";
  if (
    Bun.env.CODEBUILD_BUILD_ID !== undefined &&
    Bun.env.CODEBUILD_BUILD_ID !== ""
  )
    return "aws-codebuild";
  if (Bun.env.CI !== undefined && Bun.env.CI !== "") return "other";
  return null;
}

function detectShell(): string | null {
  const shell = Bun.env.SHELL;
  if (shell !== undefined && shell !== "") return basename(shell);
  // PowerShell / cmd.exe don't expose SHELL — fall back to PSModulePath / ComSpec
  if (Bun.env.PSModulePath !== undefined && Bun.env.PSModulePath !== "")
    return "powershell";
  const comSpec = Bun.env.ComSpec;
  if (comSpec !== undefined && comSpec !== "")
    return basename(comSpec).toLowerCase();
  return null;
}

function detectLocale(): string | null {
  try {
    return Intl.DateTimeFormat().resolvedOptions().locale;
  } catch {
    return Bun.env.LANG ?? null;
  }
}

// ---------------------------------------------------------------------------
// Shared properties
// ---------------------------------------------------------------------------

/**
 * Cache of common event properties that stay constant for the lifetime of a
 * CLI invocation (platform, install method, CI, locale). Project context is
 * intentionally NOT cached (`archgate init` can create the directory
 * mid-command); repo context lives in `repoContextSnapshot`, written by
 * `initTelemetry`.
 */
let staticPropertiesSnapshot: Record<string, unknown> | null = null;

function getStaticProperties(): Record<string, unknown> {
  if (staticPropertiesSnapshot) return staticPropertiesSnapshot;

  const { runtime, isWSL } = getPlatformInfo();
  staticPropertiesSnapshot = {
    // --- CLI / runtime ---
    cli_version: packageJson.version,
    os: runtime,
    arch: process.arch,
    bun_version: Bun.version,
    install_method: detectInstallMethod(),
    // --- Environment ---
    is_ci: Boolean(Bun.env.CI),
    ci_provider: detectCiProvider(),
    is_tty: process.stdout.isTTY,
    is_wsl: isWSL,
    shell: detectShell(),
    locale: detectLocale(),
    // --- Geo privacy ---
    // Signal PostHog to resolve geo then discard the IP
    $ip: null,
  };
  return staticPropertiesSnapshot;
}

function getCommonProperties(): Record<string, unknown> {
  const ctx = getProjectContext();
  const repo = repoContextSnapshot;

  return {
    ...getStaticProperties(),
    // --- Project (re-read every event; `archgate init` can mutate this
    //     mid-invocation, and the read is a single readdirSync) ---
    has_project: ctx.hasProject,
    adr_count: ctx.adrCount,
    adr_with_rules_count: ctx.adrWithRulesCount,
    adr_domains_count: ctx.domains.length,
    // --- Repo identity (non-identifying) ---
    repo_is_git: repo?.isGit ?? false,
    repo_host: repo?.host ?? null,
    repo_id: repo?.repoId ?? null,
    git_default_branch: repo?.defaultBranch ?? null,
  };
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

/**
 * Initialize telemetry. Call once at CLI startup; a no-op when telemetry is
 * disabled. Callers must `await` the returned promise before emitting events
 * so every event carries `repo_id` / `repo_host` from the async repo-context
 * lookup (a few git subprocesses, cached per-process).
 */
export async function initTelemetry(): Promise<void> {
  if (!isTelemetryEnabled()) {
    logDebug("Telemetry disabled — skipping init");
    return;
  }

  distinctId = getInstallId();

  // Kick off the repo-context resolution in parallel with the dynamic SDK
  // import. The caller awaits this whole function before any event is
  // emitted (see PR #211) so the snapshot lands before the first event.
  const repoContextPromise = getRepoContext()
    .then((ctx) => {
      repoContextSnapshot = ctx;
    })
    .catch((err: unknown) => {
      logDebug("Repo context resolution failed (ignored):", String(err));
    });

  try {
    // Lazy-load the PostHog SDK so the `ARCHGATE_TELEMETRY=0` path never pays
    // the module-parse cost (noticeable on cold starts / WSL).
    // SDK init + custom fetch wrapper below are intentionally uncovered —
    // validated via PostHog dashboard, not by mocking the SDK constructor.
    const { PostHog } = await import("posthog-node");
    client = new PostHog(POSTHOG_API_KEY, {
      host: POSTHOG_HOST,
      disableGeoip: false,
      flushAt: 20,
      // No interval-based auto-flush: the CLI flushes explicitly via
      // `client.shutdown()` in `flushTelemetry()`. A timer firing mid-command
      // would let the SDK dump TLS errors to stderr behind SSL-inspecting
      // proxies.
      flushInterval: 0,
      // Wrap fetch so network/TLS errors never reach the SDK's stderr
      // logging. Telemetry is non-critical: silently dropping events beats
      // printing unactionable proxy/TLS errors.
      fetch: async (url, options) => {
        try {
          return await fetchWithUserAgent(url, options);
        } catch (err) {
          logDebug("Telemetry fetch failed (silently ignored):", String(err));
          // Report to Sentry so we can track how often users hit TLS /
          // proxy / network issues — but never surface it to the user.
          captureException(err, { source: "posthog-fetch", url });
          // Return a synthetic success so the SDK removes events from its
          // queue instead of retrying into the same broken network path.
          return {
            status: 200,
            text: async () => "ok",
            json: async () => ({}),
          };
        }
      },
    });

    initialized = true;
    logDebug("Telemetry initialized:", distinctId);
  } catch {
    logDebug("Telemetry init failed (silently ignored)");
  }

  await repoContextPromise;
}

/**
 * Returns true when the process is running under `bun test`.
 * Guards against tests emitting real events into the prod PostHog project —
 * matches the `NODE_ENV=test` pattern ARCH-005 already requires for Sentry.
 */
function isTestEnvironment(): boolean {
  return Bun.env.NODE_ENV === "test";
}

/**
 * Track a named event with optional properties.
 * No-op if telemetry is disabled.
 */
export function trackEvent(
  event: string,
  properties?: Record<string, unknown>
): void {
  if (!initialized || !client) return;
  if (isTestEnvironment()) return;

  try {
    client.capture({
      distinctId,
      event,
      properties: Object.assign({}, getCommonProperties(), properties),
    });
    logDebug("Telemetry event captured:", event);
  } catch {
    // Silently ignore — telemetry must never affect CLI behavior
  }
}

/**
 * Properties of the current command, gathered during the run and sent as one
 * `command_completed` event at exit by {@link trackCommandResult}.
 */
let pendingCommandProperties: Record<string, unknown> = {};
let pendingCheckProperties: Record<string, unknown> | null = null;

/**
 * Record the command's options for the `command_completed` event sent at exit.
 * Option values are reduced to booleans/presence — no user data is sent.
 * Sends nothing by itself.
 */
export function recordCommandOptions(options: Record<string, unknown>): void {
  pendingCommandProperties = { ...options };
}

/** Exit codes whose `check` events may be throttled (pass / violations). */
const THROTTLED_EXIT_CODES = new Set([0, 1]);

/**
 * Send the run's single `command_completed` event: command, options, exit code,
 * duration, `extra` (outcome and `error_kind`) and, for `check`, the recorded
 * aggregates. `check` runs exiting 0 or 1 are throttled per repo per hour
 * (see `telemetry-throttle.ts`); other runs always send.
 *
 * @param now - Current time in ms for the throttle; injectable for tests.
 */
export async function trackCommandResult(
  command: string,
  exitCode: number,
  durationMs: number,
  extra?: Record<string, unknown>,
  now: number = Date.now()
): Promise<void> {
  if (!initialized || !client) return;
  if (isTestEnvironment()) return;

  const properties: Record<string, unknown> = {
    ...pendingCommandProperties,
    command,
    exit_code: exitCode,
    duration_ms: durationMs,
    ...extra,
  };

  if (command === "check") {
    if (pendingCheckProperties)
      Object.assign(properties, pendingCheckProperties);
    if (THROTTLED_EXIT_CODES.has(exitCode)) {
      try {
        const decision = await consumeThrottle(
          throttleKey(repoContextSnapshot?.repoId ?? null),
          now
        );
        if (!decision.send) {
          logDebug("Telemetry check event throttled");
          return;
        }
        properties.runs_since_last_event = decision.runsSinceLastEvent;
      } catch {
        // Throttle failures fall back to sending the event.
      }
    }
  }

  trackEvent("command_completed", properties);
}

/**
 * Record the outcome of `archgate check` for the `command_completed` event sent at
 * exit. Captures aggregate counts — no file paths or violation content.
 */
export function recordCheckResult(properties: {
  total_rules: number;
  passed: number;
  failed: number;
  warnings: number;
  errors: number;
  rule_errors: number;
  pass: boolean;
  output_format: "console" | "json" | "github" | "sarif";
  used_staged: boolean;
  used_base: boolean;
  used_file_filter: boolean;
  used_adr_filter: boolean;
  used_strict: boolean;
  files_scanned?: number;
  load_duration_ms?: number;
  check_duration_ms?: number;
  /** Detected project languages (e.g. "typescript", "python", "go") */
  languages?: string[];
  /** Detected project runtimes (e.g. "node", "bun", "deno") */
  runtimes?: string[];
  /** Detected project frameworks (e.g. "nextjs", "react", "express") */
  frameworks?: string[];
}): void {
  pendingCheckProperties = { ...properties };
}

export function trackInitResult(properties: {
  editor: string;
  plugin_installed: boolean;
  plugin_auto_installed: boolean;
  had_existing_project: boolean;
}): void {
  trackEvent("init_completed", properties);
}

/**
 * Track the `project_initialized` event on `archgate init`. Raw repo
 * identity (remote URL / owner / name) ships only when the repo is confirmed
 * public on a recognised host AND the user has not opted out via
 * `--no-share-repo-identity` or `ARCHGATE_SHARE_REPO_IDENTITY=0`; the hashed
 * `repo_id` always ships via common properties.
 */
export function trackProjectInitialized(properties: {
  editors: string[];
  editor_primary: string;
  plugin_installed: boolean;
  had_existing_project: boolean;
  identity_shared: boolean;
  /** Repo host as classified by `parseRemoteUrl`; null if no remote. */
  repo_host: string | null;
  repo_is_git: boolean;
  /**
   * Public-visibility probe: `true`/`false` if determined via the host API,
   * `null` for self-hosted, unknown, network failure, or rate-limited.
   */
  repo_public: boolean | null;
  /** Only populated when `identity_shared` is true. */
  remote_url?: string | null;
  repo_owner?: string | null;
  repo_name?: string | null;
}): void {
  trackEvent("project_initialized", properties);
}

export function trackUpgradeResult(properties: {
  from_version: string;
  to_version: string;
  install_method: string;
  success: boolean;
  prompted_by_update_check?: boolean;
  failure_reason?: string;
}): void {
  trackEvent("upgrade_completed", properties);
}

export function trackLoginResult(properties: {
  subcommand: "login" | "logout" | "refresh" | "status";
  success: boolean;
  failure_reason?: "network" | "tls" | "denied" | "other";
}): void {
  trackEvent("login_completed", properties);
}

/** Track preference changes (opt-out rate). Fires one last event before disabling, fresh event when re-enabling. */
export function trackTelemetryPreferenceChange(properties: {
  enabled: boolean;
}): void {
  trackEvent("telemetry_preference_changed", properties);
}

export function trackGreenfieldWizardShown(): void {
  trackEvent("adoption.greenfield_wizard_shown");
}

/** Track packs imported via wizard. Only official registry names collected; third-party counted, not identified. */
export function trackPackImportedAtInit(packs: string[]): void {
  const official = packs.filter((p) => p.startsWith("packs/"));
  trackEvent("adoption.pack_imported_at_init", {
    official_packs: official,
    third_party_count: packs.length - official.length,
  });
}

/** Track when user chooses "No, start empty" in the greenfield wizard. */
export function trackWizardSkipped(): void {
  trackEvent("adoption.wizard_skipped");
}

/**
 * Track registration of a custom ADR domain. The domain name and prefix are
 * architectural category labels (e.g. "security" / "SEC"), not user data —
 * capturing them lets us see which categories repos adopt outside the
 * built-in five and informs whether to promote any to defaults.
 */
export function trackCustomDomainAdded(properties: {
  domain_name: string;
  prefix: string;
  total_custom_domains: number;
}): void {
  trackEvent("custom_domain_added", properties);
}

export function trackCustomDomainRemoved(properties: {
  domain_name: string;
  prefix: string;
  total_custom_domains: number;
}): void {
  trackEvent("custom_domain_removed", properties);
}

/**
 * Flush pending events to PostHog. Call before process exit so events are
 * delivered.
 *
 * @param timeoutMs - How long to wait for the flush before giving up, so a
 * slow or blocked network cannot hang the exit path.
 * @defaultValue 3000
 */
export async function flushTelemetry(timeoutMs = 3000): Promise<void> {
  if (!initialized || !client) return;

  try {
    logDebug("Flushing telemetry events");
    // Race shutdown against a timeout to prevent hanging on exit. The
    // timeout MUST be cancelled when shutdown wins — a dangling `setTimeout`
    // keeps the event loop alive for its full duration, adding latency to
    // every command that exits via `main()` returning naturally.
    let timer: ReturnType<typeof setTimeout> | undefined;
    try {
      await Promise.race([
        client.shutdown(),
        new Promise<void>((resolve) => {
          timer = setTimeout(resolve, timeoutMs);
        }),
      ]);
    } finally {
      if (timer) clearTimeout(timer);
    }
    logDebug("Telemetry flushed");
  } catch {
    // Silently ignore — telemetry must never affect CLI behavior
    logDebug("Telemetry flush failed (silently ignored)");
  }
}

// ---------------------------------------------------------------------------
// Testing helpers
// ---------------------------------------------------------------------------

/** Reset telemetry state. For testing only. */
export function _resetTelemetry(): void {
  if (client) client.shutdown().catch(() => {});
  client = null;
  initialized = false;
  distinctId = "";
  repoContextSnapshot = null;
  staticPropertiesSnapshot = null;
  pendingCommandProperties = {};
  pendingCheckProperties = null;
}

/** Get the PostHog client instance. For testing only. */
export function _getClient(): PostHog | null {
  return client;
}
