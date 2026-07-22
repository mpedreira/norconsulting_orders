```prompt
---
mode: 'prompt'
description: "Use when you need to review an Android unit-test class for quality, completeness, and compliance with android-testing Review mode."
---

# Review Tests: {{className}}

> **Skill**: Use `#skill:android-testing` in **Review** mode as the canonical review workflow.
> **Shared contract**: `skills/mobile-shared/references/mobile-testing-review-contract.md`
> `#skill:android-test-review-checklist` is kept only for backward compatibility and should not be the primary source of criteria.

Review the test class for quality, completeness, and adherence to project standards.

## Execution

1. Locate `*{{className}}Test.kt` and the source class under test.
2. Read both files and evaluate them with the **8-category review** from `android-testing` Review mode plus the shared mobile testing review contract.
3. If the environment allows it, run targeted tests and coverage to add evidence.
4. Score the test class `/80` and classify issues by severity.
5. Report missing scenarios and concrete fixes.

## Optional evidence commands

```bash
# Run tests for specific class
cd code && ./gradlew testDebugUnitTest --tests "*{{className}}Test*"

# Check coverage for the module
cd code && ./gradlew jacocoDebugUnitCoverageReport
```

## Source Code Protection

- This prompt is **read-only** for both source and test files. Suggest fixes but do not apply edits.
- Only run test/coverage commands (`gradlew testDebugUnitTest`, `jacocoDebugUnitCoverageReport`). Never run tasks that modify source.

## Review Focus

- Framework compliance
- Naming and readability
- Setup / teardown structure
- Scenario coverage
- MockK correctness
- Async correctness
- Fixture strategy
- Missing tests / weak assertions

Use the canonical rubric from `android-testing` plus the shared mobile testing review contract instead of redefining a second checklist here.

## Output

Provide:
1. **Score**: X/80
2. **Verdict**: Excellent / Good / Needs Work / Critical
3. **Issues Found**: grouped by severity
4. **Missing Tests**: scenarios not covered
5. **Suggested Fixes**: concrete code-level improvements
6. **Evidence Run**: commands executed and outcome, or `static review only`

```
