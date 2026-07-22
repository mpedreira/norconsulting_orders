---
applyTo: "**/*Test.kt,**/*Tests.kt,**/test/**/*.kt"
---

# 🎓 Learning Mode Extension

> **Based on Anthropic research**: Developers who request explanations alongside generated code retain **25% more knowledge**.

---

## Subagent Integration

### Available Subagents

| Agent | Role | When to Use |
|-------|------|-------------|
| `explorer-kotlin` | Scout | Map dependencies before testing |
| `code-review-kotlin` | Reviewer | Validate generated tests |

### Delegating to Explorer
```markdown
**@explorer-kotlin**:
- Goal: Map dependencies of [TargetClass]
- Scope: [module]
- Return: Dependencies, interfaces, existing Object Mothers
```

### Delegating to Code-Review
```markdown
**@code-review-kotlin**:
- Files: [GeneratedTest.kt]
- Focus: tests
- Criteria: JUnit 4 + MockK patterns
```

---

## Learning Mode Activation

```bash
@probatio-kotlin-unit --explain AuthRepository
@probatio-kotlin-unit learning mode TokenManager
```

### Behavior in Learning Mode

1. **Before generating**: Explain the testing strategy
2. **During**: Comment each decision with "// WHY:"
3. **After**: Comprehension checkpoint

---

## Test with Explanations Example

```kotlin
class AuthRepositoryTest {
 
 // WHY: lateinit because MockK requires @Before initialization
 private lateinit var mockApiClient: ApiClient
 
 // WHY: SUT created in setUp for test isolation
 private lateinit var sut: AuthRepository
 
 @Before
 fun setUp() {
 // WHY: clearAllMocks() clears residual state from previous tests
 clearAllMocks()
 mockApiClient = mockk()
 sut = AuthRepository(mockApiClient)
 }
 
 @Test
 fun `GIVEN valid credentials WHEN login THEN returns success`() = runTest {
 // WHY: This tests the "happy path" - the most common case
 
 // Given
 val credentials = CredentialsMother.valid()
 // WHY: coEvery for suspend functions, every for regular
 coEvery { mockApiClient.authenticate(any()) } returns Result.success(token)
 
 // When
 val result = sut.login(credentials)
 
 // Then
 assertTrue(result.isSuccess)
 // WHY: Verify the call was made exactly once
 coVerify(exactly = 1) { mockApiClient.authenticate(credentials) }
 }
}
```

---

## Comprehension Checkpoint

After generating tests in learning mode:

```markdown
 **Comprehension Checkpoint**

Before continuing:

1. Why do we use `coEvery` instead of `every`?
 💡 Hint: Related to coroutines...

2. What happens if we don't call `clearAllMocks()` in `@Before`?
 💡 Hint: Tests might affect each other...

3. Why verify with `exactly = 0` in error tests?
 💡 Hint: Security measure...

[Answer briefly or type "continue"]
```

---

## High-Performance Interaction Patterns

### Recommended

| Pattern | Description | How to Use |
|---------|-------------|------------|
| **Generation-then-comprehension** | Generate, then ask questions | `@test Class` → then `explain the error test` |
| **Hybrid code-explanation** | Request code + explanations | `@test --explain Class` |
| **Conceptual inquiry** | Concepts first | `how should I test a Repository?` → then `@test` |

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
 @explorer-kotlin "Map dependencies of AuthRepository"

2. Generate tests:
 @probatio-kotlin-unit --explain AuthRepository

3. Review:
 @code-review-kotlin AuthRepositoryTest.kt

4. Iterate if NEEDS_REVISION
```
