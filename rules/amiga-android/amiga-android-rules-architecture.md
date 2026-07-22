---
description: "Use when editing Android production Kotlin or Java and you need Clean Architecture, MVI, ITX network/auth, observability, or Kotlin development standards."
author: AMIGA Android Team
version: 3.0
tags: ["amiga-android", "android", "architecture", "mvi", "network", "auth", "observability"]
applyTo: "**/src/main/**/*.kt,**/src/main/**/*.java"
---

# Android Architecture Rules

## Preferred architecture

- Use Clean Architecture boundaries: domain, data, presentation.
- Use MVI-style state and intent handling in presentation when the project follows that pattern.
- Keep business logic out of composables, activities, fragments, and adapters.
- Keep repositories as the boundary between domain logic and external systems.

## Layer expectations

### Domain

- Use cases expose business operations.
- Domain models stay independent of transport DTOs and framework details.
- Prefer immutable models and `operator fun invoke()` for simple use cases.

### Data

- Repositories orchestrate remote and local sources.
- Data sources own API, persistence, or SDK-specific interaction.
- DTO-to-domain mapping happens in data or mapper layers, not in UI.

### Presentation

- ViewModels expose state and handle intents or events.
- UI observes state, renders, and delegates actions back to the ViewModel.
- Avoid direct API calls from UI layers.

## ITX-specific service rules

- Use `ITXNetworkClient` instead of direct Retrofit setup when applicable.
- Use `ITXAuthManager` for authentication and token/session flows.
- Include `ObservabilityManager` or the relevant ITX observability abstraction for business and technical traces.
- Do not add parallel analytics or auth wrappers if ITX already owns that concern.

## Observability expectations

- Track success and failure paths for relevant use cases.
- Log errors through the project observability abstraction, not ad hoc `println` or `Log.d` in production code.
- Preserve trace boundaries around important remote or business operations.

## Kotlin standards

- Prefer `val` over `var`.
- Prefer `data class` for plain data carriers.
- Prefer `sealed class` or `sealed interface` for state, intent, and error hierarchies.
- Use `suspend` and `Flow` for asynchronous work; avoid callback-heavy new code when coroutines are already standard.
- Place `companion object` at the end of the class body, after all other members.
- Keep code and comments in English.

## Error handling

- Represent domain or feature failures with explicit error types when the flow is part of business logic.
- Use `Result`, sealed errors, or a project-standard equivalent consistently.
- Do not swallow exceptions silently; map, log, and surface them deliberately.

Example pattern:

```kotlin
sealed class FeatureError : Exception() {
    data class Network(override val cause: Throwable) : FeatureError()
    data class Validation(val field: String, override val message: String) : FeatureError()
    data class Business(override val message: String) : FeatureError()
}
```

## Dependency injection

- Use the project DI framework consistently.
- In Android apps, prefer Hilt when the project already uses it.
- In Android libraries, prefer explicit builders, providers, or manual composition over forcing app-specific DI conventions.

## Brand and environment configuration

- Drive brand and environment from build configuration, not from hard-coded branches spread through the codebase.
- Keep DES, PRE, and PRO environment handling centralized.

## Architecture anti-patterns

- Business logic in composables or Android views
- Networking directly from presentation classes
- DTOs leaking into domain or UI contracts
- Observability added only on happy paths
- Mixed architecture styles inside the same feature without a clear boundary

## Companion files

- [amiga-android-rules-itx-first.md](amiga-android-rules-itx-first.md)
- [instructions/kotlin-source.instructions.md](instructions/kotlin-source.instructions.md)