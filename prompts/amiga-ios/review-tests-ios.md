---
mode: 'prompt'
description: "Use when you need to review Swift/XCTest tests for quality, completeness, and compliance with ios-testing Review mode."
---

# Review Existing XCTests

> **Skill**: Use `#skill:ios-testing` in **Review** mode as the canonical review workflow.
> **Shared contract**: `skills/mobile-shared/references/mobile-testing-review-contract.md`

Review the provided XCTest files for quality, completeness, and adherence to project standards.

## Execution

1. Resolve the XCTest file(s) to review and the source file(s) under test.
2. Read both sides and evaluate them with the **8-category review** from `ios-testing` Review mode plus the shared mobile testing review contract.
3. If the environment allows it, run targeted tests and coverage commands to add evidence.
4. Score the review `/80` and classify issues by severity.
5. Report missing scenarios and concrete fixes.

## Optional evidence commands

```bash
# Run a specific XCTest target or class when the scheme is known
xcodebuild test -scheme [scheme] -only-testing:[target]/[TestClass]

# Inspect coverage when an xcresult bundle is available
xcrun xccov view --report DerivedData/.../Build/Logs/Test/*.xcresult
```

## Source Code Protection

- This prompt is **read-only** for both source and test files. Suggest fixes but do not apply edits.
- Only run test/coverage commands (`xcodebuild test`, `xcrun xccov`). Never run commands that modify source.

## Review Focus

- Structure and organization
- Scenario coverage and edge cases
- Isolation and cleanup
- Assertion quality
- Mocking strategy
- Async correctness
- Swift-specific testing practices
- Readability and maintainability

Use the canonical rubric from `ios-testing` plus the shared mobile testing review contract instead of redefining a second checklist here.

## Output

Provide:
1. **Score**: X/80
2. **Verdict**: Excellent / Good / Needs Work / Critical
3. **Issues Found**: grouped by severity
4. **Missing Tests**: scenarios not covered
5. **Suggested Fixes**: concrete code-level improvements
6. **Evidence Run**: commands executed and outcome, or `static review only`