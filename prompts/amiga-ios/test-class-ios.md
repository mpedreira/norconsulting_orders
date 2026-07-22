---
mode: 'prompt'
description: "Use when you need to generate or update XCTest unit tests for a specific Swift class using the canonical ios-testing workflow."
---

# Generate XCTest for a Swift Class

> **Canonical skill**: `#skill:ios-testing` in `Generation` mode
> **Reference authority**:
> - `skills/ios-testing/references/rules.md`
> - `skills/ios-testing/references/patterns.md`
> **Optional validation skills**: `#skill:ios-coverage-analysis`, `#skill:ios-build-diagnostics`

Generate comprehensive XCTest unit tests for the requested Swift source type following project standards.

## CRITICAL: Implementation Mode

**IMPLEMENT DIRECTLY - DO NOT JUST SUGGEST**

- **DO**: Create or update the test file immediately using available tools
- **DO**: Apply file changes directly
- **DO**: Inspect any existing `*Tests.swift` before deciding whether to extend or replace it
- **DO NOT**: Show example code and wait for confirmation
- **DO NOT**: Ask whether the user wants the file created after the request is already clear

## CRITICAL: Source Code Protection

**NEVER modify, refactor, rename, or reformat source files outside the test target.**

- Only create or edit files under `Tests/`, `*Tests/`, or the equivalent test target directory.
- If the source type appears hard to test, create adapters, test doubles, or helpers **inside the test target** — never change production code to make it testable.
- If a build or compilation issue originates in production code, **report it as a blocker** instead of fixing it.
- Running `xcodebuild test` or `swift test` is allowed; running commands that modify source (e.g., `swiftlint --fix`, code generators) is **forbidden**.

## CRITICAL: Language

**ALL CODE AND COMMENTS MUST BE IN ENGLISH**

## Preflight

Before editing files, validate all of the following:

1. The target Swift source file or class can be resolved uniquely.
2. The iOS testing references listed above are available.
3. The test target or tests directory exists or can be created safely.
4. Any existing XCTest file for the target has been inspected first.

If any preflight item fails, stop before editing files and report the blocker.

## Workflow

1. Use the iOS testing references as the operational authority.
2. Read the source type and identify public API, dependencies, async behavior, error paths, and state changes.
3. Reuse existing factories, mocks, and helper methods when they already exist.
4. Generate or update the mirror XCTest file using XCTest, `@testable import`, protocol-based mocks, `setUp()`/`tearDown()`, and clear sectioning.
5. Cover every unit-testable public method with happy path, error path, and relevant edge cases.
6. Validate with targeted tests when the environment supports it and report blockers explicitly when it does not.

## Critical Rules

### DO NOT USE:

- `Thread.sleep` or artificial delays when async expectations are required
- Real network, database, or file-system dependencies in unit tests
- Force unwraps in tests when `XCTUnwrap` or safe unwrapping is possible
- Subclass-based mocks unless the project already uses that pattern and protocol mocks are not viable

### ALWAYS USE:

- `@testable import` for the target module
- Protocol-based mocks or test doubles
- `async`/`await` or `XCTestExpectation` as appropriate for async code
- Appropriate `XCTAssert*` variants and `XCTUnwrap`
- `@MainActor` test context when the SUT requires actor isolation

## Output Contract

After generating tests, provide:

1. Test file created or updated at: `{path}`
2. Number of tests created or updated: `{count}`
3. Methods covered: `{list}`
4. Test execution: `{PASSED | FAILED | BLOCKED}`
5. Coverage estimate: `{percentage}%` or `not measured`