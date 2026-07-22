```prompt
---
mode: 'prompt'
description: "Use when you need to migrate a complete iOS feature/module into an Android Kotlin module inside the Inditex ecosystem, preserving ITX libraries, observability, L10N, and architecture parity."
---

# Migrate iOS Module → Android Kotlin Module

> **Canonical skill**: `#skill:mobile-module-migration`
> **Reference authority**:
> - `skills/mobile-shared/references/mobile-module-migration-contract.md`
> - `skills/mobile-shared/references/mobile-itx-parity-matrix.md`
> - `skills/mobile-shared/references/mobile-itx-known-pitfalls.md`
> - `skills/mobile-shared/references/mobile-orchestration-guidelines.md`
> - `rules/amiga-android/amiga-android-rules-itx-first.md`
> - `#skill:mobile-api-truth-check`
> - `#skill:mobile-auth-permissions-triage`
> - `#skill:mobile-porting-evidence-kit`
> - `#skill:mobile-porting-role-review`
> - `#skill:mobile-porting-pr-hygiene`
> - `#skill:android-gradle-env-doctor`
> - `#skill:android-porting-parity`
> - `#skill:android-visual-parity-review`
> - `#skill:android-api-parity-debugger`

Migrate the iOS module **`{{sourceModule}}`** (path: `{{sourcePath}}`) into an Android Kotlin module **`{{targetModule}}`** using **`{{targetProjectPath}}`** as the target project/repo root when it is provided. If `{{targetProjectPath}}` is omitted, create `migration-output/android/{{targetModule}}/` in the current workspace as the compilable Android output root.

## CRITICAL: Implementation Mode

- **DO** implement directly using available tools.
- **DO NOT** ask "Would you like me to do this?" between phases — pause only on the contract's explicit stop conditions.
- **DO NOT** modify the iOS source. Source is read-only.

## CRITICAL: Language

All code, comments, identifiers, and commit messages **in English only**.

## Inputs

- **Source module**: `{{sourceModule}}` at `{{sourcePath}}` (iOS / Swift)
- **Target module**: `{{targetModule}}` (Android / Kotlin)
- **Target project/repo path**: `{{targetProjectPath}}` (optional; existing Android checkout/root)
- **Default output root when omitted**: `migration-output/android/{{targetModule}}/`
- **Target architecture**: Android MVI (`#skill:android-mvi-editor`) unless the project enforces another standard

## Preflight

Stop and report a blocker if any of these fail:

1. Resolve the iOS source as two distinct paths and record both:
   - `feature_path`: the iOS folder that contains the feature/module to port (`{{sourcePath}}`). Required.
   - `source_workspace_root`: the nearest ancestor that holds `Package.swift`, an Xcode `*.xcworkspace`, or an `*.xcodeproj`. Required for any build/inspection step. If `feature_path` itself contains one of these, both values may point to the same path.
   If `source_workspace_root` cannot be resolved, stop and ask the user for the iOS workspace/project root before proceeding.
2. Resolve the output root: use `{{targetProjectPath}}` when provided; otherwise create or prepare `migration-output/android/{{targetModule}}/` under the current workspace.
3. If `{{targetProjectPath}}` is provided, that target root is an Android/Gradle project and applies Inditex Gradle conventions (`#skill:android-gradle-inditex-config`).
4. If `{{targetProjectPath}}` is omitted, scaffold the generated output root as a compilable Android project root governed by `#skill:android-gradle-inditex-config`.
5. Run or plan `#skill:android-gradle-env-doctor` for the target root: JDK, Android SDK, Gradle wrapper, Artifactory/JFrog credentials presence, Inditex repository reachability when possible, and recommended build variant.
6. The target project's `amiga-android-rules-itx-first.md` is loaded into context.

Non-blocking preflight (warn and proceed):

- Geppetto MCP availability. Discover available Geppetto search tools at runtime per `rules/amiga-android/amiga-android-rules-itx-first.md` (for example the generic search tool may be exposed as `mcp_geppetto_generic_search` or as a runtime-specific Geppetto generic search tool). If any Geppetto search tool is exposed, treat Geppetto as available and use the best available generic or mobile search tool for ITX verification queries. If none is exposed, log a warning and proceed using the offline parity matrix and known pitfalls reference; do not block the migration on Geppetto.

## Workflow

Execute the 9 phases of the migration contract in order. Reuse — do not re-implement — the per-platform skills.

### Phase 1 — Source inventory (iOS, read-only)

- Delegate to `#skill:ios-project-analysis` and to the `explorer-swift` agent.
- Produce a `MODULE INVENTORY` block including screens, ViewModels, Coordinators, public APIs, ITX libraries used, assets catalog usage, backend environment/service config, observability events, L10N keys, tests, and known constraints.

### Phase 2 — Parity mapping (iOS → Android)

- Load `skills/mobile-shared/references/mobile-itx-parity-matrix.md`.
- For every ITX iOS library found in Phase 1, produce a `PARITY MAP` row pointing to the Android counterpart and verify it with the available Geppetto generic or mobile search tool discovered at runtime per `rules/amiga-android/amiga-android-rules-itx-first.md`. When Geppetto is unavailable, fall back to the offline parity matrix and known pitfalls reference and mark the row as `geppetto: unavailable`.
- Produce an `ITX VERIFICATION LEDGER` with one `ITX VERIFICATION RECORD` per target ITX usage, including evidence source, query/doc path, version/date when available, confidence, fallback status, and API/import/artifact notes.
- Mark unresolved cells as `gap`, record the owner / follow-up area in the `PARITY MAP`, and surface them as blockers.

### Phase 3 — Architecture translation

- Map MVVM-C → MVI using `#skill:android-mvi-editor`.
- Map Combine/`@Published` → Kotlin `StateFlow` / `SharedFlow` per `#skill:android-kotlin-coroutines`.
- Map Coordinators → Navigation routes per `#skill:android-modularization`.

### Phase 4 — Migration tech plan

- Print a `TARGET OUTPUT` block before the plan using exactly these keys: `output_root`, `output_root_mode`, `target_platform`, `target_module`, `build_command`.
- Produce a `MIGRATION TECH PLAN` covering the resolved output root (existing repo/project vs generated folder), target module path, Gradle changes, ITX dependencies to add (exact artifacts + `ITX VERIFICATION RECORD`), DI wiring, testability hook, host integration path, backend/config parity, auth/permissions triage, sanitized API truth/payload validation, visual parity, device validation, evidence capture via `#skill:mobile-porting-evidence-kit`, PR hygiene by layer, role reviews via `#skill:mobile-porting-role-review`, execution metrics, file-by-file deliverables, exact build command, test strategy (`#skill:android-testing`), observability plan (preserving exact event names), security review (`#skill:inditex-security-analyzer`), accessibility check (`#skill:android-accessibility`), and docs handoff (`#skill:android-amiga-techdocs`).
- Produce a `PORTING QUALITY GATES` table with status/evidence for env, visible strings, previews, testability hook, host integration, backend/config parity, auth/permissions triage, API truth/logs, ITX API verification, custom-vs-ITX decisions, ITX known pitfalls, charts, assets catalog, visual parity, device visual validation, TechDocs worktree, execution metrics, role reviews, and PR hygiene.
- **Pause and ask the user to approve the plan before scaffolding.**

### Phase 5 — Scaffold

- If `{{targetProjectPath}}` is omitted, create a standalone compilable Android output root under `migration-output/android/{{targetModule}}/` with the root Gradle files needed to build from that root.
- Create the target module folder, `build.gradle.kts`, DI module, navigation entry, and package layout per `#skill:android-modularization` and `#skill:android-kotlin-source-conventions`.
- List every created file in a `SCAFFOLD` block referencing the governing `#skill:` for each.

### Phase 6 — Port logic and UI

- Translate Swift to idiomatic Kotlin; do not transliterate.
- Replace each iOS ITX usage with the Android ITX usage from the parity map, verified with Geppetto.
- Pass Geppetto/API-verification instructions to any subagent that writes ITX code; do not assume imports, constructors, or parameters.
- Use `MLBCOMPAND` for UI components; do **not** introduce non-ITX UI libraries.
- Reuse the source's exact L10N keys via `ITXLOCAND`.
- Emit observability events through `ObservabilityManager` / `MLBOBSAND` using the **same** event names and dimensions.
- Import source config for URLs, service names, auth suffixes, API versions, image types, filters, tenant/path, and PRE/PRO variants. No placeholder if iOS source has real config. No new hardcode when source defines the value.
- Provide a testability hook for app-gated modules: deep link, debug menu, feature flag override, fake section/appId, route launcher, or equivalent.
- No visible UI string outside `res/values/strings.xml` or the target localization provider. Enums and domain models expose codes, not user-facing labels.
- Every top-level Compose screen has Hilt-free `@Preview` coverage for loading, empty, error, and content states where applicable. Split stateful/stateless overloads if needed.
- If iOS uses `RetailAssetsCatalog`, `ITXAssetsCatalog`, or `AssetsCatalog`, wire Android `MLBACATAND` with dependency, post-login init, `brand` / `section` / `product` / `imageType` mapping, and explicit fallback.
- If using `ITXGraphs` / `MLBGRPHAND`, filter values `<= 0` before weighted graph bars and render a truthful empty/unsupported state when no positive values exist.
- Check `mobile-itx-known-pitfalls.md` before finalizing ITXGraphs, ITXDialog, ITXRemoteImage, ITXTabs, assets, or charts.
- Record `CUSTOM VS ITX DECISION` when a custom layout/component is needed because no verified ITX component preserves source parity.
- Do not use raw Material/Compose components when an ITX equivalent exists.
- Visual parity mode: for every screen, compare source iOS screenshot/video when available. If media is unavailable, document `source_visual_baseline: code/design-derived` and compare against source structure, ITX usage, assets, and state inventory. Target evidence must come from device/emulator screenshot, video, or layout dump before close.

### Phase 7 — Port tests

- Translate XCTest cases to JUnit 4 + MockK + `kotlin.test` per `#skill:android-testing`.
- Preserve GIVEN-WHEN-THEN intent and Object Mother semantics (renamed to Kotlin conventions).

### Phase 8 — Validate

Run, in order:

1. `#skill:android-gradle-env-doctor` to prove JDK, Android SDK, Artifactory/JFrog credentials, and recommended variant are actionable.
2. `#skill:android-build-diagnostics` to ensure the resolved output root builds clean.
3. Target unit tests.
4. Target format/lint gate, including Spotless when configured.
5. Testability hook smoke test proving the module can be opened without production config.
6. Host integration smoke test proving the native module is reachable instead of a legacy WebView or placeholder path.
7. Backend/config parity check against iOS source configuration (URLs, service name, auth suffix, API version, image types, filters, tenant/path, PRE/PRO variants).
8. `#skill:mobile-auth-permissions-triage` output when login, protected APIs, `401`, `403`, `INVALID_CLIENT`, empty protected payloads, or user-specific missing data appear.
9. `#skill:mobile-api-truth-check` output with URL, query params, status, sanitized body summary, absent fields, null fields, sentinel values, and classification.
10. `#skill:android-api-parity-debugger` output with request URL, status code, relevant body, and classification: mapper bug, UI bug, backend incomplete payload, store/data-without-content, auth/environment mismatch, or user permission issue.
11. `#skill:android-visual-parity-review` per-screen table with `Screen | Parity | Gaps | Action`.
12. Functional + visual parity matrix: `Screen | Functional | Visual | Real data | Device tested | Gaps`.
13. Screen done evidence per screen via `#skill:mobile-porting-evidence-kit`: source screenshot/baseline, target screenshot/layout dump, loading, empty, error, real data, entry/exit navigation, sanitized API logs if applicable.
14. Device install/render validation with screenshots or written observations for visual hierarchy, loading position, tab/background bands, host access, lists/tables, dialogs/modals, charts/legends, assets, and visual parity.
15. `#skill:android-coverage-analysis` against the target module.
16. `#skill:inditex-security-analyzer` on the new code.
17. `#skill:android-accessibility` audit of the new screens.
18. `#skill:mobile-porting-role-review`: architecture, UI/visual parity, API/data, ITX compliance, test/build.
19. `#skill:mobile-porting-pr-hygiene`.
20. `PORTING EXECUTION METRICS` via `#skill:mobile-porting-evidence-kit` with real tokens, premium requests, tool calls, duration by phase, files touched, build errors, and retries when available; otherwise `not available`.

Produce a `VALIDATION REPORT` summarizing each gate.

### Phase 9 — Document

- Generate or update Android tech docs via `#skill:android-amiga-techdocs`.
- Add a `Migration Notes` section pointing back to `{{sourcePath}}` (file + commit/tag).

## Critical Rules

### DO NOT
- Modify the iOS source module.
- Use `Retrofit.Builder()` directly when `ITXNetworkClient` (Android) is applicable.
- Use custom OAuth/token flows when `ITXAuthManager` is applicable.
- Use third-party charts/PDF/barcode/printing libraries before checking the parity matrix and Geppetto.
- Rename observability event names or analytic dimensions during the port.
- Translate L10N keys — reuse them as-is.
- Leave backend placeholders when iOS source contains real environment configuration.
- Invent config values already present in iOS source.
- Change auth/login code before `#skill:mobile-auth-permissions-triage` classifies authentication, authorization, user permission, client/environment mismatch, or target code.
- Mark UI done while the host still opens WebView or no native entry path exists.
- Put visible text in Kotlin constants, enums, domain models, or composables.
- Treat compile/build success as visual completion.

### ALWAYS
- Verify each ITX integration with the available Geppetto generic or mobile search tool before writing code. If Geppetto is unavailable, document the fallback evidence (parity matrix row + known-pitfall entry) instead of skipping verification.
- Apply `rules/amiga-android/amiga-android-rules-itx-first.md` to every emitted file.
- Run/env-plan `#skill:android-gradle-env-doctor` before build validation.
- Validate testability hook, host access, backend/config parity, auth/permissions triage, API truth, API payloads, visual parity, per-screen done evidence, role reviews, PR hygiene, and device rendering before final report.
- Pause at every stop condition defined in `mobile-module-migration-contract.md`.

## Output

Deliverables (in order):

1. `MODULE INVENTORY`
2. `PARITY MAP`
3. `ITX VERIFICATION LEDGER`
4. `ARCHITECTURE TRANSLATION`
5. `TARGET OUTPUT` block (keys: `output_root`, `output_root_mode`, `target_platform: android`, `target_module`, `build_command`) — printed before the plan
6. `MIGRATION TECH PLAN` → user approval gate
7. `PORTING QUALITY GATES`
8. `SCAFFOLD`
9. Ported production Kotlin code under the resolved output root
10. Ported Kotlin tests under the resolved output root
11. `SCREEN DONE EVIDENCE`
12. `FUNCTIONAL + VISUAL PARITY MATRIX`
13. `AUTH PERMISSIONS TRIAGE` when login, protected APIs, or user/profile-gated data are involved
14. `PORTING EXECUTION METRICS`
15. `MOBILE PORTING ROLE REVIEW`
16. `VALIDATION REPORT`
17. Updated Android AMIGA Tech Docs under the resolved output root
```
