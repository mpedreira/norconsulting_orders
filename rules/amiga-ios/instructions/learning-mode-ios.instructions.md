---
applyTo: "**/*Test.swift,**/*Tests.swift,**/Tests/**/*.swift"
---

# 🎓 Learning Mode Extension — iOS

> **Based on Anthropic research**: Developers who request explanations alongside generated code retain **25% more knowledge**.

---

## Subagent Integration

### Available Subagents

| Agent | Role | When to Use |
|-------|------|-------------|
| `explorer-swift` | Scout | Map dependencies before testing |
| `code-review-swift` | Reviewer | Validate generated tests |

### Delegating to Explorer
```markdown
**@explorer-swift**:
- Goal: Map dependencies of [TargetClass]
- Scope: [module]
- Return: Dependencies, protocols, existing test helpers
```

### Delegating to Code-Review
```markdown
**@code-review-swift**:
- Files: [GeneratedTests.swift]
- Focus: tests
- Criteria: XCTest + protocol mock patterns
```

---

## Learning Mode Activation

```bash
@probatio-swift-unit --explain AuthRepository
@probatio-swift-unit learning mode TokenManager
```

### Behavior in Learning Mode

1. **Before generating**: Explain the testing strategy
2. **During**: Comment each decision with "// WHY:"
3. **After**: Comprehension checkpoint

---

## Test with Explanations Example

```swift
@MainActor
class AuthRepositoryTests: XCTestCase {
 
 // WHY: Protocol-based mock — Swift doesn't have MockK, so we create protocol conformances
 private var mockApiClient: MockApiClient!
 
 // WHY: SUT created in setUp for test isolation
 private var sut: AuthRepository!
 
 override func setUp() {
 super.setUp()
 // WHY: Fresh mock for each test prevents state leaking between tests
 mockApiClient = MockApiClient()
 sut = AuthRepository(apiClient: mockApiClient)
 }
 
 override func tearDown() {
 sut = nil
 mockApiClient = nil
 super.tearDown()
 }
 
 func test_login_givenValidCredentials_thenReturnsSuccess() async throws {
 // WHY: This tests the "happy path" — the most common case
 
 // Given
 let credentials = CredentialsFactory.valid()
 // WHY: Configure mock to return success for any authentication call
 mockApiClient.authenticateResult = .success(TokenFactory.valid())
 
 // When
 let result = try await sut.login(credentials)
 
 // Then
 XCTAssertNotNil(result)
 // WHY: Verify the mock was called exactly once — proves the SUT delegates correctly
 XCTAssertEqual(mockApiClient.authenticateCallCount, 1)
 XCTAssertEqual(mockApiClient.authenticateLastInput, credentials)
 }
 
 func test_login_givenNetworkError_thenThrowsError() async {
 // WHY: Error path test — ensures proper error propagation
 
 // Given
 mockApiClient.authenticateResult = .failure(NetworkError.timeout)
 
 // When / Then
 do {
 _ = try await sut.login(CredentialsFactory.valid())
 XCTFail("Expected error to be thrown")
 } catch {
 // WHY: Verify specific error type, not just "any error"
 XCTAssertTrue(error is NetworkError)
 // WHY: Verify with exactly = 0 that no token was stored
 XCTAssertNil(mockApiClient.storedToken)
 }
 }
}
```

---

## Protocol Mock Pattern (WHY explained)

```swift
// WHY: Protocol-based mocking — Swift's preferred pattern over reflection-based mocking
// This gives us compile-time safety and explicit control over mock behavior

protocol ApiClientProtocol {
 func authenticate(_ credentials: Credentials) async throws -> Token
}

class MockApiClient: ApiClientProtocol {
 // WHY: Track call count to verify interactions
 var authenticateCallCount = 0
 // WHY: Capture last input for assertion
 var authenticateLastInput: Credentials?
 // WHY: Configurable result allows different test scenarios
 var authenticateResult: Result<Token, Error> = .failure(NSError(domain: "", code: -1))
 // WHY: Optional stored state for verifying side effects
 var storedToken: Token?
 
 func authenticate(_ credentials: Credentials) async throws -> Token {
 authenticateCallCount += 1
 authenticateLastInput = credentials
 return try authenticateResult.get()
 }
}
```

---

## Comprehension Checkpoint

After generating tests in learning mode:

```markdown
 **Comprehension Checkpoint**

Before continuing:

1. Why do we use protocol-based mocks instead of a mocking framework?
 💡 Hint: Related to Swift's type safety and compile-time checking...

2. What happens if we don't set `sut = nil` in `tearDown()`?
 💡 Hint: Tests might retain references...

3. Why do we use `@MainActor` on the test class?
 💡 Hint: Related to testing ViewModels that are `@MainActor`...

[Answer briefly or type "continue"]
```

---

## High-Performance Interaction Patterns

### Recommended

| Pattern | Description | How to Use |
|---------|-------------|------------|
| **Generation-then-comprehension** | Generate, then ask questions | `@test Class` → then `explain the error test` |
| **Hybrid code-explanation** | Request code + explanations | `@test --explain Class` |
| **Conceptual inquiry** | Concepts first | `how should I test a ViewModel?` → then `@test` |

### Avoid

| Pattern | Problem | Alternative |
|---------|---------|-------------|
| **Total AI delegation** | No learning | Use `--explain` |
| **Iterative AI debugging** | AI dependency | Understand errors first |
| **Copy-paste without reading** | Tests you don't understand | Review each test |

---

## Quick Workflow

```yaml
1. Explore (if complex class):
 @explorer-swift "Map dependencies of AuthRepository"

2. Generate tests:
 @probatio-swift-unit --explain AuthRepository

3. Review:
 @code-review-swift AuthRepositoryTests.swift

4. Iterate if NEEDS_REVISION
```
