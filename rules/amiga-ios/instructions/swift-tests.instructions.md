---
applyTo: "**/*Tests.swift,**/Tests/**/*.swift"
---

# Swift Testing Instructions

**Applies To**: `**/Tests/**/*Tests.swift`
**Version**: 2.0.0
**Target**: XCTest / Swift Testing with Swift 6.0+, iOS 15+

## Canonical skill

`ios-testing` is the canonical iOS testing skill. Use it for generation, review, and learning workflows.

This file provides lightweight per-file policy only. Do not duplicate the full testing workflow here.

## Quick policy

- **Preferred framework**: Swift Testing (`@Suite` / `@Test`) for new code, XCTest for legacy
- **Pattern**: GIVEN-WHEN-THEN in test names and body comments
- **SUT naming**: Always name the system under test `sut`
- **Mocks**: Protocol-based with call-tracking properties
- **Async**: `async throws` test functions, no `Thread.sleep`
- **Cleanup**: `tearDown` in XCTest (nil out `sut` and mocks), `deinit` not needed in Swift Testing structs
- **Coverage target**: 80% minimum, 85% preferred

## Hard blockers

- `Thread.sleep` or hard-coded delays
- Missing `tearDown` / cleanup of `sut` (XCTest)
- Force unwraps in assertions (use `XCTUnwrap` or `try #require`)
- `DispatchQueue.main.async` in async tests (use `@MainActor`)
- Testing private methods directly

## Delegation

- Use `#skill:ios-testing` for full generation, review, and learning workflows.
- Use `#skill:ios-coverage-analysis` when coverage evidence is required.
 // GIVEN
 let expectedUser = User(id: "123", name: "John")
 mockRepository.fetchUserResult = .success(expectedUser)
 
 // WHEN
 let result = try await sut.fetchUser(id: "123")
 
 // THEN
 XCTAssertEqual(result, expectedUser)
 XCTAssertEqual(mockRepository.fetchUserCallCount, 1)
}
```

### Expectation Pattern (for callbacks)
```swift
func testDownload_WhenCompletes_ThenInvokesCompletion() {
 // GIVEN
 let expectation = expectation(description: "Download completes")
 var receivedData: Data?
 let expectedData = Data([1, 2, 3])
 
 // WHEN
 sut.download { data in
 receivedData = data
 expectation.fulfill()
 }
 
 // THEN
 wait(for: [expectation], timeout: 1.0)
 XCTAssertEqual(receivedData, expectedData)
}
```

### Multiple Expectations
```swift
func testMultipleOperations_WhenCalled_ThenBothComplete() {
 // GIVEN
 let exp1 = expectation(description: "First operation")
 let exp2 = expectation(description: "Second operation")
 
 // WHEN
 sut.operation1 { exp1.fulfill() }
 sut.operation2 { exp2.fulfill() }
 
 // THEN
 wait(for: [exp1, exp2], timeout: 2.0)
}
```

## Assertions

### XCTest Assertions
```swift
// Equality
XCTAssertEqual(actual, expected)
XCTAssertNotEqual(actual, unexpected)

// Booleans
XCTAssertTrue(condition)
XCTAssertFalse(condition)

// Optionals
XCTAssertNil(optional)
XCTAssertNotNil(optional)

// Errors
XCTAssertThrowsError(try sut.throwingMethod())
XCTAssertNoThrow(try sut.method())

// Numeric
XCTAssertGreaterThan(actual, minimum)
XCTAssertLessThan(actual, maximum)

// Explicit failure
XCTFail("Should not reach this point")
```

### Error Assertion with Validation
```swift
// Good: Validate error type
func testSaveUser_WhenInvalidUser_ThenThrowsValidationError() async {
 // GIVEN
 let invalidUser = User(id: "", name: "")
 
 // WHEN & THEN
 do {
 try await sut.saveUser(invalidUser)
 XCTFail("Expected ValidationError to be thrown")
 } catch let error as ValidationError {
 XCTAssertEqual(error, .emptyUserId)
 } catch {
 XCTFail("Unexpected error type: \(error)")
 }
}
```

## Test Data Factory

### Reusable Test Data
```swift
extension UserManagerTests {
 enum TestData {
 static let validUser = User(
 id: "123",
 name: "John Doe",
 email: "john@example.com"
 )
 
 static let invalidUser = User(
 id: "",
 name: "",
 email: "invalid"
 )
 
 static func makeUser(
 id: String = "123",
 name: String = "John",
 email: String = "john@example.com"
 ) -> User {
 User(id: id, name: name, email: email)
 }
 }
}

// Usage
func testSaveUser_WhenValid_ThenSucceeds() async throws {
 let user = TestData.validUser
 try await sut.saveUser(user)
}
```

## Test Coverage Goals

### Essential Scenarios
- **Happy path**: Normal execution with valid inputs
- **Edge cases**: Nil, empty, boundary values, special characters
- **Error handling**: Invalid inputs, thrown errors, network failures
- **State changes**: Verify object state before/after
- **Side effects**: Check dependency interactions

### Example
```swift
// Happy path
func testFetchUser_WhenUserExists_ThenReturnsUser()

// Edge cases
func testFetchUser_WhenEmptyId_ThenThrowsValidationError()
func testFetchUser_WhenIdTooLong_ThenTruncatesId()

// Error handling
func testFetchUser_WhenNetworkFails_ThenThrowsNetworkError()
func testFetchUser_WhenNotFound_ThenThrowsNotFoundError()

// State changes
func testFetchUser_WhenSuccess_ThenUpdatesCache()
func testFetchUser_WhenFailure_ThenCacheUnchanged()

// Side effects
func testFetchUser_WhenCalled_ThenCallsRepositoryOnce()
func testFetchUser_WhenCached_ThenDoesNotCallRepository()
```

## Test Independence

### No Shared State
```swift
// Bad: Tests share mutable state
final class BadTests: XCTestCase {
 static var sharedCache: [String: Data] = [:] // Don't do this!
 
 func testA() {
 BadTests.sharedCache["key"] = Data()
 }
 
 func testB() {
 // Depends on testA running first
 XCTAssertNotNil(BadTests.sharedCache["key"])
 }
}

// Good: Each test creates its own data
final class GoodTests: XCTestCase {
 private var cache: [String: Data]!
 
 override func setUp() {
 super.setUp()
 cache = [:] // Fresh state for each test
 }
}
```

## Best Practices

### DO
- Use descriptive test names (WHEN-THEN format)
- Follow AAA pattern (Arrange-Act-Assert)
- Use GIVEN-WHEN-THEN comments
- Test one behavior per test method
- Create fresh mocks in setUp()
- Clean up in tearDown()
- Use factory methods for test data
- Mock external dependencies
- Test both success and failure paths
- Verify mock interactions

### DON'T
- Test private methods (test through public API)
- Use `Thread.sleep()` (use expectations)
- Share mutable state between tests
- Test framework code (UIKit, Foundation)
- Ignore async test warnings
- Leave resources hanging (files, observers)
- Have tests depend on execution order
- Over-assert (test one thing)
- Use magic numbers (use constants)

## Common Patterns

### Testing Throws
```swift
func testValidateEmail_WhenInvalid_ThenThrows() {
 XCTAssertThrowsError(try sut.validateEmail("invalid"))
}
```

### Testing Result Type
```swift
func testOperation_WhenSuccess_ThenReturnsSuccess() {
 let result = sut.performOperation()
 if case .success(let value) = result {
 XCTAssertEqual(value, expectedValue)
 } else {
 XCTFail("Expected success, got \(result)")
 }
}
```

### Testing State Transitions
```swift
func testStart_WhenCalled_ThenChangesStateToRunning() {
 // GIVEN
 XCTAssertEqual(sut.state, .idle)
 
 // WHEN
 sut.start()
 
 // THEN
 XCTAssertEqual(sut.state, .running)
}
```

## Target Coverage
**Minimum**: 85% line coverage for production code

## Summary Checklist
- [ ] All tests follow AAA pattern
- [ ] GIVEN-WHEN-THEN comments present
- [ ] Test names use WHEN-THEN format
- [ ] Mocks are protocol-based
- [ ] Tests are independent
- [ ] Setup/teardown used correctly
- [ ] Async tests use await or expectations
- [ ] One assertion per test (when possible)
- [ ] Test data uses factory pattern
- [ ] Coverage target met (85%+)

---

Follow these instructions for high-quality, maintainable tests.
