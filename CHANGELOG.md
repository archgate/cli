## [0.63.2](https://github.com/archgate/cli/compare/v0.63.1...v0.63.2) (2026-12-26)

### Bug Fixes

* **check:** survive directories removed during a file scan ([#703](https://github.com/archgate/cli/issues/703)) ([6fc4783](https://github.com/archgate/cli/commit/6fc4783b28ba9e4a59cf35fac619308677fd27d8))

## [0.63.1](https://github.com/archgate/cli/compare/v0.63.0...v0.63.1) (2026-12-25)

### Bug Fixes

* **telemetry:** throttle check runs that have no repo id per install ([#699](https://github.com/archgate/cli/issues/699)) ([b936c17](https://github.com/archgate/cli/commit/b936c1771f2122c0f9a7c29216e16fe1cf3b2323)), references [#692](https://github.com/archgate/cli/issues/692) [#691](https://github.com/archgate/cli/issues/691)

## [0.63.0](https://github.com/archgate/cli/compare/v0.62.0...v0.63.0) (2026-12-01)

### Features

* **telemetry:** send one event per run and throttle repeated check runs ([#692](https://github.com/archgate/cli/issues/692)) ([f50a3d5](https://github.com/archgate/cli/commit/f50a3d5a146b23c10376c59eb55ca2b846b0023d)), closes [#691](https://github.com/archgate/cli/issues/691), references [#691](https://github.com/archgate/cli/issues/691)

## [0.62.0](https://github.com/archgate/cli/compare/v0.61.0...v0.62.0) (2026-11-24)

### Features

* **adr import:** add --only and --exclude filters ([#679](https://github.com/archgate/cli/issues/679)) ([fc35b8b](https://github.com/archgate/cli/commit/fc35b8b284b27b32246ffd3c5d6df4c9bdc3df23)), closes [#678](https://github.com/archgate/cli/issues/678)
* allow projects to configure ADR briefing limits ([#673](https://github.com/archgate/cli/issues/673)) ([7d7da29](https://github.com/archgate/cli/commit/7d7da299abe7b9f9e1313dade9e2bba7f119da24)), references [#672](https://github.com/archgate/cli/issues/672)

### Bug Fixes

* **docs:** drop empty code block that breaks the docs build ([#668](https://github.com/archgate/cli/issues/668)) ([ee9fcac](https://github.com/archgate/cli/commit/ee9fcac2fa19820910caf09d1ecfa2af7e99950d)), references [#660](https://github.com/archgate/cli/issues/660)
* **init:** load the oxlint plugin with jsPlugins in the lint README ([#662](https://github.com/archgate/cli/issues/662)) ([5c7fc3d](https://github.com/archgate/cli/commit/5c7fc3d3cc8aeeffd8febc68297705fd5415e2f2))

## [0.61.0](https://github.com/archgate/cli/compare/v0.60.2...v0.61.0) (2026-10-28)

### Features

* publish Intel macOS (darwin-x64) binaries ([#658](https://github.com/archgate/cli/issues/658)) ([3b9d851](https://github.com/archgate/cli/commit/3b9d85179fb46962000a5e72aedaa9762772f457))

### Bug Fixes

* **upgrade:** discover installed Windows PowerShell for ZIP extraction ([#647](https://github.com/archgate/cli/issues/647)) ([f90760c](https://github.com/archgate/cli/commit/f90760c1b6b594701f697cc66f4004f449176e54)), closes [#621](https://github.com/archgate/cli/issues/621), references [#631](https://github.com/archgate/cli/issues/631) [#641](https://github.com/archgate/cli/issues/641)

## [0.60.2](https://github.com/archgate/cli/compare/v0.60.1...v0.60.2) (2026-10-24)

### Bug Fixes

* **auth:** serialize session renewal and drop refused sessions ([#643](https://github.com/archgate/cli/issues/643)) ([d755bd7](https://github.com/archgate/cli/commit/d755bd73b7f24edb942589034213b45ea7276fda))

## [0.60.1](https://github.com/archgate/cli/compare/v0.60.0...v0.60.1) (2026-10-22)

### Bug Fixes

* keep an existing Copilot plugin install when the reinstall is blocked ([#638](https://github.com/archgate/cli/issues/638)) ([23bb8ce](https://github.com/archgate/cli/commit/23bb8ce1e7e23484a4d7f36147afcb716a8992c1))
* trust certificate authorities from the OS certificate store ([#640](https://github.com/archgate/cli/issues/640)) ([9c759d1](https://github.com/archgate/cli/commit/9c759d1c9b4ef159b4a68b2cda4b3557f5d73e95))

## [0.60.0](https://github.com/archgate/cli/compare/v0.59.0...v0.60.0) (2026-10-12)

### Features

* **lint:** enforce ARCH-025 loop shapes with no-loop-test-cases ([#634](https://github.com/archgate/cli/issues/634)) ([7bd679b](https://github.com/archgate/cli/commit/7bd679b0f7a9c2c7c004d7f8ec3d831355f6a7fc)), closes [#630](https://github.com/archgate/cli/issues/630)

### Bug Fixes

* **check:** run ADRs one after another so a rule's timeout and duration measure its own work ([#632](https://github.com/archgate/cli/issues/632)) ([f10ed89](https://github.com/archgate/cli/commit/f10ed896de96735a308804d27830b75b77fef352)), closes [#630](https://github.com/archgate/cli/issues/630)

## [0.59.0](https://github.com/archgate/cli/compare/v0.58.1...v0.59.0) (2026-10-03)

### Features

* install Archgate plugin in Codex ([#625](https://github.com/archgate/cli/issues/625)) ([9fac165](https://github.com/archgate/cli/commit/9fac16576326a96f27f00722e37191ed11f07195))
* **rules:** add ctx.readTOML() ([#624](https://github.com/archgate/cli/issues/624)) ([637f9b2](https://github.com/archgate/cli/commit/637f9b231e5ab22a57efbce773cc0c7b85195f07)), closes [#623](https://github.com/archgate/cli/issues/623)

## [0.58.1](https://github.com/archgate/cli/compare/v0.58.0...v0.58.1) (2026-09-29)

### Bug Fixes

* **deps:** update dependency @astrojs/starlight to ^0.42.0 ([#616](https://github.com/archgate/cli/issues/616)) ([2adffae](https://github.com/archgate/cli/commit/2adffaeed418b626bafa63a6c39e52ba0a0eac41)), references [#8203](https://github.com/archgate/cli/issues/8203)
* **paths:** report a deleted working directory as a user error ([#621](https://github.com/archgate/cli/issues/621)) ([62254f4](https://github.com/archgate/cli/commit/62254f43455b011b656f6ca31361a9381e42eecd))

## [0.58.0](https://github.com/archgate/cli/compare/v0.57.0...v0.58.0) (2026-09-07)

### Features

* **http:** send a versioned User-Agent on every outbound request ([#608](https://github.com/archgate/cli/issues/608)) ([2638198](https://github.com/archgate/cli/commit/26381987d4e2a61469016e911c0bddbee6b0a81a))

## [0.57.0](https://github.com/archgate/cli/compare/v0.56.0...v0.57.0) (2026-09-07)

### Features

* **doctor:** diagnose the git credential helper entry ([#603](https://github.com/archgate/cli/issues/603)) ([91d8a1d](https://github.com/archgate/cli/commit/91d8a1d5a75b4dd75e4821c2809a71b20ca0d8b5)), references [#602](https://github.com/archgate/cli/issues/602)

### Bug Fixes

* **credential:** read git's request through the Node stdin stream ([#604](https://github.com/archgate/cli/issues/604)) ([add40a5](https://github.com/archgate/cli/commit/add40a51e8c04dbc2ae9b28f9676f991e9dfc807))

## [0.56.0](https://github.com/archgate/cli/compare/v0.55.0...v0.56.0) (2026-09-07)

### ⚠ BREAKING CHANGES

* **auth:** `archgate login` authenticates against the Archgate
  platform
  via the OAuth device flow instead of GitHub's, so every user signs in
  again
  to obtain a platform session.

  - Signup no longer happens in the CLI. The email, editor and use-case
  prompts
  are gone; registration is whatever the Archgate platform's sign-in
  offers.
  - Credentials are stored as an access/refresh token set under
    `auth.archgate.dev`, not a single token under `plugins.archgate.dev`.
  - `archgate login` writes a
  `credential.https://plugins.archgate.dev.helper`
  entry to the user's global git config, and `archgate login logout`
  removes it.
  - `archgate credential` is a new command, invoked by git rather than by
  users.

  Tokens issued before this change keep working: they remain under
  `plugins.archgate.dev` and are still returned, so existing sessions are
  not
  invalidated until the user signs in again.

  ---------

### Features

* **auth:** log in to the Archgate platform and serve git credentials ([#602](https://github.com/archgate/cli/issues/602)) ([ec154b1](https://github.com/archgate/cli/commit/ec154b197d682febb3c3d541c8ae3a259c75f4d0))

### Bug Fixes

* **plugin-install:** keep Copilot CLI output out of error logs ([#598](https://github.com/archgate/cli/issues/598)) ([2155ed7](https://github.com/archgate/cli/commit/2155ed7eaf82d63c65d0985a0b61fd3a4edc258b)), closes [#595](https://github.com/archgate/cli/issues/595)

## [0.55.0](https://github.com/archgate/cli/compare/v0.54.0...v0.55.0) (2026-08-22)

### Features

* **bun:** adopt Bun 1.4 archive, test parallelism, and terminal APIs ([#576](https://github.com/archgate/cli/issues/576)) ([22715ee](https://github.com/archgate/cli/commit/22715eef22c2a6a99f5807a1ae4f8c7f15b5bf8b))

### Bug Fixes

* **ci:** stop comment runs from evicting the release push run ([#585](https://github.com/archgate/cli/issues/585)) ([9a3c881](https://github.com/archgate/cli/commit/9a3c881caab965460ede278a79fbc020fadcb620)), references [#581](https://github.com/archgate/cli/issues/581) [#575](https://github.com/archgate/cli/issues/575)
* **fs:** survive Bun 1.4's rejecting-read regression, and upgrade to 1.4.0 ([#574](https://github.com/archgate/cli/issues/574)) ([51f7ffc](https://github.com/archgate/cli/commit/51f7ffc5783fff0fb2efd3eb637ca5051b939838))
* **session-context:** report a read failure instead of throwing it ([#577](https://github.com/archgate/cli/issues/577)) ([94ffdcd](https://github.com/archgate/cli/commit/94ffdcd83c3bef51a34ea10defea36ab47eea0cd)), references [#576](https://github.com/archgate/cli/issues/576) [#574](https://github.com/archgate/cli/issues/574) [#576](https://github.com/archgate/cli/issues/576)
* **session-context:** truncate previews on grapheme boundaries ([#581](https://github.com/archgate/cli/issues/581)) ([cc8d93c](https://github.com/archgate/cli/commit/cc8d93c9c7ce538e58a23fdd5de739224d9366e8))

## [0.54.0](https://github.com/archgate/cli/compare/v0.53.0...v0.54.0) (2026-08-19)

### Features

* **check:** skip ADRs whose files scope has no changed files ([#569](https://github.com/archgate/cli/issues/569)) ([3225734](https://github.com/archgate/cli/commit/32257349928970075176349a88a3a87a3da8d961))
* **suppressions:** accept HTML-comment archgate-ignore in markdown ([#571](https://github.com/archgate/cli/issues/571)) ([ec5bbab](https://github.com/archgate/cli/commit/ec5bbab425f96487a0f443227e719ad118511a84)), closes [#570](https://github.com/archgate/cli/issues/570)

### Bug Fixes

* **check:** tolerate unwritable rules.d.ts on read-only filesystems ([#568](https://github.com/archgate/cli/issues/568)) ([b3a7ccd](https://github.com/archgate/cli/commit/b3a7ccd87e00f414e783111526d14a386c4c4ef5))
* **init:** spawn the real executable when importing packs ([#573](https://github.com/archgate/cli/issues/573)) ([fc5cf87](https://github.com/archgate/cli/commit/fc5cf87b986a29a8b05d5e95eda5f34f5c531ee1))

## [0.53.0](https://github.com/archgate/cli/compare/v0.52.0...v0.53.0) (2026-08-08)

### ⚠ BREAKING CHANGES

* **session-context:** detect the AI editor and select it with --editor (#563)

### Features

* **session-context:** detect the AI editor and select it with --editor ([#563](https://github.com/archgate/cli/issues/563)) ([7b377c8](https://github.com/archgate/cli/commit/7b377c86732479d96503c9ecc83e343400631cfc))

### Bug Fixes

* **tests:** stop node:readline mocks leaking a no-op cursorTo ([#560](https://github.com/archgate/cli/issues/560)) ([181572a](https://github.com/archgate/cli/commit/181572a71f1739db6f43318e6de9babcec2830f5)), references [#559](https://github.com/archgate/cli/issues/559)
* **upgrade:** detect failed extraction and stop leaking temp directories ([#561](https://github.com/archgate/cli/issues/561)) ([8e1c5db](https://github.com/archgate/cli/commit/8e1c5db03bb4b8bc43c33c6cf9750abb6ccc1e62)), closes [#554](https://github.com/archgate/cli/issues/554) [#555](https://github.com/archgate/cli/issues/555) [#556](https://github.com/archgate/cli/issues/556), references [#554](https://github.com/archgate/cli/issues/554) [#555](https://github.com/archgate/cli/issues/555) [#556](https://github.com/archgate/cli/issues/556)

## [0.52.0](https://github.com/archgate/cli/compare/v0.51.0...v0.52.0) (2026-08-06)

### ⚠ BREAKING CHANGES

* add --strict and --output <format> (SARIF), remove --json/--ci/--max-warnings from check (#536)

### Features

* add --strict and --output <format> (SARIF), remove --json/--ci/--max-warnings from check ([#536](https://github.com/archgate/cli/issues/536)) ([70b1ede](https://github.com/archgate/cli/commit/70b1edee1f9ba38e6ad0a73ebc1898289e4b6f42))
* **dist:** distribute archgate via winget ([#552](https://github.com/archgate/cli/issues/552)) ([93cb3a8](https://github.com/archgate/cli/commit/93cb3a893b84c08893c71a37524eed69872fe228)), references [#544](https://github.com/archgate/cli/issues/544)
* **lint:** migrate to TypeScript 7 and adopt oxlint type-aware linting ([#534](https://github.com/archgate/cli/issues/534)) ([29daad8](https://github.com/archgate/cli/commit/29daad886dae8f3da80bb9e2af7bde2629ed9d35)), references [#529](https://github.com/archgate/cli/issues/529)
* **plugin:** install Copilot plugin declaratively, covering the desktop app ([#543](https://github.com/archgate/cli/issues/543)) ([ae2b988](https://github.com/archgate/cli/commit/ae2b988af46bb9006c2e91860e91dc297d4eca17))

### Bug Fixes

* bound scan loop, narrow install-method types, and extend ARCH-021 to markdown code spans ([#548](https://github.com/archgate/cli/issues/548)) ([3793d80](https://github.com/archgate/cli/commit/3793d8047933161e5380adadf1be70aae331d2b7)), closes [#541](https://github.com/archgate/cli/issues/541) [#540](https://github.com/archgate/cli/issues/540) [#515](https://github.com/archgate/cli/issues/515), references [#541](https://github.com/archgate/cli/issues/541) [#540](https://github.com/archgate/cli/issues/540) [#515](https://github.com/archgate/cli/issues/515)
* **cli:** exit 0 quietly when the output pipe closes (EPIPE) ([#546](https://github.com/archgate/cli/issues/546)) ([e7bfa19](https://github.com/archgate/cli/commit/e7bfa19e699d9e10e7bbc9f4ae3c271953dc2a72))
* **hooks:** invoke hooks through package scripts instead of a shell ([#557](https://github.com/archgate/cli/issues/557)) ([3b9e411](https://github.com/archgate/cli/commit/3b9e411f5692999c841f243db3b69d557881ff2c)), references [#442](https://github.com/archgate/cli/issues/442) [#441](https://github.com/archgate/cli/issues/441) [#442](https://github.com/archgate/cli/issues/442)

## [0.51.0](https://github.com/archgate/cli/compare/v0.50.0...v0.51.0) (2026-07-26)

### Features

* **adrs:** enforce concise, forward-only code comments (GEN-004) ([#496](https://github.com/archgate/cli/issues/496)) ([9a114b3](https://github.com/archgate/cli/commit/9a114b394161038988d4e688dc678063616ac8cf)), references [#2123](https://github.com/archgate/cli/issues/2123)
* **adrs:** flag stray files at the repository root (GEN-005) ([#535](https://github.com/archgate/cli/issues/535)) ([6a6e765](https://github.com/archgate/cli/commit/6a6e765a87bcd6c3ca644bae1777d1057b77e73b)), closes [#514](https://github.com/archgate/cli/issues/514), references [#500](https://github.com/archgate/cli/issues/500)
* **engine:** add ctx.readYAML and ctx.checkCase rule helpers ([#497](https://github.com/archgate/cli/issues/497)) ([c5d82c5](https://github.com/archgate/cli/commit/c5d82c5d507d5abd662472e988d2c04c540bba8b)), closes [#490](https://github.com/archgate/cli/issues/490), references [#490](https://github.com/archgate/cli/issues/490) [#491](https://github.com/archgate/cli/issues/491) [#499](https://github.com/archgate/cli/issues/499) [#499](https://github.com/archgate/cli/issues/499) [#499](https://github.com/archgate/cli/issues/499) [#499](https://github.com/archgate/cli/issues/499)
* report truncated ADR briefings, trim the ADR corpus 15.6%, add GEN-005 briefing budget ([#501](https://github.com/archgate/cli/issues/501)) ([a9dab40](https://github.com/archgate/cli/commit/a9dab407acb2e4f35eb42331504c5c143da974fe))

### Bug Fixes

* **docs:** relocate ADR content to clear briefing-budget warnings ([#531](https://github.com/archgate/cli/issues/531)) ([c7419b3](https://github.com/archgate/cli/commit/c7419b34ba736d0b97c17748c39d696e156578fe))
* **docs:** restore pt-br diacritics and enforce locale content integrity ([#523](https://github.com/archgate/cli/issues/523)) ([db39104](https://github.com/archgate/cli/commit/db39104da64cd19c04864e1abfb0da115fcce5cf)), closes [#516](https://github.com/archgate/cli/issues/516), references [#231](https://github.com/archgate/cli/issues/231)
* **engine:** allow symlinks that resolve inside the project root ([#500](https://github.com/archgate/cli/issues/500)) ([387bf15](https://github.com/archgate/cli/commit/387bf150ee68f8121eeead5e1a52bf6c59489e29))
* **engine:** reject rule-file reads through a symlinked ancestor directory ([#499](https://github.com/archgate/cli/issues/499)) ([a555f9d](https://github.com/archgate/cli/commit/a555f9d7c7e047c7eb66a77408299fd8b3605dca)), references [#497](https://github.com/archgate/cli/issues/497) [#491](https://github.com/archgate/cli/issues/491) [#497](https://github.com/archgate/cli/issues/497) [#497](https://github.com/archgate/cli/issues/497) [#497](https://github.com/archgate/cli/issues/497) [#497](https://github.com/archgate/cli/issues/497)
* **engine:** scan top-level export declarations with a null source ([#493](https://github.com/archgate/cli/issues/493)) ([d07db03](https://github.com/archgate/cli/commit/d07db03985174c15b8f5480ad805d52a6c1e289b)), closes [#491](https://github.com/archgate/cli/issues/491)
* **engine:** stop dropping AST nodes with exotic literal values ([#494](https://github.com/archgate/cli/issues/494)) ([0015542](https://github.com/archgate/cli/commit/001554264af011d713dd1f4eeba66e4b0bdd2a0c)), closes [#493](https://github.com/archgate/cli/issues/493) [#493](https://github.com/archgate/cli/issues/493)
* **lint:** resolve no-bare-env-restore by captured key and lexical scope ([#524](https://github.com/archgate/cli/issues/524)) ([7094a3a](https://github.com/archgate/cli/commit/7094a3adac2c3d32c4eac1ab6a4c21c7c0bd7b89)), closes [#498](https://github.com/archgate/cli/issues/498)
* **rules:** make ARCH-020 and ARCH-023 match ctx.ast() instead of raw text ([#533](https://github.com/archgate/cli/issues/533)) ([ad5529b](https://github.com/archgate/cli/commit/ad5529b90590461367706da8aa80c50a54813c18)), closes [#513](https://github.com/archgate/cli/issues/513), references [#486](https://github.com/archgate/cli/issues/486)
* **tests:** replace bun:test anti-patterns with idiomatic patterns ([#512](https://github.com/archgate/cli/issues/512)) ([bcb086f](https://github.com/archgate/cli/commit/bcb086f7e5c4da4628a7c08aad9d826dc11e34ef))

## [0.50.0](https://github.com/archgate/cli/compare/v0.49.0...v0.50.0) (2026-07-17)

### Features

* **engine:** cache ctx.ast() parse results within a single check run ([#487](https://github.com/archgate/cli/issues/487)) ([40b39d3](https://github.com/archgate/cli/commit/40b39d3eca1fee8ec4e6a24ef8a8323f92bcb6af)), closes [#482](https://github.com/archgate/cli/issues/482)
* **engine:** ctx.findAstNodes() generic AST node collector ([#486](https://github.com/archgate/cli/issues/486)) ([f14b73b](https://github.com/archgate/cli/commit/f14b73b9372ae13f3f20143e2170741eaa8db1a6)), closes [#483](https://github.com/archgate/cli/issues/483)
* **engine:** support { comments: true } for ctx.ast() Ruby ([#485](https://github.com/archgate/cli/issues/485)) ([36b891f](https://github.com/archgate/cli/commit/36b891f41525442b575698f140a355b776ab4688)), closes [#484](https://github.com/archgate/cli/issues/484)

### Bug Fixes

* **ci:** run PR workflows when a draft is marked ready for review ([#488](https://github.com/archgate/cli/issues/488)) ([ab1fc96](https://github.com/archgate/cli/commit/ab1fc96fd7fd2d11dfbbbfa0d46102a8d23f5290)), closes [#485](https://github.com/archgate/cli/issues/485) [#486](https://github.com/archgate/cli/issues/486)

## [0.49.0](https://github.com/archgate/cli/compare/v0.48.4...v0.49.0) (2026-07-16)

### ⚠ BREAKING CHANGES

* **engine:** block naming runtime globals to close reflective sandbox escapes (#481)
* **engine:** close rule-file sandbox escapes via module allowlist (#477)
* **cli:** emit lean agent-facing JSON payloads by default (#476)

### Features

* **cli:** emit lean agent-facing JSON payloads by default ([#476](https://github.com/archgate/cli/issues/476)) ([04affa3](https://github.com/archgate/cli/commit/04affa3ab0659081c0fa3b0e33d1e0b1886fbc96))
* **engine:** base-revision + comment access for ctx.ast() (closes [#479](https://github.com/archgate/cli/issues/479)) ([#480](https://github.com/archgate/cli/issues/480)) ([49feb1f](https://github.com/archgate/cli/commit/49feb1f7f3895fb98a001892f5917ad384bc25ad)), closes [#477](https://github.com/archgate/cli/issues/477)

### Bug Fixes

* **engine:** block naming runtime globals to close reflective sandbox escapes ([#481](https://github.com/archgate/cli/issues/481)) ([6666df2](https://github.com/archgate/cli/commit/6666df2c61098f354d70ed00da6274a15f454bc1)), closes [#477](https://github.com/archgate/cli/issues/477) [#480](https://github.com/archgate/cli/issues/480)
* **engine:** close rule-file sandbox escapes via module allowlist ([#477](https://github.com/archgate/cli/issues/477)) ([18db14d](https://github.com/archgate/cli/commit/18db14d45b1d50b632d9f9ce98b93d66cf43d1ae))

## [0.48.4](https://github.com/archgate/cli/compare/v0.48.3...v0.48.4) (2026-07-13)

### Performance Improvements

* **engine:** match globs in memory against git-tracked files ([#474](https://github.com/archgate/cli/issues/474)) ([457b835](https://github.com/archgate/cli/commit/457b83584d78c3355f165aa80d89b026e246b8a2)), closes [oven-sh/bun#32596](https://github.com/oven-sh/bun/issues/32596)

## [0.48.3](https://github.com/archgate/cli/compare/v0.48.2...v0.48.3) (2026-07-13)

### Bug Fixes

* **ci:** drop ungranted issues scope from release app tokens ([#472](https://github.com/archgate/cli/issues/472)) ([be559f1](https://github.com/archgate/cli/commit/be559f127e26c1a4762a75a63f59b8f1c21b66d9)), closes [#471](https://github.com/archgate/cli/issues/471)
* **ci:** resolve all open code scanning advisories ([#471](https://github.com/archgate/cli/issues/471)) ([982d638](https://github.com/archgate/cli/commit/982d638e80bf6bcec929e44c2b127137a63d7d8e))

## [0.48.2](https://github.com/archgate/cli/compare/v0.48.1...v0.48.2) (2026-07-11)

### Bug Fixes

* **check:** user-error handling overhaul — file filters, error boundaries, UserError guards ([#467](https://github.com/archgate/cli/issues/467)) ([7ae6440](https://github.com/archgate/cli/commit/7ae6440142b52efea0afcaa8ba7e935a6e3b6a2f))

## [0.48.1](https://github.com/archgate/cli/compare/v0.48.0...v0.48.1) (2026-07-09)

### Bug Fixes

* **ci:** disable toolchain cache in release-binaries ([#462](https://github.com/archgate/cli/issues/462)) ([a4b9829](https://github.com/archgate/cli/commit/a4b9829cdae6817557e14ce4ddb5f1122d03b0c6))
* detect and error on duplicate ADR IDs across files ([#466](https://github.com/archgate/cli/issues/466)) ([991cc9e](https://github.com/archgate/cli/commit/991cc9e07032fd4aeee3cd52c3ca633a3ee071e6)), closes [#465](https://github.com/archgate/cli/issues/465)

## [0.48.0](https://github.com/archgate/cli/compare/v0.47.0...v0.48.0) (2026-07-07)

### Features

* **telemetry:** track project languages, runtimes, and frameworks on check ([#458](https://github.com/archgate/cli/issues/458)) ([2d1c065](https://github.com/archgate/cli/commit/2d1c065a2760f24af35b2d4257332c1a539b765b))

### Performance Improvements

* reduce unnecessary allocations across engine and helpers ([#461](https://github.com/archgate/cli/issues/461)) ([49983a6](https://github.com/archgate/cli/commit/49983a6c15d92221cede58b15498e60b8a9c575d))

## [0.47.0](https://github.com/archgate/cli/compare/v0.46.1...v0.47.0) (2026-07-06)

### Features

* ast-aware rule context (ctx.ast) for TS/JS/Python/Ruby ([#452](https://github.com/archgate/cli/issues/452)) ([81f68c8](https://github.com/archgate/cli/commit/81f68c85a5cdc3890460ca6e3e82db05cf32a3d1))
* **engine:** injectable AST timeout, BOM coverage, .cts support ([#457](https://github.com/archgate/cli/issues/457)) ([32ad715](https://github.com/archgate/cli/commit/32ad715e73536113c9187aa37e320e2d60c153c6)), closes [#453](https://github.com/archgate/cli/issues/453) [#454](https://github.com/archgate/cli/issues/454) [#455](https://github.com/archgate/cli/issues/455)

## [0.46.1](https://github.com/archgate/cli/compare/v0.46.0...v0.46.1) (2026-07-03)

### Bug Fixes

* **session-context:** apply --max-entries on the show subcommands ([#448](https://github.com/archgate/cli/issues/448)) ([e29c70b](https://github.com/archgate/cli/commit/e29c70b0d7497bc57d60897dc86919541648eb4b))

## [0.46.0](https://github.com/archgate/cli/compare/v0.45.7...v0.46.0) (2026-07-02)

### ⚠ BREAKING CHANGES

* **session-context:** per-editor list/show subcommands; remove --skip and its false premise (#446)

### Features

* **session-context:** per-editor list/show subcommands; remove --skip and its false premise ([#446](https://github.com/archgate/cli/issues/446)) ([dd96230](https://github.com/archgate/cli/commit/dd96230b8bffdc5044aac48fbb9fc74f046168ac))

### Bug Fixes

* **ci:** read POSTHOG_PROJECT_ID from secrets, not vars, in release annotation ([#443](https://github.com/archgate/cli/issues/443)) ([a53b305](https://github.com/archgate/cli/commit/a53b30507a139db915271095a5a29ccefbd7cecf))
* detect opencode Desktop app installs, not just the CLI ([#439](https://github.com/archgate/cli/issues/439)) ([ed92b2b](https://github.com/archgate/cli/commit/ed92b2b0dbe86f2ec7767074882ccf95e053747f))
* **hooks:** force bash shell for WorktreeCreate hook on Windows ([#442](https://github.com/archgate/cli/issues/442)) ([9da86cf](https://github.com/archgate/cli/commit/9da86cfac8ddf6c564fcf243e7f870df83a512e5))
* **release:** cap breaking-change bumps to minor while pre-1.0 ([#447](https://github.com/archgate/cli/issues/447)) ([3df6c91](https://github.com/archgate/cli/commit/3df6c91972de196efdbf22e7830fa9d3b53f07d8)), closes [#446](https://github.com/archgate/cli/issues/446) [#440](https://github.com/archgate/cli/issues/440) [#440](https://github.com/archgate/cli/issues/440) [#440](https://github.com/archgate/cli/issues/440)
* repair broken WorktreeCreate hook and add PR approval policy ([#441](https://github.com/archgate/cli/issues/441)) ([de5e97d](https://github.com/archgate/cli/commit/de5e97dcbd3b0f3d0d4e3a5b36ec0feb7bcd395c))
* **session-context:** select top-level opencode sessions, add --root flag ([#445](https://github.com/archgate/cli/issues/445)) ([29b13f4](https://github.com/archgate/cli/commit/29b13f49fce76a5f7afdc9d6c5264ebe4e3c120c))

## [0.45.7](https://github.com/archgate/cli/compare/v0.45.6...v0.45.7) (2026-06-27)

### Bug Fixes

* **deps:** update docs dependencies ([#437](https://github.com/archgate/cli/issues/437)) ([e8f10c1](https://github.com/archgate/cli/commit/e8f10c1c670691ca6433bacc1f7150c2482f3003))
* handle parse errors in rule scanner and loader gracefully ([#432](https://github.com/archgate/cli/issues/432)) ([7c384d2](https://github.com/archgate/cli/commit/7c384d216655d892294cc33940adac53c87ecb77)), closes [#130690158](https://github.com/archgate/cli/issues/130690158)
* resolve all knip unused dependency and unlisted binary warnings ([#434](https://github.com/archgate/cli/issues/434)) ([d7690b2](https://github.com/archgate/cli/commit/d7690b2e9e3576446b356899518692b8979449a5))

## [0.45.6](https://github.com/archgate/cli/compare/v0.45.5...v0.45.6) (2026-06-22)

### Bug Fixes

* **engine:** pre-expand brace patterns with path separators in ctx.glob() ([#422](https://github.com/archgate/cli/issues/422)) ([6eade7a](https://github.com/archgate/cli/commit/6eade7a7d74244044140e4032ebad3e6a7d088ca)), closes [#421](https://github.com/archgate/cli/issues/421)
* **engine:** re-validate expanded brace patterns against safeGlob ([#424](https://github.com/archgate/cli/issues/424)) ([09593e7](https://github.com/archgate/cli/commit/09593e7b36ad9cff4c3142a4b10d51ef97d57e69)), closes [#422](https://github.com/archgate/cli/issues/422)

## [0.45.5](https://github.com/archgate/cli/compare/v0.45.4...v0.45.5) (2026-06-20)

### Bug Fixes

* **sentry:** capture unexpected command errors in Sentry ([#417](https://github.com/archgate/cli/issues/417)) ([cde0600](https://github.com/archgate/cli/commit/cde060083886e575aad2c626be33b46cb9234259))

## [0.45.4](https://github.com/archgate/cli/compare/v0.45.3...v0.45.4) (2026-06-15)

### Bug Fixes

* **import:** improve error messages and extract business logic ([#413](https://github.com/archgate/cli/issues/413)) ([337beae](https://github.com/archgate/cli/commit/337beaeb62926e196c582c8946227eee500f4415))

## [0.45.3](https://github.com/archgate/cli/compare/v0.45.2...v0.45.3) (2026-06-11)

### Bug Fixes

* **engine:** include uncommitted working-tree changes in base-ref change detection ([#409](https://github.com/archgate/cli/issues/409)) ([ee0b1c1](https://github.com/archgate/cli/commit/ee0b1c1deb810761af842623ebf6ee0ab5184d4b)), closes [#403](https://github.com/archgate/cli/issues/403)

## [0.45.2](https://github.com/archgate/cli/compare/v0.45.1...v0.45.2) (2026-06-11)

### Bug Fixes

* **prompts:** replace removed inquirer "list" prompt type with "select" ([#406](https://github.com/archgate/cli/issues/406)) ([34b72d7](https://github.com/archgate/cli/commit/34b72d7201025447db1cde58fe10e5b0ca4312b1))

## [0.45.1](https://github.com/archgate/cli/compare/v0.45.0...v0.45.1) (2026-06-10)

### Bug Fixes

* **install:** verify release assets exist before trusting advertised version; test isolation fixes ([#404](https://github.com/archgate/cli/issues/404)) ([be5e7d9](https://github.com/archgate/cli/commit/be5e7d95eb76a07a066b06abb318efa141272a3f))

## [0.45.0](https://github.com/archgate/cli/compare/v0.43.0...v0.45.0) (2026-06-10)

### Features

* **cursor:** automated plugin install via tarball download ([#395](https://github.com/archgate/cli/issues/395)) ([41eb37e](https://github.com/archgate/cli/commit/41eb37ec8fed506ca3b29f1095eb62b001880219))

### Bug Fixes

* **opencode:** extract to config dir and clean stale files on install ([#400](https://github.com/archgate/cli/issues/400)) ([51b41e7](https://github.com/archgate/cli/commit/51b41e7dcc28e13111658020102d0ae98b526d42))
* **tests:** eliminate user-scope pollution and global module mocks in tests ([#401](https://github.com/archgate/cli/issues/401)) ([0cff642](https://github.com/archgate/cli/commit/0cff64231a1341b4e9df6ad21d950e26d8a84611))

## [0.44.0](https://github.com/archgate/cli/compare/v0.43.0...v0.44.0) (2026-06-09)

### Features

* **cursor:** automated plugin install via tarball download ([#395](https://github.com/archgate/cli/issues/395)) ([41eb37e](https://github.com/archgate/cli/commit/41eb37ec8fed506ca3b29f1095eb62b001880219))

### Bug Fixes

* **opencode:** extract to config dir and clean stale files on install ([#400](https://github.com/archgate/cli/issues/400)) ([51b41e7](https://github.com/archgate/cli/commit/51b41e7dcc28e13111658020102d0ae98b526d42))

## [0.43.0](https://github.com/archgate/cli/compare/v0.41.1...v0.43.0) (2026-05-30)

### Features

* **engine:** add inline suppression via archgate-ignore comments ([#383](https://github.com/archgate/cli/issues/383)) ([1240860](https://github.com/archgate/cli/commit/12408603724f2bcb7be22950624e83563179e6ab))

### Bug Fixes

* **ci:** stop cancelling main branch CI runs on concurrent pushes ([#392](https://github.com/archgate/cli/issues/392)) ([9edabde](https://github.com/archgate/cli/commit/9edabde98ac23bf1fdeb244be634c4b54805f5ad))
* **deps:** resolve dependency dashboard deprecation and lookup warnings ([#387](https://github.com/archgate/cli/issues/387)) ([18eae44](https://github.com/archgate/cli/commit/18eae4481b2210c796276ff0718fcd91cc9a8144)), closes [#107](https://github.com/archgate/cli/issues/107)
* **docs:** restore Norwegian Bokmål diacritical marks across nb/ locale ([#384](https://github.com/archgate/cli/issues/384)) ([ef98b39](https://github.com/archgate/cli/commit/ef98b39ec0b85bc7f48c1325810b5d27323a138e))
* **shims,docs:** resolve CodeQL and AI code quality findings ([#388](https://github.com/archgate/cli/issues/388)) ([63ec93f](https://github.com/archgate/cli/commit/63ec93fc3ebe603a856a24f5ffef8120e357ce4c))

## [0.42.0](https://github.com/archgate/cli/compare/v0.41.1...v0.42.0) (2026-05-30)

### Features

* **engine:** add inline suppression via archgate-ignore comments ([#383](https://github.com/archgate/cli/issues/383)) ([1240860](https://github.com/archgate/cli/commit/12408603724f2bcb7be22950624e83563179e6ab))

### Bug Fixes

* **deps:** resolve dependency dashboard deprecation and lookup warnings ([#387](https://github.com/archgate/cli/issues/387)) ([18eae44](https://github.com/archgate/cli/commit/18eae4481b2210c796276ff0718fcd91cc9a8144)), closes [#107](https://github.com/archgate/cli/issues/107)
* **docs:** restore Norwegian Bokmål diacritical marks across nb/ locale ([#384](https://github.com/archgate/cli/issues/384)) ([ef98b39](https://github.com/archgate/cli/commit/ef98b39ec0b85bc7f48c1325810b5d27323a138e))
* **shims,docs:** resolve CodeQL and AI code quality findings ([#388](https://github.com/archgate/cli/issues/388)) ([63ec93f](https://github.com/archgate/cli/commit/63ec93fc3ebe603a856a24f5ffef8120e357ce4c))

## [0.41.1](https://github.com/archgate/cli/compare/v0.41.0...v0.41.1) (2026-05-29)

### Bug Fixes

* **shims:** fix rubygem and pypi publish failures ([#377](https://github.com/archgate/cli/issues/377)) ([76324d1](https://github.com/archgate/cli/commit/76324d163526038f8ebb3d4d6f07aa23ed65e5f4)), closes [#378](https://github.com/archgate/cli/issues/378)

## [0.41.0](https://github.com/archgate/cli/compare/v0.40.0...v0.41.0) (2026-05-29)

### Features

* **adr:** convert agent-memory patterns into enforced ADR rules ([#376](https://github.com/archgate/cli/issues/376)) ([267e7e4](https://github.com/archgate/cli/commit/267e7e434c9c935c758ba2e56689b76828dc95d7))
* **check:** add --max-warnings flag to fail on warnings ([#374](https://github.com/archgate/cli/issues/374)) ([20920de](https://github.com/archgate/cli/commit/20920de3c8ebe8bd59aa42401a65b85ef0ff56ba))
* **lint:** add bun:test expect-expect oxlint plugin ([#373](https://github.com/archgate/cli/issues/373)) ([1bda975](https://github.com/archgate/cli/commit/1bda975c9e1d0b2abc6311c6bcdc14573fe3a60a)), closes [#353](https://github.com/archgate/cli/issues/353)

### Bug Fixes

* **ci:** pin pip build dependency by hash for Scorecard compliance ([#361](https://github.com/archgate/cli/issues/361)) ([2282b1e](https://github.com/archgate/cli/commit/2282b1ec207bbd813a1d5f72d754ff412b0d9613)), closes [#16](https://github.com/archgate/cli/issues/16)
* **release:** repair shim publishing and distribute synced package READMEs ([#368](https://github.com/archgate/cli/issues/368)) ([059a4db](https://github.com/archgate/cli/commit/059a4db0fa114b422369c3567931617ba2c6b2d4))
* **shims:** add per-package LICENSE files and enforce shim license sync ([#370](https://github.com/archgate/cli/issues/370)) ([15bdb47](https://github.com/archgate/cli/commit/15bdb473c0720fe0fa0882bdf4a8e69e85fbe863))

## [0.40.0](https://github.com/archgate/cli/compare/v0.39.0...v0.40.0) (2026-05-28)

### Features

* multi-ecosystem shim distribution and CI test coverage ([#356](https://github.com/archgate/cli/issues/356)) ([3bd562e](https://github.com/archgate/cli/commit/3bd562e94444ad3b2dde29d39249162fe15f7f06))

### Bug Fixes

* **ci:** detect workflow changes that affect shim tests ([#360](https://github.com/archgate/cli/issues/360)) ([372baf2](https://github.com/archgate/cli/commit/372baf2635ad1bcdd5b864700408c8664f87c3d4))

## [0.39.0](https://github.com/archgate/cli/compare/v0.38.0...v0.39.0) (2026-05-25)

### Features

* **check:** add --base flag for cross-file rule parity between local and CI ([#339](https://github.com/archgate/cli/issues/339)) ([1058aa5](https://github.com/archgate/cli/commit/1058aa5550492eb169a74b93e3190550fbc2487f)), closes [#338](https://github.com/archgate/cli/issues/338)

### Performance Improvements

* **check:** batch git subprocesses and auto-populate baseBranch on init ([#347](https://github.com/archgate/cli/issues/347)) ([d0aa6b2](https://github.com/archgate/cli/commit/d0aa6b2b4fb223d58bafa507f1877eecd8e0cb85)), closes [#343](https://github.com/archgate/cli/issues/343) [#346](https://github.com/archgate/cli/issues/346) [#343](https://github.com/archgate/cli/issues/343) [#346](https://github.com/archgate/cli/issues/346)
* **check:** parallelize file reads in grepFiles() ([#349](https://github.com/archgate/cli/issues/349)) ([1d7bd1f](https://github.com/archgate/cli/commit/1d7bd1f22a50edb0c55f8e651eccfa87e9f92a91)), closes [#344](https://github.com/archgate/cli/issues/344)

## [0.38.0](https://github.com/archgate/cli/compare/v0.37.0...v0.38.0) (2026-05-24)

### Features

* **session-context:** add --skip option for sub-agent session reads ([#330](https://github.com/archgate/cli/issues/330)) ([a3fcdd5](https://github.com/archgate/cli/commit/a3fcdd5cdc8e3cb2c61424c9e6f88241996bf54d))
* **upgrade:** prompt to update editor plugins after CLI upgrade ([#334](https://github.com/archgate/cli/issues/334)) ([a330b5c](https://github.com/archgate/cli/commit/a330b5c22311de65b8a676153aaf13d7846762b4))
* warn when ADR file scope is too broad ([#329](https://github.com/archgate/cli/issues/329)) ([0d99b7f](https://github.com/archgate/cli/commit/0d99b7f8222f51097b6263ad807653729ba5299c))

### Bug Fixes

* **ci:** revert SLSA reusable workflow to tag pin ([#322](https://github.com/archgate/cli/issues/322)) ([dee4999](https://github.com/archgate/cli/commit/dee49991a05a5f12e1aba4cbc6a3c1d3f271adb0)), closes [#284](https://github.com/archgate/cli/issues/284) [#10](https://github.com/archgate/cli/issues/10) [slsa-framework/slsa-github-generator#150](https://github.com/slsa-framework/slsa-github-generator/issues/150)

## [0.37.0](https://github.com/archgate/cli/compare/v0.36.3...v0.37.0) (2026-05-18)

### Features

* gitignore filtering for rule context and respectGitignore frontmatter opt-out ([#321](https://github.com/archgate/cli/issues/321)) ([97f1ebb](https://github.com/archgate/cli/commit/97f1ebbf2f159ee5edbb98b47e576b5f21b54291))

## [0.36.3](https://github.com/archgate/cli/compare/v0.36.2...v0.36.3) (2026-05-15)

### Bug Fixes

* **ci:** remove proto 0.56.3 pin from Windows smoke test ([#312](https://github.com/archgate/cli/issues/312)) ([c895559](https://github.com/archgate/cli/commit/c89555972bda4721561babb05628e1a999d2de00))
* windows terminal rendering, telemetry notice, and plugin install issues ([#316](https://github.com/archgate/cli/issues/316)) ([fe41ab6](https://github.com/archgate/cli/commit/fe41ab6cadd5c909bc9a0fe68e721131c5013d08))

## [0.36.2](https://github.com/archgate/cli/compare/v0.36.1...v0.36.2) (2026-05-11)

### Bug Fixes

* **ci:** resolve smoke test race condition and add explicit CodeQL workflow ([#308](https://github.com/archgate/cli/issues/308)) ([f88bb7e](https://github.com/archgate/cli/commit/f88bb7edbc72ee8ee60f5fe46ad31bb74b5ca659)), closes [#279](https://github.com/archgate/cli/issues/279)

## [0.36.1](https://github.com/archgate/cli/compare/v0.36.0...v0.36.1) (2026-05-11)

### Bug Fixes

* **security:** remove postinstall script, download binary on first run only ([#306](https://github.com/archgate/cli/issues/306)) ([41696f4](https://github.com/archgate/cli/commit/41696f43e42cc21d4332630b3a4fd1ab732ad5dc))

## [0.36.0](https://github.com/archgate/cli/compare/v0.35.0...v0.36.0) (2026-05-11)

### Features

* greenfield wizard and archgate adr sync ([#302](https://github.com/archgate/cli/issues/302)) ([ffa9a80](https://github.com/archgate/cli/commit/ffa9a804d496a3a014e58795bb2db82f742edda5))

### Bug Fixes

* **ci:** fix Codecov coverage and test results uploads ([#303](https://github.com/archgate/cli/issues/303)) ([0cc2a5b](https://github.com/archgate/cli/commit/0cc2a5b4c0e544bfbb87b68a28f29dc7fb24a11e)), closes [codecov/codecov-action#1794](https://github.com/codecov/codecov-action/issues/1794) [#1839](https://github.com/archgate/cli/issues/1839) [#1623](https://github.com/archgate/cli/issues/1623) [codecov/codecov-action#1945](https://github.com/codecov/codecov-action/issues/1945)
* **ci:** pin proto 0.56.3 on Windows, restore node 24 ([#299](https://github.com/archgate/cli/issues/299)) ([d38224b](https://github.com/archgate/cli/commit/d38224b758618996b8fc48d380a0cbd60d75f82b))

## [0.35.0](https://github.com/archgate/cli/compare/v0.34.0...v0.35.0) (2026-05-11)

### Features

* archgate adr import — registry import command ([#296](https://github.com/archgate/cli/issues/296)) ([ba42e97](https://github.com/archgate/cli/commit/ba42e9780736725fff423355b1f45e542b98aa7a))

## [0.34.0](https://github.com/archgate/cli/compare/v0.33.3...v0.34.0) (2026-05-10)

### Features

* legal compliance remediation ([#290](https://github.com/archgate/cli/issues/290)) ([ac71728](https://github.com/archgate/cli/commit/ac71728fbc2b1c5f2e8f2eff686ed0d0b8d1ec69))
* support custom ADR directory via config.json paths field ([#293](https://github.com/archgate/cli/issues/293)) ([1e003ab](https://github.com/archgate/cli/commit/1e003abd33216280b2318b2c25e45d1848961eec))

## [0.33.3](https://github.com/archgate/cli/compare/v0.33.2...v0.33.3) (2026-05-10)

### Bug Fixes

* **deps:** update dependency @astrojs/starlight to ^0.39.0 ([#289](https://github.com/archgate/cli/issues/289)) ([d704d75](https://github.com/archgate/cli/commit/d704d757657b8d6fc8b394cca9fd25ddf943b452))
* remove target directory from opencode install success message ([#281](https://github.com/archgate/cli/issues/281)) ([73ce5b0](https://github.com/archgate/cli/commit/73ce5b0e1ee4ec5624060d6994671078158faeec))

### Performance Improvements

* lazy-load inquirer and defer telemetry init to halve startup latency ([#286](https://github.com/archgate/cli/issues/286)) ([15c6b3c](https://github.com/archgate/cli/commit/15c6b3c8bc1b0350876d8177cb1e4a665c659c98))

## [0.33.2](https://github.com/archgate/cli/compare/v0.33.1...v0.33.2) (2026-05-08)

### Bug Fixes

* reset cursor to column 0 after inquirer prompts on Windows ([#278](https://github.com/archgate/cli/issues/278)) ([e390c47](https://github.com/archgate/cli/commit/e390c47e7c761439b9cbe2236a91cf14125787f5))

## [0.33.1](https://github.com/archgate/cli/compare/v0.33.0...v0.33.1) (2026-05-06)

### Bug Fixes

* rewrite opencode session-context to read from SQLite database ([#275](https://github.com/archgate/cli/issues/275)) ([fc7857e](https://github.com/archgate/cli/commit/fc7857ee26545b353800ca75116078d0e550ae80))

## [0.33.0](https://github.com/archgate/cli/compare/v0.32.0...v0.33.0) (2026-05-05)

### Features

* add session-context support for Copilot CLI and opencode ([#273](https://github.com/archgate/cli/issues/273)) ([03e9746](https://github.com/archgate/cli/commit/03e97464f221277aa34c0b31024cbb261d8416a4))

### Bug Fixes

* make multi-editor plugin installs independent of each other ([#270](https://github.com/archgate/cli/issues/270)) ([ffdb8e0](https://github.com/archgate/cli/commit/ffdb8e0ec476cc0c5038f4823691f06e7cf7596a))
* show download progress and increase timeout during binary upgrade ([#272](https://github.com/archgate/cli/issues/272)) ([ed4776b](https://github.com/archgate/cli/commit/ed4776b1ca502fe66a3957e80998f0c500ea2bbf))

## [0.32.0](https://github.com/archgate/cli/compare/v0.31.3...v0.32.0) (2026-05-04)

### Features

* add Sentry tunnel and route error tracking through s.archgate.dev ([#266](https://github.com/archgate/cli/issues/266)) ([38c6a82](https://github.com/archgate/cli/commit/38c6a82e2c3115856e67fc856d14f9035b3bb889))

### Bug Fixes

* suppress PostHog telemetry errors behind corporate proxies ([#264](https://github.com/archgate/cli/issues/264)) ([f130487](https://github.com/archgate/cli/commit/f130487841f00af6a9ff67d001c5591db86871c5))

## [0.31.3](https://github.com/archgate/cli/compare/v0.31.2...v0.31.3) (2026-05-04)

### Bug Fixes

* clean up stale .old binary at startup instead of via detached process ([#261](https://github.com/archgate/cli/issues/261)) ([621bb6b](https://github.com/archgate/cli/commit/621bb6b1b83f7dc32fb64cb85726e472eb399c67))

## [0.31.2](https://github.com/archgate/cli/compare/v0.31.1...v0.31.2) (2026-05-02)

### Bug Fixes

* **ci:** remove backfill-attestations workflow ([#258](https://github.com/archgate/cli/issues/258)) ([6a32d09](https://github.com/archgate/cli/commit/6a32d09e01187aa794d99ecb5b7da1e9ab172c00))

## [0.31.1](https://github.com/archgate/cli/compare/v0.31.0...v0.31.1) (2026-04-29)

### Bug Fixes

* **ci:** revert SLSA reusable workflow to tag pin ([#250](https://github.com/archgate/cli/issues/250)) ([f350bce](https://github.com/archgate/cli/commit/f350bce0a12ad82c89aa297cc411f7cecefd2c91)), closes [#245](https://github.com/archgate/cli/issues/245)
* **ci:** use GH App token for release PR job to trigger CI naturally ([#252](https://github.com/archgate/cli/issues/252)) ([6c9acd0](https://github.com/archgate/cli/commit/6c9acd032b5434b1f6c9636df4336882e7f426e6)), closes [#131](https://github.com/archgate/cli/issues/131)

## [0.31.0](https://github.com/archgate/cli/compare/v0.30.2...v0.31.0) (2026-04-29)

### Features

* **installer:** detect and update PowerShell profiles on Windows ([#248](https://github.com/archgate/cli/issues/248)) ([3f142ce](https://github.com/archgate/cli/commit/3f142ce1d4bf62cd7b4f9c80d6155b8e9fdc7902))

### Bug Fixes

* **ci:** add SLSA provenance to release artifacts ([#243](https://github.com/archgate/cli/issues/243)) ([f80b942](https://github.com/archgate/cli/commit/f80b942155a8ff19616713e62024005a20f58959))
* **ci:** pin SLSA reusable workflow by SHA ([#245](https://github.com/archgate/cli/issues/245)) ([92d4829](https://github.com/archgate/cli/commit/92d48299db4f5d6e36446a97130f2d95a77e077e)), closes [#13](https://github.com/archgate/cli/issues/13)
* **init:** hide opencode user-scope path from init output ([#249](https://github.com/archgate/cli/issues/249)) ([7b04f04](https://github.com/archgate/cli/commit/7b04f04270d13167397c15ab191219dda4cf07b0))

## [0.30.2](https://github.com/archgate/cli/compare/v0.30.1...v0.30.2) (2026-04-27)

### Bug Fixes

* **ci:** add DCO sign-off to release PR commits ([#239](https://github.com/archgate/cli/issues/239)) ([946e169](https://github.com/archgate/cli/commit/946e16979a3225e6d2e9353f869a9d89fa03bf8c))
* **ci:** enable dco sign-off for renovate commits ([#234](https://github.com/archgate/cli/issues/234)) ([0397bc9](https://github.com/archgate/cli/commit/0397bc9fa439e7b8d6cb57ae75b5ed2fa3d82be2))
* remove invalid dco option from renovate.json ([#238](https://github.com/archgate/cli/issues/238)) ([4603a84](https://github.com/archgate/cli/commit/4603a846cd2ec8eeca3a3c24f106d51f88e264c9))

## [0.30.1](https://github.com/archgate/cli/compare/v0.30.0...v0.30.1) (2026-04-26)

### Bug Fixes

* **engine:** match dot-prefixed dirs in ctx.glob() and ADR file scopes ([#223](https://github.com/archgate/cli/issues/223)) ([2b3eba4](https://github.com/archgate/cli/commit/2b3eba4dae00f6b035c3a7a84a93809fc6012eec)), closes [#222](https://github.com/archgate/cli/issues/222) [#222](https://github.com/archgate/cli/issues/222)

## [0.30.0](https://github.com/archgate/cli/compare/v0.29.0...v0.30.0) (2026-04-23)

### Features

* **init:** add opencode as a fifth editor target ([#217](https://github.com/archgate/cli/issues/217)) ([58f8aaa](https://github.com/archgate/cli/commit/58f8aaab48da7f1d27a7b5678560e28dd05f3468))

## [0.29.0](https://github.com/archgate/cli/compare/v0.28.0...v0.29.0) (2026-04-16)

### Features

* **adr:** support custom domains via `archgate domain` commands ([#212](https://github.com/archgate/cli/issues/212)) ([2717763](https://github.com/archgate/cli/commit/271776347a8f35e5ef812e1612f6d2638c8e8dfa))
* **docs:** add PostHog web analytics ([#208](https://github.com/archgate/cli/issues/208)) ([0502ecd](https://github.com/archgate/cli/commit/0502ecd6d9f2da11c56d43daa25318d5d845beda))

### Bug Fixes

* **telemetry:** await initTelemetry so command_executed carries repo_id ([#211](https://github.com/archgate/cli/issues/211)) ([4ffbb70](https://github.com/archgate/cli/commit/4ffbb706029f370e7f277c764a5aba602a6d7e76))

### Performance Improvements

* **cli:** remove 3s exit tail and trim startup overhead ([#213](https://github.com/archgate/cli/issues/213)) ([9e442d6](https://github.com/archgate/cli/commit/9e442d60bb4d87c0b86d072301481a943bca4954)), closes [#6](https://github.com/archgate/cli/issues/6) [#211](https://github.com/archgate/cli/issues/211)

## [0.28.0](https://github.com/archgate/cli/compare/v0.27.0...v0.28.0) (2026-04-14)

### Features

* **telemetry:** fix command/exit-code tracking and enrich events ([#206](https://github.com/archgate/cli/issues/206)) ([d798061](https://github.com/archgate/cli/commit/d798061f76f890fa4b75e0559d874fb6e406c7c9))

### Bug Fixes

* address valid AI quality findings ([#202](https://github.com/archgate/cli/issues/202)) ([8c63cd6](https://github.com/archgate/cli/commit/8c63cd6154fe2049d911802d1ac155b55fc6acc4))

## [0.27.0](https://github.com/archgate/cli/compare/v0.26.2...v0.27.0) (2026-03-31)

### Features

* native Cursor plugin support via marketplace and VSIX install ([#182](https://github.com/archgate/cli/issues/182)) ([bc7a120](https://github.com/archgate/cli/commit/bc7a120829b52fa3fbf7e30575fd1ec10154385d))

### Bug Fixes

* use correct path encoding for Cursor session-context on Windows ([#181](https://github.com/archgate/cli/issues/181)) ([9e531ee](https://github.com/archgate/cli/commit/9e531eef4278b2e1ad1ecab515dc06f5673c70ca))
* use VS Code marketplace URL in copilot init fallback ([#186](https://github.com/archgate/cli/issues/186)) ([e0187f9](https://github.com/archgate/cli/commit/e0187f99a778c9f8eec5a1a42ac7e9892fe59b8a))

## [0.26.2](https://github.com/archgate/cli/compare/v0.26.1...v0.26.2) (2026-03-25)

### Bug Fixes

* suppress all GCM interactive prompts in credential store ([#176](https://github.com/archgate/cli/issues/176)) ([5d9bd33](https://github.com/archgate/cli/commit/5d9bd333180d1769dd887fbdeda5b8c46ad27efa))

## [0.26.1](https://github.com/archgate/cli/compare/v0.26.0...v0.26.1) (2026-03-25)

### Bug Fixes

* show manual install commands on failure, split CLI docs ([#171](https://github.com/archgate/cli/issues/171)) ([91544c4](https://github.com/archgate/cli/commit/91544c43412d85dcb8609c435df3cb0cecddc526))

## [0.26.0](https://github.com/archgate/cli/compare/v0.25.1...v0.26.0) (2026-03-24)

### Features

* add doctor command and auto-detect editors ([#166](https://github.com/archgate/cli/issues/166)) ([ec5be2a](https://github.com/archgate/cli/commit/ec5be2a27346737a17b1574d845a3cd942e0e3c3))
* add global --log-level option ([#170](https://github.com/archgate/cli/issues/170)) ([972028e](https://github.com/archgate/cli/commit/972028e3b3928358925c334635b67a2661b9d99e))

### Bug Fixes

* filter Sentry noise from tests and user cancellations ([#169](https://github.com/archgate/cli/issues/169)) ([2c988b6](https://github.com/archgate/cli/commit/2c988b6616bf509870e91abb11edcba7abce1c5b))

## [0.25.1](https://github.com/archgate/cli/compare/v0.25.0...v0.25.1) (2026-03-24)

### Bug Fixes

* avoid Windows CI timeout in init idempotency test ([#164](https://github.com/archgate/cli/issues/164)) ([8fdbe29](https://github.com/archgate/cli/commit/8fdbe29b3dc07a8ccc733820c5d2ab888dcdd786))

## [0.25.0](https://github.com/archgate/cli/compare/v0.24.0...v0.25.0) (2026-03-23)

### Features

* add typed readJSON overload for package.json ([#162](https://github.com/archgate/cli/issues/162)) ([1240080](https://github.com/archgate/cli/commit/12400809c82523780f9af0ff63a4367a4a5cb0af))
* add VS Code extension install via plugin install ([#161](https://github.com/archgate/cli/issues/161)) ([f71bd4d](https://github.com/archgate/cli/commit/f71bd4d6640e294c278b88de688088ed95d3b2c7))

### Bug Fixes

* remove plaintext token storage and fix upgrade losing login ([#160](https://github.com/archgate/cli/issues/160)) ([390ef9b](https://github.com/archgate/cli/commit/390ef9b4f7fc80bb205d3a8fa196a7c9cef19c31))

## [0.24.0](https://github.com/archgate/cli/compare/v0.23.2...v0.24.0) (2026-03-23)

### Features

* validate rule file syntax conventions ([#159](https://github.com/archgate/cli/issues/159)) ([f600f88](https://github.com/archgate/cli/commit/f600f887db5b6c6c14eca5b454b41685cb25f056))

### Bug Fixes

* **ci:** remove self-referencing archgate proto plugin ([#157](https://github.com/archgate/cli/issues/157)) ([66d71ac](https://github.com/archgate/cli/commit/66d71ac04c69405df29c6702bf987e0ba9a353cf))

## [0.23.2](https://github.com/archgate/cli/compare/v0.23.1...v0.23.2) (2026-03-23)

### Bug Fixes

* correct scanner positions, suppress stderr noise, and fix stdin hang ([#155](https://github.com/archgate/cli/issues/155)) ([387b318](https://github.com/archgate/cli/commit/387b318edd8945faa86f89c9450599678da6d199))

## [0.23.1](https://github.com/archgate/cli/compare/v0.23.0...v0.23.1) (2026-03-23)

### Bug Fixes

* report blocked rules and range info in JSON output ([#152](https://github.com/archgate/cli/issues/152)) ([0acb40d](https://github.com/archgate/cli/commit/0acb40d24e701f652d920e48257b97980bca58fb))

## [0.23.0](https://github.com/archgate/cli/compare/v0.21.0...v0.23.0) (2026-03-23)

### Features

* add file arguments to check command ([#147](https://github.com/archgate/cli/issues/147)) ([63299a1](https://github.com/archgate/cli/commit/63299a1526230537611598853d2911481d1bab6a))
* add GEN-003 ADR for tool invocation via package scripts ([#149](https://github.com/archgate/cli/issues/149)) ([58eb611](https://github.com/archgate/cli/commit/58eb611572f26497f03d1e6106c58b697c3450f4))

### Bug Fixes

* prevent release push race condition ([#151](https://github.com/archgate/cli/issues/151)) ([0405f75](https://github.com/archgate/cli/commit/0405f75ecf0ec3c0d51d962882e713657c6b839a))

## [0.22.0](https://github.com/archgate/cli/compare/v0.21.0...v0.22.0) (2026-03-23)

### Features

* add file arguments to check command ([#147](https://github.com/archgate/cli/issues/147)) ([63299a1](https://github.com/archgate/cli/commit/63299a1526230537611598853d2911481d1bab6a))

## [0.21.0](https://github.com/archgate/cli/compare/v0.20.0...v0.21.0) (2026-03-23)

### Features

* add security scanner for .rules.ts files ([#145](https://github.com/archgate/cli/issues/145)) ([1148af6](https://github.com/archgate/cli/commit/1148af622dd540611ecfe59f90b886869d931657))

### Bug Fixes

* copilot CLI plugin install uses wrong URL and command ([#143](https://github.com/archgate/cli/issues/143)) ([a5562c7](https://github.com/archgate/cli/commit/a5562c71216dea376c35141b1f5b62fc658b0e46))
* use two-segment URL path for VS Code marketplace ([#146](https://github.com/archgate/cli/issues/146)) ([e995bd5](https://github.com/archgate/cli/commit/e995bd53ec6310e38b58b5bbd4f9eca63040f0e8))

## [0.20.0](https://github.com/archgate/cli/compare/v0.19.0...v0.20.0) (2026-03-22)

### Features

* wire PostHog telemetry into CLI lifecycle ([#141](https://github.com/archgate/cli/issues/141)) ([292ff58](https://github.com/archgate/cli/commit/292ff5809ab925b135c4e074a48eb211bd77ff75))

## [0.19.0](https://github.com/archgate/cli/compare/v0.18.0...v0.19.0) (2026-03-22)

### Features

* store tokens in git credential manager instead of plaintext ([#138](https://github.com/archgate/cli/issues/138)) ([e495e01](https://github.com/archgate/cli/commit/e495e018f84d0bed68186f71a9d888659f22d40d))

## [0.18.0](https://github.com/archgate/cli/compare/v0.17.2...v0.18.0) (2026-03-22)

### Features

* add anonymous telemetry and error tracking ([#135](https://github.com/archgate/cli/issues/135)) ([fadfcb1](https://github.com/archgate/cli/commit/fadfcb19a87aef931702bb81abd4b4385ebae5d5))

### Bug Fixes

* **ci:** skip release PR validation when branch missing ([#133](https://github.com/archgate/cli/issues/133)) ([d424244](https://github.com/archgate/cli/commit/d4242442d762e63bcf0e997e605b4a283632601f))

## [0.17.2](https://github.com/archgate/cli/compare/v0.17.1...v0.17.2) (2026-03-21)

### Bug Fixes

* **ci:** post status checks on release PR ([#131](https://github.com/archgate/cli/issues/131)) ([dd2156e](https://github.com/archgate/cli/commit/dd2156eef2e4639f42d48c4bc5d60760acde8036))
* **config:** unify docs dependencies into a single Renovate PR ([#129](https://github.com/archgate/cli/issues/129)) ([999a237](https://github.com/archgate/cli/commit/999a2375dd1d6891f37d2e202d510c068172303e))
* **deps:** group docs dependencies into a single Renovate PR ([#125](https://github.com/archgate/cli/issues/125)) ([4c1ad20](https://github.com/archgate/cli/commit/4c1ad201c06ad236b4823bfac3d971e24933bc53))
* **deps:** update docs dependencies ([#126](https://github.com/archgate/cli/issues/126)) ([4c7008a](https://github.com/archgate/cli/commit/4c7008a568c67b08c05dae07653d4c6c6f7f0f04))
* encode colons and dots in session-context project path ([#130](https://github.com/archgate/cli/issues/130)) ([262a172](https://github.com/archgate/cli/commit/262a17234cfec5dbe06c152735c3d4a4e8f8707c))

## [0.17.1](https://github.com/archgate/cli/compare/v0.17.0...v0.17.1) (2026-03-21)

### Bug Fixes

* serve version from static endpoint to avoid GitHub API rate limits ([#112](https://github.com/archgate/cli/issues/112)) ([877c6f5](https://github.com/archgate/cli/commit/877c6f51b0a992b1cd436f3f1da387f5885e62f9))

## [0.17.0](https://github.com/archgate/cli/compare/v0.16.0...v0.17.0) (2026-03-21)

### Features

* auto-compact JSON output in agent contexts ([#108](https://github.com/archgate/cli/issues/108)) ([314e909](https://github.com/archgate/cli/commit/314e909c72c38c17797f9231b7d739ca8be6519e))

### Bug Fixes

* correct login refresh hint from option to subcommand ([03ffeff](https://github.com/archgate/cli/commit/03ffeff5c82abd3803b69746055360bfd736cb5c))
* resolve consistency issues across CLI codebase ([#101](https://github.com/archgate/cli/issues/101)) ([4e182da](https://github.com/archgate/cli/commit/4e182da79f7943fa6d97af8251707d052077c939))
* security hardening across CLI ([#104](https://github.com/archgate/cli/issues/104)) ([ba2ba49](https://github.com/archgate/cli/commit/ba2ba49bf90b5b7abddd71d298190a621762034c))

## [0.16.0](https://github.com/archgate/cli/compare/v0.15.0...v0.16.0) (2026-03-20)

### Features

* on-demand binary download fallback for npm distribution ([#92](https://github.com/archgate/cli/issues/92)) ([c5512db](https://github.com/archgate/cli/commit/c5512db65d6a7505ed8d7dc1c6cbaa564a92fc31))
* support all installation methods in upgrade command ([#97](https://github.com/archgate/cli/issues/97)) ([8312986](https://github.com/archgate/cli/commit/831298637da042bee53b90769d994cc6018a508a))

### Bug Fixes

* treat rule import failures as errors ([#95](https://github.com/archgate/cli/issues/95)) ([abac53e](https://github.com/archgate/cli/commit/abac53e5739b833fa22247576d9963a3b85a9cfc))

## [0.15.0](https://github.com/archgate/cli/compare/v0.14.0...v0.15.0) (2026-03-19)

### Features

* local rules shim, ARCH-010, and parallel file discovery ([#86](https://github.com/archgate/cli/issues/86)) ([3975be4](https://github.com/archgate/cli/commit/3975be4278db0bc3ac8e57154fda939d2c14fa2e))
* support Git Bash PATH setup in install scripts ([#89](https://github.com/archgate/cli/issues/89)) ([57a5cef](https://github.com/archgate/cli/commit/57a5cef71725b00de2d3a1f2588eaa1a2684a495))

### Bug Fixes

* correct Windows drive letter casing and platform error message ([#91](https://github.com/archgate/cli/issues/91)) ([521d8bf](https://github.com/archgate/cli/commit/521d8bf2dd3a6b2950982f4525fa3a1c4de0004e))

## [0.14.0](https://github.com/archgate/cli/compare/v0.13.2...v0.14.0) (2026-03-19)

### Features

* support binary self-replacement in upgrade command ([#81](https://github.com/archgate/cli/issues/81)) ([561c627](https://github.com/archgate/cli/commit/561c627cecabc99432f6ac66cb1932145c59dabd))

### Bug Fixes

* address AI code quality findings across install scripts and utilities ([#84](https://github.com/archgate/cli/issues/84)) ([4730beb](https://github.com/archgate/cli/commit/4730bebf18a264ee76536ea75b1d648cad0ef0a9))
* address valid AI code quality findings ([#85](https://github.com/archgate/cli/issues/85)) ([b4630d0](https://github.com/archgate/cli/commit/b4630d0d8b1433291d3ea1db41d903f172957d8f))
* resolve documentation inconsistencies and minor code issues ([#82](https://github.com/archgate/cli/issues/82)) ([ec50cca](https://github.com/archgate/cli/commit/ec50ccaff2ff413a4f1a6a446eeea5cbbc6a6da0))

## [0.13.2](https://github.com/archgate/cli/compare/v0.13.1...v0.13.2) (2026-03-18)

### Bug Fixes

* use PROCESSOR_ARCHITECTURE for Windows arch detection in installer ([#79](https://github.com/archgate/cli/issues/79)) ([63afc7e](https://github.com/archgate/cli/commit/63afc7e23d628035417f1b51b135e7d0bf717067))

## [0.13.1](https://github.com/archgate/cli/compare/v0.13.0...v0.13.1) (2026-03-18)

### Bug Fixes

* split upload release asset step for Windows compatibility ([#77](https://github.com/archgate/cli/issues/77)) ([54ba520](https://github.com/archgate/cli/commit/54ba520b668d3ea9dbb3a24f733ad6dc0c53f3a8))

## [0.13.0](https://github.com/archgate/cli/compare/v0.11.2...v0.13.0) (2026-03-18)

### Features

* add ARCH-009 adr, tls platform hints, release lockfile fix, flaky test fixes ([#76](https://github.com/archgate/cli/issues/76)) ([15fdef5](https://github.com/archgate/cli/commit/15fdef5560480a78d22520725af7a49176463aaa))
* standalone installer and GitHub Releases distribution ([#72](https://github.com/archgate/cli/issues/72)) ([09fc5dd](https://github.com/archgate/cli/commit/09fc5dd554e2c444c0c18877392999c041264be9))

### Bug Fixes

* update lockfile and detect TLS errors in login ([#74](https://github.com/archgate/cli/issues/74)) ([2c15d83](https://github.com/archgate/cli/commit/2c15d83404ece9d7678e6cb95e4d1c0f1a80e6fd))

## [0.12.0](https://github.com/archgate/cli/compare/v0.11.2...v0.12.0) (2026-03-18)

### Features

* standalone installer and GitHub Releases distribution ([#72](https://github.com/archgate/cli/issues/72)) ([09fc5dd](https://github.com/archgate/cli/commit/09fc5dd554e2c444c0c18877392999c041264be9))

## [0.11.2](https://github.com/archgate/cli/compare/v0.11.0...v0.11.2) (2026-03-17)

### Bug Fixes

* handle Windows backslash paths in encodeProjectPath ([#69](https://github.com/archgate/cli/issues/69)) ([ad63659](https://github.com/archgate/cli/commit/ad63659e2d717d13236d7983afce2fd5697687a0))
* pin platform package versions to exact release version ([#67](https://github.com/archgate/cli/issues/67)) ([939964a](https://github.com/archgate/cli/commit/939964aa2cd63cba06bd659ec79a0414a63fb324))

## [0.11.1](https://github.com/archgate/cli/compare/v0.11.0...v0.11.1) (2026-03-17)

### Bug Fixes

* pin platform package versions to exact release version ([#67](https://github.com/archgate/cli/issues/67)) ([939964a](https://github.com/archgate/cli/commit/939964aa2cd63cba06bd659ec79a0414a63fb324))

## [0.11.0](https://github.com/archgate/cli/compare/v0.10.0...v0.11.0) (2026-03-16)

### Features

* add `archgate plugin` command group ([#61](https://github.com/archgate/cli/issues/61)) ([24950b4](https://github.com/archgate/cli/commit/24950b4f7874754ddd8d7f923add23c52090ae86))

### Bug Fixes

* **docs:** sync pt-br translations with English source ([#64](https://github.com/archgate/cli/issues/64)) ([e1dd6b7](https://github.com/archgate/cli/commit/e1dd6b792d0ece21a9f7ee3d76c0385717b2f5cb))

## [0.10.0](https://github.com/archgate/cli/compare/v0.9.3...v0.10.0) (2026-03-15)

### Features

* **docs:** maximize SEO discoverability ([#58](https://github.com/archgate/cli/issues/58)) ([4d8b04e](https://github.com/archgate/cli/commit/4d8b04e27202a9ccee7474458a672bfd1c623f79))

### Bug Fixes

* **ci:** prevent release workflow self-cancellation ([#60](https://github.com/archgate/cli/issues/60)) ([63dd9c2](https://github.com/archgate/cli/commit/63dd9c22789eef0cce230f597a1aaad235cf65cd))

## [0.9.3](https://github.com/archgate/cli/compare/v0.9.2...v0.9.3) (2026-03-14)

### Bug Fixes

* **ci:** prevent expression injection in PR title handling ([#55](https://github.com/archgate/cli/issues/55)) ([036615f](https://github.com/archgate/cli/commit/036615fd19cb32a0db46a87b06509cf77a7223a1))

## [0.9.2](https://github.com/archgate/cli/compare/v0.9.1...v0.9.2) (2026-03-13)

### Bug Fixes

* remove stale MCP server configs from editor settings ([#53](https://github.com/archgate/cli/issues/53)) ([5c9fdfd](https://github.com/archgate/cli/commit/5c9fdfd49b5c6cd4962de9c3d08a09bd9363288c)), closes [#50](https://github.com/archgate/cli/issues/50)

## [0.9.1](https://github.com/archgate/cli/compare/v0.9.0...v0.9.1) (2026-03-13)

### Bug Fixes

* pipeline credentials for release ([#49](https://github.com/archgate/cli/issues/49)) ([788961c](https://github.com/archgate/cli/commit/788961c6bc9c278e4528bd6f302c499e40f44abc))

## 0.9.0 (2026-03-12)

### Features

* add VS Code & Copilot CLI as editor targets ([#46](https://github.com/archgate/cli/issues/46)) ([86ce264](https://github.com/archgate/cli/commit/86ce2644f819ee51d2f55b32f5784d0168a99efb))
* add Windows (x64) build and CI smoke test ([#20](https://github.com/archgate/cli/issues/20)) ([e579520](https://github.com/archgate/cli/commit/e579520f94ec785f52390f268833be293f1866d3))
* distribute binaries via npm platform packages ([#7](https://github.com/archgate/cli/issues/7)) ([9fc775c](https://github.com/archgate/cli/commit/9fc775c30278c0e9959326c284a9a793f55a5254))
* **docs:** add Brazilian Portuguese i18n and GEN-002 ADR ([#30](https://github.com/archgate/cli/issues/30)) ([291f1d7](https://github.com/archgate/cli/commit/291f1d7e2d1d9e59795efe14d751d4d6aa12997b))
* **docs:** add Cloudflare Web Analytics ([#33](https://github.com/archgate/cli/issues/33)) ([fe615a0](https://github.com/archgate/cli/commit/fe615a09a6affe09bebd5cef56087fa2fd50c07a))
* **docs:** add Starlight documentation site ([#23](https://github.com/archgate/cli/issues/23)) ([0bf9653](https://github.com/archgate/cli/commit/0bf965397339c29dc83bf3c59f17b17e1ccbc4c1))
* **docs:** port terminal/editor chrome from marketing site ([#34](https://github.com/archgate/cli/issues/34)) ([2457f87](https://github.com/archgate/cli/commit/2457f87579c220779fb45dd08ef0ecc89e4cf387)), closes [#1a1a1](https://github.com/archgate/cli/issues/1a1a1) [#0f0f0](https://github.com/archgate/cli/issues/0f0f0) [#f8f9](https://github.com/archgate/cli/issues/f8f9) [#eef0f2](https://github.com/archgate/cli/issues/eef0f2)
* **init:** add Cursor editor integration with MCP and governance rules ([#15](https://github.com/archgate/cli/issues/15)) ([912405b](https://github.com/archgate/cli/commit/912405b4b6e8738a14d6893f22020b78ac56af25))
* **login:** add github auth and plugin install for init ([#21](https://github.com/archgate/cli/issues/21)) ([e2ec02c](https://github.com/archgate/cli/commit/e2ec02c61dcb115a7b99ff2320ab1dd9b6d43893))
* **mcp:** add cursor_session_context tool ([#17](https://github.com/archgate/cli/issues/17)) ([a82c5b6](https://github.com/archgate/cli/commit/a82c5b644ce107966ba03a4d64deee815481811b))

### Bug Fixes

* add .gitkeep to archgate-win32-x64 bin directory ([#36](https://github.com/archgate/cli/issues/36)) ([204a2e1](https://github.com/archgate/cli/commit/204a2e17fa4e85f0c05b394a263c581d37ffbc7b))
* **ci:** add auto-install to deploy-docs toolchain setup ([#26](https://github.com/archgate/cli/issues/26)) ([cc5805b](https://github.com/archgate/cli/commit/cc5805b26d9300f7e94e1e521a783ae9b133ed19))
* **ci:** add explicit permissions to workflows ([#38](https://github.com/archgate/cli/issues/38)) ([0289273](https://github.com/archgate/cli/commit/02892733fe6c54211c3cb1224cacd79cf187a4bb)), closes [#1](https://github.com/archgate/cli/issues/1) [#2](https://github.com/archgate/cli/issues/2) [#3](https://github.com/archgate/cli/issues/3)
* **ci:** upgrade npm to v11 for OIDC trusted publishing ([#41](https://github.com/archgate/cli/issues/41)) ([13341f3](https://github.com/archgate/cli/commit/13341f3d8168f999ce073510122f12364eeaf294))
* **ci:** use npm trusted publishing (OIDC) instead of secret tokens ([#40](https://github.com/archgate/cli/issues/40)) ([49d94ad](https://github.com/archgate/cli/commit/49d94ad38e1e069a55dbb9aaa797be74ade74b2b))
* **ci:** use workflow-scoped concurrency groups for PR pipelines ([#37](https://github.com/archgate/cli/issues/37)) ([552da08](https://github.com/archgate/cli/commit/552da08ff8f08a376b3cf71ff17f4f418b6d17b8))
* drop --provenance (private repo), use npm-token input for release ([fa7f042](https://github.com/archgate/cli/commit/fa7f04229a98f3b2bc9b674359a03efae8c0c93d))
* improve packaging ([#4](https://github.com/archgate/cli/issues/4)) ([1d8245a](https://github.com/archgate/cli/commit/1d8245accfde307f4189dfc57b9865bbb3c753dd))
* **mcp:** start server without a project and guide onboarding ([3df4ee6](https://github.com/archgate/cli/commit/3df4ee6bd50b65be867bff1acd51126b4a7de638))
* move bundled deps to devDependencies to avoid unnecessary installs ([#19](https://github.com/archgate/cli/issues/19)) ([2a6d62f](https://github.com/archgate/cli/commit/2a6d62f9e05aed797177f6419b3ab11ba98cb220))
* replace Bun.$ shell calls with Bun.spawn for Windows compatibility ([#43](https://github.com/archgate/cli/issues/43)) ([ca33377](https://github.com/archgate/cli/commit/ca33377a11f935dad08aa774253cd89fb2e24134))
* **upgrade:** switch from GitHub API to npm registry for version checks and install ([96ac92a](https://github.com/archgate/cli/commit/96ac92a90edd138bb5af62d1c0deaece5c768eec))
* use ./ prefix for npm publish to avoid GitHub shorthand resolution ([79dce8d](https://github.com/archgate/cli/commit/79dce8d3784e89bed993ea4ea9244c18fd5c2552))
* use NPM_TOKEN for registry auth alongside --provenance ([394d2c5](https://github.com/archgate/cli/commit/394d2c5da66c78f3c3c7329ab659abb412baa304))
* use NPM_TOKEN secret instead of OIDC for npm publish ([4704f33](https://github.com/archgate/cli/commit/4704f3305b2ab726096ba6eb1945b7ef272ea6c1))
* use OIDC provenance for platform packages, NPM_TOKEN for main package ([b8ce61d](https://github.com/archgate/cli/commit/b8ce61d1f3c159486a00534c50fb7aa967b182d8))

## 0.8.2 (2026-03-04)

### Features

* add Windows (x64) build and CI smoke test ([#20](https://github.com/archgate/cli/issues/20)) ([e579520](https://github.com/archgate/cli/commit/e579520f94ec785f52390f268833be293f1866d3))
* distribute binaries via npm platform packages ([#7](https://github.com/archgate/cli/issues/7)) ([9fc775c](https://github.com/archgate/cli/commit/9fc775c30278c0e9959326c284a9a793f55a5254))
* **docs:** add Brazilian Portuguese i18n and GEN-002 ADR ([#30](https://github.com/archgate/cli/issues/30)) ([291f1d7](https://github.com/archgate/cli/commit/291f1d7e2d1d9e59795efe14d751d4d6aa12997b))
* **docs:** add Cloudflare Web Analytics ([#33](https://github.com/archgate/cli/issues/33)) ([fe615a0](https://github.com/archgate/cli/commit/fe615a09a6affe09bebd5cef56087fa2fd50c07a))
* **docs:** add Starlight documentation site ([#23](https://github.com/archgate/cli/issues/23)) ([0bf9653](https://github.com/archgate/cli/commit/0bf965397339c29dc83bf3c59f17b17e1ccbc4c1))
* **docs:** port terminal/editor chrome from marketing site ([#34](https://github.com/archgate/cli/issues/34)) ([2457f87](https://github.com/archgate/cli/commit/2457f87579c220779fb45dd08ef0ecc89e4cf387)), closes [#1a1a1](https://github.com/archgate/cli/issues/1a1a1) [#0f0f0](https://github.com/archgate/cli/issues/0f0f0) [#f8f9](https://github.com/archgate/cli/issues/f8f9) [#eef0f2](https://github.com/archgate/cli/issues/eef0f2)
* **init:** add Cursor editor integration with MCP and governance rules ([#15](https://github.com/archgate/cli/issues/15)) ([912405b](https://github.com/archgate/cli/commit/912405b4b6e8738a14d6893f22020b78ac56af25))
* **login:** add github auth and plugin install for init ([#21](https://github.com/archgate/cli/issues/21)) ([e2ec02c](https://github.com/archgate/cli/commit/e2ec02c61dcb115a7b99ff2320ab1dd9b6d43893))
* **mcp:** add cursor_session_context tool ([#17](https://github.com/archgate/cli/issues/17)) ([a82c5b6](https://github.com/archgate/cli/commit/a82c5b644ce107966ba03a4d64deee815481811b))

### Bug Fixes

* add .gitkeep to archgate-win32-x64 bin directory ([#36](https://github.com/archgate/cli/issues/36)) ([204a2e1](https://github.com/archgate/cli/commit/204a2e17fa4e85f0c05b394a263c581d37ffbc7b))
* **ci:** add auto-install to deploy-docs toolchain setup ([#26](https://github.com/archgate/cli/issues/26)) ([cc5805b](https://github.com/archgate/cli/commit/cc5805b26d9300f7e94e1e521a783ae9b133ed19))
* **ci:** add explicit permissions to workflows ([#38](https://github.com/archgate/cli/issues/38)) ([0289273](https://github.com/archgate/cli/commit/02892733fe6c54211c3cb1224cacd79cf187a4bb)), closes [#1](https://github.com/archgate/cli/issues/1) [#2](https://github.com/archgate/cli/issues/2) [#3](https://github.com/archgate/cli/issues/3)
* **ci:** upgrade npm to v11 for OIDC trusted publishing ([#41](https://github.com/archgate/cli/issues/41)) ([13341f3](https://github.com/archgate/cli/commit/13341f3d8168f999ce073510122f12364eeaf294))
* **ci:** use npm trusted publishing (OIDC) instead of secret tokens ([#40](https://github.com/archgate/cli/issues/40)) ([49d94ad](https://github.com/archgate/cli/commit/49d94ad38e1e069a55dbb9aaa797be74ade74b2b))
* **ci:** use workflow-scoped concurrency groups for PR pipelines ([#37](https://github.com/archgate/cli/issues/37)) ([552da08](https://github.com/archgate/cli/commit/552da08ff8f08a376b3cf71ff17f4f418b6d17b8))
* drop --provenance (private repo), use npm-token input for release ([fa7f042](https://github.com/archgate/cli/commit/fa7f04229a98f3b2bc9b674359a03efae8c0c93d))
* improve packaging ([#4](https://github.com/archgate/cli/issues/4)) ([1d8245a](https://github.com/archgate/cli/commit/1d8245accfde307f4189dfc57b9865bbb3c753dd))
* **mcp:** start server without a project and guide onboarding ([3df4ee6](https://github.com/archgate/cli/commit/3df4ee6bd50b65be867bff1acd51126b4a7de638))
* move bundled deps to devDependencies to avoid unnecessary installs ([#19](https://github.com/archgate/cli/issues/19)) ([2a6d62f](https://github.com/archgate/cli/commit/2a6d62f9e05aed797177f6419b3ab11ba98cb220))
* replace Bun.$ shell calls with Bun.spawn for Windows compatibility ([#43](https://github.com/archgate/cli/issues/43)) ([ca33377](https://github.com/archgate/cli/commit/ca33377a11f935dad08aa774253cd89fb2e24134))
* **upgrade:** switch from GitHub API to npm registry for version checks and install ([96ac92a](https://github.com/archgate/cli/commit/96ac92a90edd138bb5af62d1c0deaece5c768eec))
* use ./ prefix for npm publish to avoid GitHub shorthand resolution ([79dce8d](https://github.com/archgate/cli/commit/79dce8d3784e89bed993ea4ea9244c18fd5c2552))
* use NPM_TOKEN for registry auth alongside --provenance ([394d2c5](https://github.com/archgate/cli/commit/394d2c5da66c78f3c3c7329ab659abb412baa304))
* use NPM_TOKEN secret instead of OIDC for npm publish ([4704f33](https://github.com/archgate/cli/commit/4704f3305b2ab726096ba6eb1945b7ef272ea6c1))
* use OIDC provenance for platform packages, NPM_TOKEN for main package ([b8ce61d](https://github.com/archgate/cli/commit/b8ce61d1f3c159486a00534c50fb7aa967b182d8))

## [0.8.2](https://github.com/archgate/cli/compare/v0.8.1...v0.8.2) (2026-03-03)

### Bug Fixes

* **ci:** upgrade npm to v11 for OIDC trusted publishing ([#41](https://github.com/archgate/cli/issues/41)) ([3a3e490](https://github.com/archgate/cli/commit/3a3e49049af949e260de32aaf56cf3699473b88a))

## [0.8.1](https://github.com/archgate/cli/compare/v0.8.0...v0.8.1) (2026-03-03)

### Bug Fixes

* **ci:** add explicit permissions to workflows ([#38](https://github.com/archgate/cli/issues/38)) ([eddf428](https://github.com/archgate/cli/commit/eddf428ecd02516518482b2cb332d9b5a6c52675)), closes [#1](https://github.com/archgate/cli/issues/1) [#2](https://github.com/archgate/cli/issues/2) [#3](https://github.com/archgate/cli/issues/3)
* **ci:** use npm trusted publishing (OIDC) instead of secret tokens ([#40](https://github.com/archgate/cli/issues/40)) ([786711f](https://github.com/archgate/cli/commit/786711fa8d0339a06d1077005991c3c213bbe657))

## [0.8.0](https://github.com/archgate/cli/compare/v0.7.0...v0.8.0) (2026-03-03)

### Features

* **docs:** port terminal/editor chrome from marketing site ([#34](https://github.com/archgate/cli/issues/34)) ([9d11476](https://github.com/archgate/cli/commit/9d11476db1a773b2169b0fcf89210c16deddded0)), closes [#1a1a1](https://github.com/archgate/cli/issues/1a1a1) [#0f0f0](https://github.com/archgate/cli/issues/0f0f0) [#f8f9](https://github.com/archgate/cli/issues/f8f9) [#eef0f2](https://github.com/archgate/cli/issues/eef0f2)

### Bug Fixes

* add .gitkeep to archgate-win32-x64 bin directory ([#36](https://github.com/archgate/cli/issues/36)) ([3b0c3c3](https://github.com/archgate/cli/commit/3b0c3c332efa87a975387e1e803dff0f0834c6e8))
* **ci:** use workflow-scoped concurrency groups for PR pipelines ([#37](https://github.com/archgate/cli/issues/37)) ([0b1030c](https://github.com/archgate/cli/commit/0b1030cfae6c1f9010aedeb62cc36ba60f4e7d51))

## [0.7.0](https://github.com/archgate/cli/compare/v0.6.0...v0.7.0) (2026-03-01)

### Features

* **docs:** add Brazilian Portuguese i18n and GEN-002 ADR ([#30](https://github.com/archgate/cli/issues/30)) ([e053488](https://github.com/archgate/cli/commit/e053488e00ba21299ef0e23b19962bcfa6ddc928))
* **docs:** add Cloudflare Web Analytics ([#33](https://github.com/archgate/cli/issues/33)) ([529e928](https://github.com/archgate/cli/commit/529e92831004f4d8e5ee4a015964ef405553e91c))

## [0.6.0](https://github.com/archgate/cli/compare/v0.5.0...v0.6.0) (2026-02-28)

### Features

* **docs:** add Starlight documentation site ([#23](https://github.com/archgate/cli/issues/23)) ([ea949f3](https://github.com/archgate/cli/commit/ea949f3cc86bf00bca030f3967c091af7fa3de66))

### Bug Fixes

* **ci:** add auto-install to deploy-docs toolchain setup ([#26](https://github.com/archgate/cli/issues/26)) ([931d89d](https://github.com/archgate/cli/commit/931d89d9dad4215cd9c7b2d393efb1a370879744))

## [0.5.0](https://github.com/archgate/cli/compare/v0.4.0...v0.5.0) (2026-02-28)

### Features

* add Windows (x64) build and CI smoke test ([#20](https://github.com/archgate/cli/issues/20)) ([c59eec4](https://github.com/archgate/cli/commit/c59eec49d10a3f10fa5bd76a122e09ac6e31da38))
* **login:** add github auth and plugin install for init ([#21](https://github.com/archgate/cli/issues/21)) ([ed03063](https://github.com/archgate/cli/commit/ed030636093d142504005c152907c6c22fa8ba9a))

## [0.4.0](https://github.com/archgate/cli/compare/v0.3.0...v0.4.0) (2026-02-26)

### Features

* **mcp:** add cursor_session_context tool ([#17](https://github.com/archgate/cli/issues/17)) ([8cf9f38](https://github.com/archgate/cli/commit/8cf9f383a0a7129d8e4383f1b51b03aeed1c745e))

### Bug Fixes

* move bundled deps to devDependencies to avoid unnecessary installs ([#19](https://github.com/archgate/cli/issues/19)) ([d61d7e0](https://github.com/archgate/cli/commit/d61d7e062ae8ba6ef3fd441784fd6a2a6e4c4243))

## [0.3.0](https://github.com/archgate/cli/compare/v0.2.5...v0.3.0) (2026-02-24)

### Features

* **init:** add Cursor editor integration with MCP and governance rules ([#15](https://github.com/archgate/cli/issues/15)) ([5932530](https://github.com/archgate/cli/commit/593253035da9d764fbc0e7c373fa16b0883284e5))

## [0.2.5](https://github.com/archgate/cli/compare/v0.2.4...v0.2.5) (2026-02-23)

### Bug Fixes

* **upgrade:** switch from GitHub API to npm registry for version checks and install ([254a28b](https://github.com/archgate/cli/commit/254a28b25dd07f44dc72fc93eb5a5bb1009b13e2))

## [0.2.4](https://github.com/archgate/cli/compare/v0.2.3...v0.2.4) (2026-02-23)

### Bug Fixes

* **mcp:** start server without a project and guide onboarding ([5f02fa3](https://github.com/archgate/cli/commit/5f02fa39795fcd72102a6bd68fdee47d0d948560))

## [0.2.3](https://github.com/archgate/cli/compare/v0.2.2...v0.2.3) (2026-02-23)

### Bug Fixes

* drop --provenance (private repo), use npm-token input for release ([503571b](https://github.com/archgate/cli/commit/503571bb73a8e02e85c865df5016e8d38c7e2157))

## [0.2.2](https://github.com/archgate/cli/compare/v0.2.1...v0.2.2) (2026-02-23)

### Bug Fixes

* use NPM_TOKEN for registry auth alongside --provenance ([8fcd418](https://github.com/archgate/cli/commit/8fcd418a049869995b48265cd307833d1b1c519f))

## [0.2.1](https://github.com/archgate/cli/compare/v0.2.0...v0.2.1) (2026-02-23)

### Bug Fixes

* use NPM_TOKEN secret instead of OIDC for npm publish ([347910a](https://github.com/archgate/cli/commit/347910af7f0f43ad9f8283335704ddd6cce58f98))
* use OIDC provenance for platform packages, NPM_TOKEN for main package ([34303cb](https://github.com/archgate/cli/commit/34303cb01c38b26c20920d5b9db81a3dceec34ef))

## [0.2.0](https://github.com/archgate/cli/compare/v0.1.1...v0.2.0) (2026-02-23)

### Features

* distribute binaries via npm platform packages ([#7](https://github.com/archgate/cli/issues/7)) ([e3102f6](https://github.com/archgate/cli/commit/e3102f627bf4da329d6233ef14921dac0b265735))

### Bug Fixes

* use ./ prefix for npm publish to avoid GitHub shorthand resolution ([5f87fa9](https://github.com/archgate/cli/commit/5f87fa9a9624629d6101a30e80790198022bcba5))

## [0.1.1](https://github.com/archgate/cli/compare/v0.1.0...v0.1.1) (2026-02-23)

### Bug Fixes

* improve packaging ([#4](https://github.com/archgate/cli/issues/4)) ([ea910f1](https://github.com/archgate/cli/commit/ea910f178f5f94d9a62b82a0bb82122b7feee991))

## 0.1.0 (2026-02-23)
