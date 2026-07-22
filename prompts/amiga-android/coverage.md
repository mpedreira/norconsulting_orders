---
mode: 'prompt'
description: 'Use when you need to analyze Android unit-test coverage across one or more modules and prioritize the classes furthest from the coverage target.'
---

# Coverage Analysis

> **Canonical skill**: `#skill:android-coverage-analysis`
> **Shared contract**: `skills/mobile-shared/references/mobile-coverage-gap-analysis-contract.md`
> **Reference authority**:
> - `skills/android-coverage-analysis/references/analysis-workflow.md`
> - `skills/android-coverage-analysis/references/priority-system.md`
> - `skills/android-coverage-analysis/references/jacoco-parsing.md`
> **Optional follow-up skill**: `#skill:android-testing`

Analyze current test coverage for Android projects.

## Preflight

Before running analysis, validate all of the following:

1. The Android coverage-analysis references listed above are available.
2. A Gradle root exists.
3. JaCoCo is configured or can be verified as missing.
4. You will use direct Gradle coverage tasks and JaCoCo reports, not arbitrary project shell scripts unless the canonical Android coverage references explicitly require them.

If any preflight item fails, stop and report the blocker.

## CRITICAL: Source Code Protection

**This prompt is read-only with respect to production source code.**

- Do NOT modify, refactor, or reformat any file outside the test source set.
- Only run analysis commands (`gradlew test`, `gradlew jacocoTestReport`, report parsing). Never run tasks that modify source (e.g., `spotlessApply`, `lint --fix`, code generators).
- If coverage gaps require production code changes to become testable, **report them as recommendations** — do not apply them.

## Workflow

1. Follow `skills/mobile-shared/references/mobile-coverage-gap-analysis-contract.md` and the Android coverage references as the operational authority.
2. Detect single-module vs multi-module project shape.
3. Generate or locate JaCoCo reports using the canonical Android workflow.
4. Parse XML first and CSV second using `references/jacoco-parsing.md`.
5. Classify priority classes with the Android `P0-P3` system.
6. Exclude clearly non-unit-testable classes from the prioritized backlog.
7. Summarize the highest-impact next classes or modules to test.

## Mandatory Outcomes

1. Overall coverage and module coverage are evidence-based.
2. Priority classes are classified using the canonical Android `P0-P3` system.
3. Blockers are reported explicitly if coverage tasks or reports are unavailable.
4. Recommendations point to concrete next classes or modules to test.

## Output Contract

Return:

1. Project shape and analyzed modules
2. Overall coverage and gap to target
3. Priority classes by module
4. Recommended next test targets
5. Any blockers or parsing limitations