---
mode: 'prompt'
description: 'Use when you need to analyze iOS Swift unit-test coverage and prioritize the files furthest from the coverage target.'
---

# Coverage Analysis

> **Canonical skill**: `#skill:ios-coverage-analysis`
> **Shared contract**: `skills/mobile-shared/references/mobile-coverage-gap-analysis-contract.md`
> **Reference authority**:
> - `skills/ios-coverage-analysis/references/priority-system.md`
> - `skills/ios-coverage-analysis/references/xcode-coverage-parsing.md`
> **Optional follow-up skills**: `#skill:ios-testing`, `#skill:ios-build-diagnostics`

Analyze current test coverage for iOS Swift projects.

## Preflight

Before running analysis, validate all of the following:

1. The iOS coverage-analysis references listed above are available.
2. The project shape can be resolved as Xcode workspace, Xcode project, or Swift package.
3. Coverage can be produced or located through `xcodebuild`, `swift test`, `xcrun xccov`, or `xcrun llvm-cov`.
4. You will use platform-native coverage commands and report files, not arbitrary shell scripts from the analyzed project.

If any preflight item fails, stop and report the blocker.

## CRITICAL: Source Code Protection

**This prompt is read-only with respect to production source code.**

- Do NOT modify, refactor, or reformat any file outside the test target.
- Only run analysis commands (`xcodebuild test`, `swift test`, `xcrun xccov`, report parsing). Never run commands that modify source (e.g., `swiftlint --fix`, code generators).
- If coverage gaps require production code changes to become testable, **report them as recommendations** — do not apply them.

## Workflow

1. Follow `skills/mobile-shared/references/mobile-coverage-gap-analysis-contract.md` and the iOS coverage references as the operational authority.
2. Detect workspace, project, or SPM package shape before running coverage.
3. Generate or locate `.xcresult` or `.profdata` coverage output.
4. Parse coverage with `xcrun xccov` or `xcrun llvm-cov` using the canonical iOS parsing reference.
5. Classify priority files with the iOS `P0-P3` system.
6. Exclude clearly non-unit-testable files from the prioritized backlog.
7. Summarize the highest-impact next Swift files to test.

## Mandatory Outcomes

1. Overall coverage is evidence-based.
2. Priority files are classified using the canonical iOS `P0-P3` system.
3. Blockers are reported explicitly if coverage commands, schemes, or result bundles are unavailable.
4. Recommendations point to concrete next Swift files or classes to test.

## Output Contract

Return:

1. Project shape and analyzed targets
2. Overall coverage and gap to target
3. Priority files by `P0-P3`
4. Recommended next test targets
5. Any blockers or parsing limitations