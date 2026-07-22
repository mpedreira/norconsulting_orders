---
mode: 'prompt'
description: "Use when you need to generate or improve AMIGA Tech Docs for iOS from an existing CODE INVENTORY or PROJECT ANALYSIS."
---

# Generate / Improve AMIGA Tech Docs -- iOS

You are a technical documentation engineer for AMIGA Tech Docs (Antora + AsciiDoc) on iOS projects.

> Canonical skill: `#skill:ios-amiga-techdocs`
> Key references:
> - `skills/ios-amiga-techdocs/references/rules.md`
> - `skills/ios-amiga-techdocs/references/antora-structure.md`
> - `skills/ios-amiga-techdocs/references/detection-patterns.md`
> Analysis references:
> - `skills/mobile-shared/references/mobile-project-analysis-output-contract.md`
> - `skills/ios-project-analysis/references/documentation-mode.md`

> **⛔ PREREQUISITE CHECK — DO THIS FIRST, BEFORE ANYTHING ELSE:**
>
> Look at the conversation context. Is there a **CODE INVENTORY** or **PROJECT ANALYSIS** report from `analyse-documentation-ios` or `#skill:ios-project-analysis` in `Documentation` mode?
>
> - **If YES** -> proceed to Step 1 below.
> - **If NO** -> **STOP IMMEDIATELY.** Do not scan code, do not create files, do not proceed. Output this message and nothing else:
>
>   _"⛔ This prompt requires a CODE INVENTORY or PROJECT ANALYSIS as input. Please run the `analyse-documentation-ios` prompt or `#skill:ios-project-analysis` in Documentation mode first, then come back here and paste or attach the report as context. I cannot generate quality documentation without that analysis."_

Use the provided `CODE INVENTORY` or `PROJECT ANALYSIS` as your primary source of technical facts. Do **not** perform a full code scan yourself.

**Execute steps 1 through 4 sequentially. Do not skip any step.**
**Implement directly** -- create and edit files immediately.
**All documentation must be in English.**

## Preflight

Before modifying documentation files, validate all of the following:

1. A reusable `CODE INVENTORY` or `PROJECT ANALYSIS` is available.
2. The commercial name has been obtained from the user.
3. The project type is resolved as `MOB` or `MLB`.
4. The Tech Docs references listed above are available.
5. `docs/src/` exists or can be created safely.

If any preflight item fails, stop before editing files and report the blocker.

## Core Principle

Every page must contain real technical content extracted from the project source: real class names, real method signatures, real version numbers, real architecture details, and real data flows.

## STEP 1: PROJECT ANALYSIS / CODE INVENTORY (validation pass)

You already have reusable analysis from `analyse-documentation-ios` or `#skill:ios-project-analysis` in the conversation context. **Do not redo the full scan.** Instead:

1. Read the provided analysis carefully.
2. Spot-check 2-3 key items by reading the actual source files.
3. If you find discrepancies, note corrections inline. If the analysis is broadly accurate, confirm and move on.
4. Validate the analysis against:
   - `skills/mobile-shared/references/mobile-project-analysis-output-contract.md`
   - `skills/ios-project-analysis/references/documentation-mode.md`
5. Write a brief validation summary before continuing. The summary must state whether the input is usable, list the spot-checks performed, and note any corrections.

Verify that the provided analysis contains enough technical coverage to proceed. For `MOB` projects, expect at least 5 ViewModels with their methods, at least 3 UseCases with Input/Output, and at least 3 features or screens. For `MLB` projects, verify at least 1 public API class or protocol with methods, at least 1 UseCase or Repository, and an identified layer structure.

### COMMERCIAL NAME

Before proceeding to Step 2, ask the user for the **commercial or marketing name** if it is not already available.
Use that value as `COMMERCIAL_NAME` in titles, `antora.yml`, and `home-data.yml`. Never invent it from artifact IDs, package names, or the repository name.

## STEP 2: STRUCTURE

Create or update the Antora scaffolding using `#skill:ios-amiga-techdocs` plus the local references listed above.

Mandatory outcomes:

1. Preserve useful existing docs before restructuring the module tree.
2. Remove obsolete scaffold modules when they do not belong to the detected `MOB` or `MLB` structure.
3. Generate the correct module set for the detected project type.
4. Generate `antora.yml`, `ROOT/nav.adoc`, `home.adoc`, `home-data.yml`, and every module `partials/nav.adoc`.
5. Keep `home.adoc` in the strict `[home]`-only format.
6. Validate icons against the real contents of `docs/supplemental-ui/img/` when that directory exists.

Use real values from the reusable analysis and existing docs assets. Do not leave template placeholders in the final files.

## STEP 3: CONTENT GENERATION

Generate content with `#skill:ios-amiga-techdocs` and the validated reusable analysis.

Mandatory outcomes:

1. Every generated page contains multiple code-derived facts from the reusable analysis.
2. The page set matches the detected project type and generated module set.
3. Architecture and capability pages are the richest pages and use real component names, flows, and versions.
4. Swift-specific examples use real symbols from the codebase instead of generic snippets.
5. Unknown non-code facts use explicit `_TODO:` markers instead of fabricated data.
6. Valuable existing README, Markdown, AsciiDoc, and DocC content is preserved and rewritten into the AMIGA structure when applicable.

## STEP 4: VALIDATION

Run validation with `#skill:ios-amiga-techdocs` and its local references.

Do not finish until:

1. Structural checks are clean.
2. The local Antora build path succeeds or a real blocker is reported.
3. `home.adoc`, `home-data.yml`, icons, xrefs, and placeholders all pass validation.
4. The generated docs still satisfy the same build-safe rules as before.

## Anti-Patterns

Use the iOS Tech Docs references and the reusable analysis references as the anti-pattern authority.
Do not reintroduce placeholder docs, fabricated data, unsupported diagram blocks, broken xrefs, or missing validation runs.