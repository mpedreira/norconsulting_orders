---
description: "Use when editing Android production Kotlin and you need operational guidance aligned with the Android architecture and ITX-first rules."
author: AMIGA Android Team
version: 3.0
tags: ["amiga-android", "android", "kotlin", "architecture", "observability", "itx"]
applyTo: "**/src/main/**/*.kt"
excludeAgent: "code-review"
---

# Kotlin Source Code Instructions - [PROJECT_NAME]

Use this instruction as an operational companion to [../amiga-android-rules-architecture.md](../amiga-android-rules-architecture.md) and [../amiga-android-rules-itx-first.md](../amiga-android-rules-itx-first.md).
Keep the global policy in those rules. Use this file for practical coding direction and examples that should remain safe across projects.

## Before Editing

- Identify the layer first: presentation, domain, or data.
- Reuse the repository's current package structure instead of forcing a new folder layout.
- Check ITX coverage before introducing custom networking, authentication, observability, or UI support code.

## Layer-Oriented Guidance

### Domain

- Keep domain models framework-agnostic and immutable.
- Prefer small use cases with clear business intent.
- Use `operator fun invoke()` when it improves readability and the use case has one clear action.
- Represent expected failures with a consistent `Result`, sealed error, or project-standard equivalent.

```kotlin
data class Session(
	val accessToken: String,
	val expiresAtEpochMillis: Long,
)

sealed interface SessionError {
	data class Network(val cause: Throwable) : SessionError
	data class Validation(val reason: String) : SessionError
}
```

### Data

- Repositories coordinate data sources and expose domain-facing contracts.
- Data sources own API, storage, SDK, or framework-specific work.
- Map DTOs to domain before data leaves the data layer.
- Prefer `ITXNetworkClient`, `ITXAuthManager`, and ITX observability abstractions when the concern is already covered by ITX.

```kotlin
internal class SessionRepositoryImpl(
	private val remoteDataSource: SessionRemoteDataSource,
	private val localDataSource: SessionLocalDataSource,
) : SessionRepository {
	override suspend fun refreshSession(): Result<Session> =
		remoteDataSource.refreshSession()
			.onSuccess { localDataSource.save(it) }
}
```

### Presentation

- ViewModels own state and intent or event handling.
- UI renders state and delegates user actions back to the ViewModel.
- Keep composables, activities, and fragments thin; do not move business rules there.
- If the project already uses MVI, keep contracts explicit instead of spreading ad hoc mutable flags.

```kotlin
sealed interface SessionUiState {
	data object Idle : SessionUiState
	data object Loading : SessionUiState
	data class Loaded(val session: Session) : SessionUiState
	data class Failed(val cause: Throwable) : SessionUiState
}
```

## Kotlin Conventions

- Prefer `val` over `var`.
- Prefer `data class` for plain data carriers.
- Prefer `sealed class` or `sealed interface` for state, intent, and error hierarchies.
- Use `suspend` and `Flow` for asynchronous work when coroutines are already standard in the project.
- Place `companion object` at the end of the class body, after all other members.
- Keep code and comments in English.

```kotlin
suspend fun refreshSession(): Result<Session>

fun observeSession(): Flow<SessionUiState>
```

## Dependency Injection and Configuration

- Follow the DI style already used by the repository; do not assume Koin or force Hilt where the project does not use it.
- Prefer constructor injection in production code.
- Keep brand, environment, and endpoint selection centralized in configuration or build setup instead of branching throughout the feature.

## Error Handling and Observability

- Do not swallow exceptions silently.
- Map infrastructure failures deliberately before surfacing them to domain or UI.
- Route logs, traces, and metrics through the project observability abstraction, typically `ObservabilityManager` or the equivalent already present in the codebase.
- Do not introduce `println`, `Log.d`, or ad hoc analytics wrappers in production code.

## Build and Dependency Reminder

Use the version catalog and build conventions described in [gradle.instructions.md](gradle.instructions.md) when new Kotlin code requires new dependencies.

## Delegation

- Use [../amiga-android-rules-architecture.md](../amiga-android-rules-architecture.md) for mandatory architecture policy.
- Use [../amiga-android-rules-itx-first.md](../amiga-android-rules-itx-first.md) before adding custom auth, networking, observability, or foundation code.
- Use [gradle.instructions.md](gradle.instructions.md) when the change requires new dependencies or build changes.
- Use [kotlin-tests.instructions.md](kotlin-tests.instructions.md) and `#skill:android-testing` for Android unit-test conventions.
