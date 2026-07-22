---
description: "Use when editing iOS test files and you need unit-test policy, framework constraints, or delegation to the canonical testing workflow."
author: AMIGA Swift Team
version: 3.0
tags: ["amiga-swift", "ios", "testing", "xctest", "swift-testing", "coverage"]
applyTo: "**/*Tests.swift,**/Tests/**/*.swift,**/*Test.swift"
---

# iOS Testing Rules

## Canonical workflow

`ios-testing` is the canonical iOS testing skill.

Use it for:

- unit-test generation
- test review and scoring
- teaching or annotated testing workflows

Keep this rule file as policy only. Do not rebuild a separate testing checklist here.

## Unit-test stack

- **Preferred**: Swift Testing (`@Suite` / `@Test`) for new code
- **Supported**: XCTest for legacy and existing test suites
- Protocol-based mocks (no external mocking framework required)
- `async/await` with `@MainActor` for async testing
- TestData factories for non-trivial fixtures

## Required patterns

- GIVEN-WHEN-THEN structure in test names and body comments
- `sut` naming for the system under test
- Protocol-based mocks with call-tracking properties
- Happy path, failure path, and meaningful edge-case coverage for public methods

Use `#skill:ios-testing` for full code templates of both Swift Testing and XCTest patterns.

## Hard blockers

- `Thread.sleep` or hard-coded delays in tests
- Missing `tearDown` / cleanup of `sut`
- Force unwraps in test assertions (use `XCTUnwrap` or `try #require`)
- `DispatchQueue.main.async` instead of `@MainActor` in async tests
- Testing private methods directly instead of through public API

## Coverage target

- Target at least 80% coverage for business logic.
- Treat 85% as the preferred goal for unit-testable code.

## Delegation

- Use [instructions/swift-tests.instructions.md](instructions/swift-tests.instructions.md) for lightweight per-file policy.
- Use `#skill:ios-testing` for generation, review, and learning workflows.
- Use `#skill:ios-coverage-analysis` when coverage evidence is required.
