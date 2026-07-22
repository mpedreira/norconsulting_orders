---
description: "Use when editing Android test files and you need unit-test policy, framework constraints, UI test guidance, or delegation to the canonical testing workflow."
author: AMIGA Android Team
version: 3.0
tags: ["amiga-android", "android", "testing", "junit4", "mockk", "coverage"]
applyTo: "**/*Test.kt,**/*Tests.kt,**/test/**/*.kt,**/androidTest/**/*.kt"
---

# Android Testing Rules

## Canonical workflow

`android-testing` is the canonical Android testing skill.

Use it for:

- unit-test generation
- test review and scoring
- teaching or annotated testing workflows

Keep this rule file as policy only. Do not rebuild a separate testing checklist here.

## Unit-test stack

- JUnit 4
- `kotlin.test.*` assertions
- MockK
- `kotlinx-coroutines-test` with `runTest`
- Object Mothers for non-trivial fixtures

## Required patterns

- Backtick test names using `GIVEN ... WHEN ... THEN ...`
- AAA test structure
- `sut` naming for the system under test
- `coEvery` / `coVerify` for suspend functions
- `every` / `verify` for regular functions
- Happy path, failure path, and meaningful edge-case coverage for public methods

## UI and instrumented tests

- Wrap Compose UI tests in `ITXAppTheme` when UI under test depends on ITX design tokens or components.
- Do not force Android-runtime behavior into pure unit tests.
- Move Activities, Fragments, Views, DataStore, hardware-backed APIs, and similar runtime-bound scenarios into instrumented tests.

## Hard blockers

- JUnit 5 or Jupiter in Android unit-test flows that are standardized on JUnit 4
- Mockito or alternate mocking stacks when the project standard requires MockK
- `runBlocking` instead of `runTest`
- `Thread.sleep` or hard-coded delays
- `mockkStatic(System::class)` for time-related behavior

## Coverage target

- Target at least 80% coverage for business logic.
- Treat 85% as the preferred goal for unit-testable code when the module allows it.

## Delegation

- Use [instructions/kotlin-tests.instructions.md](instructions/kotlin-tests.instructions.md) for lightweight per-file policy.
- Use `#skill:android-testing` for generation, review, and learning workflows.
- Use `#skill:android-coverage-analysis` when coverage evidence is required.