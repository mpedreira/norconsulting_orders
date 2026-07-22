---
mode: 'prompt'
description: "Use when you need to configure JaCoCo and SonarCloud coverage exclusions for an Android project, including multi-module setups and validation of non-testable code exclusions."
---

# Configure Coverage Exclusions

> **Canonical skill**: `#skill:android-coverage-exclusions`
> **Shared contract**: `skills/mobile-shared/references/mobile-coverage-exclusions-contract.md`
> **Reference authority**:
> - `skills/android-coverage-exclusions/references/configuration-workflow.md`
> - `skills/android-coverage-exclusions/references/exclusion-categories.md`
> - `skills/android-coverage-exclusions/references/sonar-config.md`

Analyze the project structure and configure comprehensive coverage exclusions for both local JaCoCo reports and SonarCloud analysis.

## Preflight

Before modifying files, validate all of the following:

1. The Android coverage-exclusions references listed above are available.
2. A Gradle root exists.
3. `sonar-project.properties` exists or can be created safely.
4. You can identify which modules actually need JaCoCo exclusions.

If any preflight item fails, stop before editing files and report the blocker.

## Workflow

1. Follow `skills/mobile-shared/references/mobile-coverage-exclusions-contract.md` and the Android exclusion references as the operational authority.
2. Detect whether the project is single-module or multi-module.
3. Scan the codebase for exclusion candidates using the canonical Android categories.
4. Create or update `coverage-exclusions.gradle.kts` only for modules where coverage is generated.
5. Update `sonar-project.properties`, keeping effective exclusions aligned with JaCoCo.
6. Validate syntax, consistency, and coverage-task feasibility.
7. Recalculate and report the realistic coverage target after exclusions.

## Mandatory Outcomes

1. Every exclusion added is evidence-based and justified.
2. JaCoCo and SonarCloud exclusions remain logically synchronized.
3. No unit-testable business logic is excluded just to improve the metric.
4. The summary states configured modules, files modified, applied categories, and any validation blocker.

## Output Contract

Return:

1. Configured module list
2. Files modified
3. Exclusion categories applied
4. Validation performed or blockers found
5. Updated realistic coverage target