---
applyTo: "**/Sources/**/*.swift"
---

# Swift Source Code Instructions

**Applies To**: `**/Sources/**/*.swift`
**Version**: 2.0.0
**Target**: Swift 6.0+, iOS 15+

## Canonical skill

`ios-swift-source-conventions` is the canonical skill for Swift source conventions. Use it for comprehensive guidance.

This file provides lightweight per-file policy only. Do not duplicate the full conventions here.

## Quick policy

- **Immutability**: Prefer `let` over `var`
- **Optionals**: Never force unwrap (`!`) in production code; use `guard let`, `if let`, `??`
- **Concurrency**: `async/await` + `@MainActor` for UI; never `DispatchQueue.main.async`
- **Error handling**: Explicit error types with `LocalizedError`; no silent `try?`
- **Architecture**: MVVM-C with `BaseViewModel<CoordinatorProtocol>`
- **Memory**: `[weak self]` in closures; `.store(in: &cancellables)` for Combine
- **Access control**: Principle of least privilege (`private` by default)
- **MARK sections**: Properties → Initializers → Lifecycle → Methods → Private Methods
- **Naming**: camelCase variables, PascalCase types, `*ViewModel`, `*View`, `*UseCase` suffixes

## Hard blockers

- Force unwraps (`!`) in production code
- `DispatchQueue.main.async` (use `@MainActor`)
- Business logic in SwiftUI Views
- Navigation from Views (use Coordinators)
- Silent `try?` without logging
- Strong `self` captures in Combine sinks

## Delegation

- Use `#skill:ios-swift-source-conventions` for full conventions, patterns, and anti-patterns.
- Use `#skill:ios-mvvm-c-editor` for MVVM-C architecture patterns.
- Use `#skill:ios-swift-concurrency` for async/await, actors, and Task patterns.

### Protocol-Oriented Design
 **Use protocols for abstraction**
```swift
// Good: Protocol for dependency injection
protocol UserRepository {
 func fetchUser(id: String) async throws -> User
 func saveUser(_ user: User) async throws
}

class UserManager {
 private let repository: UserRepository
 
 init(repository: UserRepository) {
 self.repository = repository
 }
}
```

### Protocol Extensions
```swift
// Good: Default implementations
extension Collection {
 var isNotEmpty: Bool {
 !isEmpty
 }
}
```

## Access Control

### Principle of Least Privilege
```swift
// Good: Appropriate access levels
public class UserManager {
 private let repository: UserRepository
 private var cache: [String: User] = [:]
 
 public init(repository: UserRepository) {
 self.repository = repository
 }
 
 public func fetchUser(id: String) async throws -> User {
 if let cached = cache[id] {
 return cached
 }
 return try await repository.fetchUser(id: id)
 }
}
```

## Naming Conventions

### Clear and Descriptive
```swift
// Good: Clear intent
func fetchUser(id: String) async throws -> User
func validateEmail(_ email: String) -> Bool
func processPayment(amount: Decimal) throws

// Bad: Unclear
func get(id: String) -> Any
func check(_ input: String) -> Bool
func doIt(_ x: Decimal)
```

### Boolean Properties
```swift
// Good: is/has prefix for booleans
var isValid: Bool
var hasUnsavedChanges: Bool
var isEmpty: Bool

// Bad: Unclear boolean meaning
var valid: Bool
var unsavedChanges: Bool
var empty: Bool
```

## Collections

### Type Inference
```swift
// Good: Let compiler infer type
let users = [User]()
let userDict = [String: User]()

// Also good: Explicit when needed for clarity
let users: [User] = []
```

### Functional Operations
```swift
// Good: map, filter, reduce
let names = users.map { $0.name }
let validUsers = users.filter { $0.isValid }
let totalAge = users.reduce(0) { $0 + $1.age }

// Bad: Imperative loops when functional is clearer
var names: [String] = []
for user in users {
 names.append(user.name)
}
```

## SwiftUI Specific

### View Body
```swift
// Good: Small, focused views
struct UserRow: View {
 let user: User
 
 var body: some View {
 HStack {
 Text(user.name)
 Spacer()
 Text(user.email)
 }
 }
}
```

### State Management
```swift
// Good: Appropriate property wrappers
@State private var isLoading = false
@Binding var selectedUser: User?
@ObservedObject var viewModel: UserViewModel
@EnvironmentObject var appState: AppState
```

## Documentation

### Public API Documentation
```swift
/// Fetches a user from the remote repository.
///
/// - Parameter id: The unique identifier of the user
/// - Returns: The user matching the provided ID
/// - Throws: `NetworkError` if the request fails
/// `ValidationError` if the ID is invalid
public func fetchUser(id: String) async throws -> User {
 // ...
}
```

## Anti-Patterns to Avoid

### Stringly-Typed Code
```swift
// Bad: String literals everywhere
func handleAction(_ action: String) {
 if action == "login" { }
 else if action == "logout" { }
}

// Good: Use enum
enum Action {
 case login
 case logout
}

func handleAction(_ action: Action) {
 switch action {
 case .login: break
 case .logout: break
 }
}
```

### Massive View Controllers
```swift
// Bad: God object (1000+ lines)
class UserViewController: UIViewController {
 // Too many responsibilities
}

// Good: Extract to view models, services
class UserViewController: UIViewController {
 private let viewModel: UserViewModel
 // Focused on view concerns only
}
```

### Global State
```swift
// Bad: Mutable global state
var currentUser: User?

// Good: Dependency injection
class UserManager {
 private var currentUser: User?
}
```

## Summary Checklist
- [ ] Use `let` for immutable values
- [ ] Prefer structs for value types
- [ ] Never force unwrap (`!`) in production
- [ ] Use guard for early returns
- [ ] Apply async/await for async code
- [ ] Use protocols for abstraction
- [ ] Apply appropriate access control
- [ ] Name things clearly and descriptively
- [ ] Document public APIs
- [ ] Avoid stringly-typed code

---

Follow these instructions for high-quality, maintainable Swift code.
