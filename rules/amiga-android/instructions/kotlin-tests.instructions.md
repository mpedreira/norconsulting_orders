---
applyTo: "**/*Test.kt,**/*Tests.kt,**/test/**/*.kt"
---

# Kotlin Test Instructions - [PROJECT_NAME]

Use this instruction as a **lightweight policy layer** for Kotlin unit tests.
Detailed generation, review, examples, and teaching workflows live in `#skill:android-testing`.

## Required Stack

- **Framework**: JUnit 4
- **Assertions**: `kotlin.test.*`
- **Mocking**: MockK
- **Coroutines**: `kotlinx-coroutines-test` with `runTest`
- **Fixtures**: Object Mothers when test data is non-trivial

## Required Patterns

- Use backtick test names following `GIVEN ... WHEN ... THEN ...`
- Keep tests in AAA structure
- Name the system under test `sut`
- Use `clearAllMocks()` in `@Before` and explicit cleanup for any static mocks
- Use `coEvery` / `coVerify` for suspend functions
- Use `every` / `verify` for regular functions
- Cover happy path, failure path, and meaningful edge cases for each public method

## Forbidden in Android Unit Tests

- JUnit 5 / Jupiter
- Mockito, Truth, AssertJ, Robolectric
- `runBlocking` in place of `runTest`
- `mockkStatic(System::class)`
- Android-runtime-dependent tests for Activities, Fragments, Views, DataStore, or hardware-backed APIs

## Important Constraint

Never mock `System.currentTimeMillis()` with `mockkStatic(System::class)`.
Inject a clock or `TimeProvider` abstraction instead.

## Delegation

- For **test generation**: load `#skill:android-testing` in **Generation** mode
- For **test review**: load `#skill:android-testing` in **Review** mode
- For **teaching / onboarding**: load `#skill:android-testing` in **Learning** mode

## Escalation

If the class requires Android runtime behavior, stop forcing it into a unit-test workflow and switch to instrumented-test guidance instead.

## Excluded from Unit Tests

The following class types require **instrumented tests** (Android runtime):

- **UI Components**: Activities, Fragments, Views, Composables
- **Hardware/Security**: Keystore, Biometrics, Encryption
- **Android Components**: ContentProvider, BroadcastReceiver, DataStore (Context-dependent)
- **Generated Code**: BuildConfig, R.class, Manifest, Dagger factories

> These exclusions are configured in `coverage-exclusions.gradle.kts` and `sonar-project.properties`.
