---
mode: 'prompt'
description: "Use when you need an end-to-end iOS unit-test generation workflow from coverage gap analysis through review and validation."
---

# Generate Unit Tests for iOS

> **Dependencies**:
> - `coverage-ios`
> - `test-class-ios`
> - `review-tests-ios`
> - `fix-build-ios` when generated tests fail to compile or run
> - Skills: `#skill:ios-testing`, `#skill:ios-coverage-analysis`, `#skill:ios-build-diagnostics`
> - Shared contracts: `skills/mobile-shared/references/mobile-coverage-gap-analysis-contract.md`, `skills/mobile-shared/references/mobile-testing-review-contract.md`

Run the workflow autonomously. This prompt is the orchestration contract only.
Coverage analysis, test generation, review, and build diagnosis live in the referenced prompts and skills.

## Preflight

Before starting, validate all of the following:

1. The dependent prompts and skills listed above are available.
2. The user has provided a target class or source file, or a recent coverage analysis can be produced or reused.
3. The Swift source and test targets can be resolved safely.

If no target class is provided and no reusable coverage analysis exists, start with `coverage-ios`.

## Workflow

1. Reuse a recent coverage analysis if it is still valid; otherwise run `coverage-ios`.
2. Choose the highest-value target from `P0` or `P1`, or honor a user-specified class when provided.
3. Use `test-class-ios` to generate or update the XCTest file.
4. Use `review-tests-ios` to assess quality, missing scenarios, and obvious weaknesses.
5. Run targeted tests or build verification when the environment supports it.
6. If generated tests fail to compile or run, invoke `fix-build-ios` and continue until the target is stable or a real blocker is found.
7. Re-run coverage when practical and report the improvement or the validation blocker.

## Required Behavior

- Implement directly instead of only suggesting steps.
- Keep generated code and comments in English.
- Do not fabricate coverage deltas, test counts, or execution results.
- Do not stop after generation if review or validation still shows actionable issues.
- Report blockers explicitly when the environment prevents execution.
- **NEVER modify, refactor, or reformat source files outside the test target.** Only create or edit files in test directories. If production code needs changes to become testable, report them as recommendations.

## Output Contract

Return:

1. Target class or file chosen
2. Files created or updated
3. Test execution status
4. Review verdict and highest-priority gaps
5. Coverage improvement or `not measured`
6. Next recommended target if more work remains