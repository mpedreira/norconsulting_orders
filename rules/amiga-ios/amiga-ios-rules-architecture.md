---
description: "Use when editing iOS production Swift code and you need MVVM-C, BaseViewModel, ITX network/auth, observability, or Swift development standards."
author: AMIGA Swift Team
version: 3.0
tags: ["amiga-swift", "ios", "architecture", "mvvm-c", "network", "auth", "observability"]
applyTo: "**/*.swift"
---

# iOS Architecture Rules

## Preferred architecture

- Use MVVM + Coordinator with `BaseViewModel<CoordinatorProtocol>`.
- Keep business logic out of SwiftUI Views.
- Use Clean Architecture boundaries: domain, data, presentation.
- Keep repositories as the boundary between domain logic and external systems.

## Layer expectations

### Domain

- Use cases expose business operations via `BaseUseCase<Input, Output>`.
- Domain models stay independent of transport DTOs and framework details.
- Prefer immutable models (`let` properties, structs when possible).

### Data

- Repositories orchestrate remote and local sources.
- Data sources own API, persistence, or SDK-specific interaction.
- DTO-to-domain mapping happens in data or mapper layers, not in UI.

### Presentation

- ViewModels extend `BaseViewModel<CoordinatorProtocol>` and expose `@Published` state.
- Views observe state via `@StateObject` or `@ObservedObject` and delegate actions to the ViewModel.
- Coordinators centralize navigation logic; Views never navigate directly.
- Apply `.modifier(BaseView(viewModel: viewModel))` for lifecycle hooks (`onLoad`, `onAppear`, `onDisappear`).

## MVVM-C patterns

- ViewModels extend `BaseViewModel<CoordinatorProtocol>`, marked `@MainActor`.
- Coordinators own navigation via `ActiveScreen` enum and `@Published` state.
- Use `override func onLoad()` for initial data loading.
- Use `getCoordinator()?.navigate*()` for navigation actions.
- Use `#skill:ios-mvvm-c-editor` for full code templates and examples.

## ITX-specific service rules

- Use `ITXNetworkClientImpl` with interceptor chain instead of direct `URLSession`.
- Use `ITXAuthentication` for SSO/OAuth2 — configure in SceneDelegate.
- Include `ITXObservabilityManager` for business and technical traces.
- Use `ITXSSEConnector` for real-time event streaming.
- Do not add parallel analytics or auth wrappers if ITX already owns that concern.

## Observability expectations

- Track success and failure paths for relevant use cases.
- Log errors through `ITXObservabilityManager`, not ad hoc `print` or `os_log` in production code.
- Preserve trace boundaries around important remote or business operations.
- Use `startTrace` / `stopTrace` for performance measurement.
- Use `track(event:, parameters:)` for user action analytics.

## Swift standards

- Prefer `let` over `var`.
- Prefer `struct` for data carriers, `class` for reference semantics and inheritance.
- Prefer `enum` with associated values for state, intent, and error hierarchies.
- Use `async/await` for asynchronous work; avoid completion handlers in new code.
- Use `@MainActor` for UI-related logic; never use `DispatchQueue.main.async`.
- Place `// MARK: -` sections in standard order (Properties → Initializers → Lifecycle → Methods → Private).
- Keep code and comments in English.

## Error handling

- Represent domain failures with explicit error types conforming to `LocalizedError`.
- Do not swallow exceptions silently; map, log, and surface them deliberately.
- Use `do/catch` with specific error types, not generic `try?`.
- Use `sealed` enums with associated values for structured error hierarchies.

## Dependency injection

- Use constructor-based dependency injection — no DI frameworks required.
- Use static factory methods for cleaner ViewModel instantiation when needed.
- Use `DependencyInjector` static methods when the project provides one.

## State management

| Property Wrapper | Usage |
|---|---|
| `@State` | Local view state |
| `@StateObject` | ViewModel owned by the View |
| `@ObservedObject` | ViewModel injected from parent |
| `@EnvironmentObject` | App-wide state |
| `@Environment` | System values (colorScheme, sizeClass, dismiss) |
| `@Published` | Reactive state in ViewModels |

## Memory management

- Use `[weak self]` in closures that capture self.
- Never use `[self]` (strong capture) in Combine sinks.
- Store Combine subscriptions with `.store(in: &cancellables)`.
- Use `lazy` for expensive computations.

## Brand and environment configuration

- Drive brand and environment from `application.yml` / `EnvironmentManager`, not from hard-coded branches.
- Keep DES, PRE, and PRO environment handling centralized.

## Architecture anti-patterns

- Business logic in SwiftUI Views
- Networking directly from Views (`URLSession` in `.onAppear`)
- DTOs leaking into domain or UI contracts
- Observability added only on happy paths
- Navigation from Views instead of Coordinators
- `DispatchQueue.main.async` instead of `@MainActor`
- Force unwraps (`!`) in production code
- Silent `try?` without logging

## Companion files

- [amiga-ios-rules-itx-first.md](amiga-ios-rules-itx-first.md)
- [instructions/swift-source.instructions.md](instructions/swift-source.instructions.md)
