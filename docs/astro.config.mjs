import starlight from "@astrojs/starlight";
import { defineConfig } from "astro/config";
import remarkGfm from "remark-gfm";

export default defineConfig({
  site: "https://cli.archgate.dev",
  markdown: { remarkPlugins: [remarkGfm] },
  integrations: [
    starlight({
      title: "Archgate",
      defaultLocale: "root",
      locales: {
        root: { label: "English", lang: "en" },
        "pt-br": { label: "Português (Brasil)", lang: "pt-BR" },
        nb: { label: "Norsk (Bokmål)", lang: "nb" },
      },
      description: "Enterprise-grade linting and guardrails for AI work.",
      customCss: ["./src/styles/custom.css"],
      expressiveCode: {
        // Use the pure-JS regex engine instead of the WASM-based oniguruma
        // engine. Bun's WASM support on Cloudflare Pages triggers a
        // "call_indirect to a null table entry" crash in oniguruma.
        shiki: { engine: "javascript" },
        // Disable Starlight's automatic UI color overrides so our
        // hand-picked colors from archgate.dev take full effect.
        useStarlightUiThemeColors: false,
        styleOverrides: {
          // ── Frame chrome, matches archgate.dev marketing site ───
          borderRadius: "0.75rem",
          borderColor: "#333",
          borderWidth: "1px",

          // ── Code area ───────────────────────────────────────────
          codeBackground: "#0f0f0f",
          codeFontFamily:
            '"SF Mono", "Cascadia Code", "Fira Code", Consolas, monospace',
          codeFontSize: "0.85rem",
          codeLineHeight: "1.7",
          codePaddingBlock: "1.25rem",
          codePaddingInline: "1.35rem",

          // ── Scrollbar ───────────────────────────────────────────
          scrollbarThumbColor: "#333",
          scrollbarThumbHoverColor: "#555",

          // ── Frame-specific overrides ────────────────────────────
          frames: {
            // Editor tabs (file names)
            editorTabBarBackground: "#1a1a1a",
            editorTabBarBorderColor: "transparent",
            editorTabBarBorderBottomColor: "#333",
            editorActiveTabBackground: "#1a1a1a",
            editorActiveTabForeground: "#999",
            editorActiveTabBorderColor: "transparent",
            editorActiveTabIndicatorTopColor: "transparent",
            editorActiveTabIndicatorBottomColor: "transparent",
            editorBackground: "#0f0f0f",

            // Terminal title bar
            terminalTitlebarBackground: "#1a1a1a",
            terminalTitlebarForeground: "#555",
            terminalTitlebarBorderBottomColor: "#333",
            terminalTitlebarDotsForeground: "#555",
            terminalTitlebarDotsOpacity: "0.8",
            terminalBackground: "#0f0f0f",

            // Buttons (copy, etc.)
            inlineButtonBackground: "#333",
            inlineButtonForeground: "#999",
            inlineButtonBorder: "#555",

            // No shadow, flat design like the website
            frameBoxShadowCssValue: "none",

            // Tooltip
            tooltipSuccessBackground: "#4ade80",
            tooltipSuccessForeground: "#0f0f0f",
          },
        },
      },
      social: [
        {
          icon: "github",
          label: "GitHub",
          href: "https://github.com/archgate/cli",
        },
      ],
      components: { Head: "./src/components/HeadSEO.astro" },
      editLink: { baseUrl: "https://github.com/archgate/cli/edit/main/docs/" },
      favicon: "/favicon.svg",
      head: [
        // ── Favicon ───────────────────────────────────────────────
        {
          tag: "link",
          attrs: { rel: "icon", type: "image/svg+xml", href: "/favicon.svg" },
        },
        // ── Analytics ─────────────────────────────────────────────
        {
          tag: "script",
          attrs: {
            defer: true,
            src: "https://static.cloudflareinsights.com/beacon.min.js",
            "data-cf-beacon": '{"token": "cee359c05ecc496aabc4f40f05302a03"}',
          },
        },
        // ── Open Graph ────────────────────────────────────────────
        { tag: "meta", attrs: { property: "og:type", content: "website" } },
        {
          tag: "meta",
          attrs: { property: "og:site_name", content: "Archgate" },
        },
        { tag: "meta", attrs: { property: "og:locale", content: "en_US" } },
        {
          tag: "meta",
          attrs: { property: "og:locale:alternate", content: "pt_BR" },
        },
        {
          tag: "meta",
          attrs: { property: "og:locale:alternate", content: "nb_NO" },
        },
        {
          tag: "meta",
          attrs: {
            property: "og:image",
            content: "https://cli.archgate.dev/og-image.png",
          },
        },
        { tag: "meta", attrs: { property: "og:image:width", content: "1200" } },
        { tag: "meta", attrs: { property: "og:image:height", content: "630" } },
        {
          tag: "meta",
          attrs: {
            property: "og:image:alt",
            content:
              "Archgate: Enterprise-grade linting and guardrails for AI work",
          },
        },
        // ── Twitter / X card ──────────────────────────────────────
        {
          tag: "meta",
          attrs: { name: "twitter:card", content: "summary_large_image" },
        },
        {
          tag: "meta",
          attrs: {
            name: "twitter:image",
            content: "https://cli.archgate.dev/og-image.png",
          },
        },
        // ── Additional meta ───────────────────────────────────────
        { tag: "meta", attrs: { name: "author", content: "Archgate" } },
        { tag: "meta", attrs: { name: "theme-color", content: "#6366f1" } },
        {
          tag: "meta",
          attrs: {
            name: "keywords",
            content:
              "archgate, linting, guardrails, AI coding, architecture decision records, ADR, executable rules, TypeScript rules, CLI, compliance automation",
          },
        },
        // ── JSON-LD: WebSite ──────────────────────────────────────
        {
          tag: "script",
          attrs: { type: "application/ld+json" },
          content: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "WebSite",
            name: "Archgate CLI Documentation",
            url: "https://cli.archgate.dev",
            description:
              "Documentation for Archgate, enterprise-grade linting and guardrails for AI work.",
            inLanguage: ["en", "pt-BR", "nb"],
          }),
        },
        // ── JSON-LD: SoftwareApplication ──────────────────────────
        {
          tag: "script",
          attrs: { type: "application/ld+json" },
          content: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "SoftwareApplication",
            name: "Archgate CLI",
            applicationCategory: "DeveloperApplication",
            applicationSubCategory: "Code Linting",
            operatingSystem: "macOS, Linux, Windows",
            softwareVersion: "0.63.2",
            license: "https://github.com/archgate/cli/blob/main/LICENSE",
            offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
            url: "https://cli.archgate.dev",
            downloadUrl: "https://www.npmjs.com/package/archgate",
            description:
              "Enterprise-grade linting and guardrails for AI work. Enforce your team's architecture decisions as executable TypeScript rules.",
            author: {
              "@type": "Organization",
              name: "Archgate",
              url: "https://archgate.dev",
            },
          }),
        },
      ],
      sidebar: [
        {
          label: "Getting Started",
          translations: { "pt-BR": "Primeiros Passos", nb: "Kom i gang" },
          items: [
            { label: "Installation", slug: "getting-started/installation" },
            { label: "Quick Start", slug: "getting-started/quick-start" },
          ],
        },
        {
          label: "Core Concepts",
          translations: {
            "pt-BR": "Conceitos Fundamentais",
            nb: "Grunnleggende konsepter",
          },
          items: [
            { label: "Architecture Decision Records", slug: "concepts/adrs" },
            { label: "Rules", slug: "concepts/rules" },
            { label: "Domains", slug: "concepts/domains" },
          ],
        },
        {
          label: "Guides",
          translations: { "pt-BR": "Guias", nb: "Guider" },
          items: [
            { label: "Writing ADRs", slug: "guides/writing-adrs" },
            { label: "Writing Rules", slug: "guides/writing-rules" },
            { label: "Importing ADRs", slug: "guides/importing-adrs" },
            { label: "CI Integration", slug: "guides/ci-integration" },
            { label: "Claude Code Plugin", slug: "guides/claude-code-plugin" },
            { label: "VS Code Plugin", slug: "guides/vscode-plugin" },
            {
              label: "GitHub Copilot Plugin",
              slug: "guides/copilot-cli-plugin",
            },
            { label: "Cursor Integration", slug: "guides/cursor-integration" },
            {
              label: "opencode Integration",
              slug: "guides/opencode-integration",
            },
            {
              label: "Spec Kit Integration",
              slug: "guides/spec-kit-integration",
            },
            { label: "Pre-commit Hooks", slug: "guides/pre-commit-hooks" },
            { label: "Security", slug: "guides/security" },
          ],
        },
        {
          label: "Reference",
          translations: { "pt-BR": "Referência", nb: "Referanse" },
          items: [
            {
              label: "CLI Commands",
              translations: {
                "pt-BR": "Comandos da CLI",
                nb: "CLI-kommandoer",
              },
              items: [
                { label: "Overview", slug: "reference/cli" },
                { label: "archgate login", slug: "reference/cli/login" },
                {
                  label: "archgate credential",
                  slug: "reference/cli/credential",
                },
                { label: "archgate init", slug: "reference/cli/init" },
                { label: "archgate plugin", slug: "reference/cli/plugin" },
                { label: "archgate check", slug: "reference/cli/check" },
                { label: "archgate adr", slug: "reference/cli/adr" },
                {
                  label: "archgate review-context",
                  slug: "reference/cli/review-context",
                },
                {
                  label: "archgate session-context",
                  slug: "reference/cli/session-context",
                },
                { label: "archgate upgrade", slug: "reference/cli/upgrade" },
                { label: "archgate doctor", slug: "reference/cli/doctor" },
                { label: "archgate clean", slug: "reference/cli/clean" },
              ],
            },
            { label: "Rule API", slug: "reference/rule-api" },
            { label: "ADR Schema", slug: "reference/adr-schema" },
            { label: "Configuration", slug: "reference/configuration" },
            { label: "Telemetry", slug: "reference/telemetry" },
            { label: "Privacy Policy", slug: "reference/privacy-policy" },
          ],
        },
        {
          label: "Examples",
          translations: { "pt-BR": "Exemplos", nb: "Eksempler" },
          collapsed: true,
          items: [{ autogenerate: { directory: "examples", collapsed: true } }],
        },
        {
          label: "Studies",
          translations: { "pt-BR": "Estudos", nb: "Studier" },
          collapsed: true,
          items: [{ autogenerate: { directory: "studies", collapsed: true } }],
        },
      ],
    }),
  ],
});
