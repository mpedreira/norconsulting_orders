```prompt
---
mode: 'prompt'
description: "Use when you need to generate or update Android Kotlin unit tests for a specific class using the canonical android-testing workflow."
---

# Generate Unit Tests for {{className}}

> **Canonical skill**: `#skill:android-testing` in `Generation` mode
> **Reference authority**:
> - `skills/android-testing/references/generation-workflow.md`
> - `skills/android-testing/references/rules.md`
> - `skills/android-testing/references/patterns.md`
> **Optional validation skill**: `#skill:android-coverage-analysis`

Generate comprehensive unit tests for `{{className}}` following [PROJECT_NAME] standards.

## CRITICAL: Implementation Mode

**IMPLEMENT DIRECTLY - DO NOT JUST SUGGEST**

- **DO**: Create the test file immediately using available tools
- **DO**: Apply changes immediately
- **DO**: Execute file operations and report completion
- **DO NOT**: Show code examples and wait for user confirmation
- **DO NOT**: Ask "Would you like me to create this file?"
- **DO NOT**: Show tool invocation syntax like `<create_file>` or `<read_file>` in messages

## CRITICAL: Source Code Protection

**NEVER modify, refactor, rename, or reformat source files outside the test source set.**

- Only create or edit files under `src/test/` (or the equivalent test source set).
- If the source class appears hard to test, create adapters, wrappers, or helpers **inside the test source set** — never change production code to make it testable.
- If a build or compilation issue originates in production code, **report it as a blocker** instead of fixing it.
- Running `gradlew test` or `gradlew jacocoTestReport` is allowed; running tasks that modify source (e.g., `spotlessApply`, code generators, `lint --fix`) is **forbidden**.

## CRITICAL: Language

**ALL CODE AND COMMENTS MUST BE IN ENGLISH**

- Test names, comments, variable names, documentation → English only
- NEVER use Spanish or other languages

## Context

- **Project**: [PROJECT_NAME]
- **Framework**: JUnit 4 (NOT JUnit 5)
- **Mocking**: MockK
- **Assertions**: `kotlin.test.*`
- **Target Coverage**: 85%

## Preflight

Before editing files, validate all of the following:

1. `{{className}}` can be resolved to a unique Kotlin source class.
2. The android-testing references listed above are available.
3. The test source set exists or can be created safely.
4. Any existing `{{className}}Test.kt` has been inspected before deciding whether to extend or replace it.

If any preflight item fails, stop before editing files and report the blocker.

## Workflow

1. Use `skills/android-testing/references/generation-workflow.md` as the operational authority.
2. Read the source class and identify dependencies, public methods, return types, coroutine behavior, and error paths.
3. Reuse existing tests and Object Mothers when they already exist.
4. Generate or update the mirror `{{className}}Test.kt` using the canonical stack and templates from the android-testing references.
5. Cover every unit-testable public method with happy path, error path, and relevant edge cases.
6. Run targeted validation when the environment supports it and report execution blockers explicitly when it does not.

## Critical Rules

### DO NOT USE:
- `mockkStatic(System::class)` - Causes StackOverflowError
- JUnit 5 imports (`org.junit.jupiter.*`)
- Mockito or legacy assertion stacks

### ALWAYS USE:
- `coEvery` / `coVerify` for suspend functions
- `every` / `verify` for regular functions
- `runTest` for coroutine tests
- `kotlin.test.*` for assertions
- `mockk(relaxed = true)` for complex mocks
- Object Mothers when available

## Output Format

After generating tests, provide:

1. Test file created or updated at: `{path}`
2. Number of tests created or updated: {count}
3. Methods covered: {list}
4. Test execution: {PASSED/FAILED/BLOCKED}
5. Coverage estimate: {percentage}% or `not measured`

If any issues, provide clear error messages and suggested fixes.
```
