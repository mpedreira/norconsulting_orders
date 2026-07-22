```prompt
---
name: fix-build
description: "Use when you need to diagnose and fix Android build, compilation, or unit-test failures with android-build-diagnostics."
model: Claude Sonnet 4.5
---

> **Skills**: Use `#skill:android-build-diagnostics` for build error diagnosis and resolution, `#skill:android-testing` for test failures.

Diagnose and fix compilation or test failures.

## Quick Fix Commands

Use native Gradle commands for diagnosis:

```bash
# Verify compilation
cd code && ./gradlew assembleDebug 2>&1 | head -50

# Run specific tests
cd code && ./gradlew testDebugUnitTest --tests "*ClassName*"

# Check coverage
cd code && ./gradlew jacocoDebugUnitCoverageReport
```

## Instructions

1. **Identify the error** in the terminal output
2. **Find the root cause** in the code
3. **Apply the fix** directly
4. **Verify** by running the build again

## Common Errors and Solutions

### Missing local.properties
```bash
# Add any project-specific keys required for build
echo "EXAMPLE_API_KEY=dummy_value" >> local.properties
```

### MockK - Suspending function not mocked
```kotlin
// Incorrect
every { repo.getData() } returns data

// Correct
coEvery { repo.getData() } returns data
```

### JUnit 4 - Correct imports
```kotlin
// JUnit 4 (use this)
import org.junit.Test
import org.junit.Before
import org.junit.After
import junit.framework.TestCase.assertEquals
import junit.framework.TestCase.assertTrue

// JUnit 5 (NOT available in this project)
// import org.junit.jupiter.api.Test
// import org.junit.jupiter.api.BeforeEach
```

### runTest - Unresolved reference
```kotlin
// Ensure import
import kotlinx.coroutines.test.runTest
```

### Android APIs in Unit Tests (no Robolectric)
```kotlin
// These fail in unit tests
Uri.parse("...") // RuntimeException
android.util.Base64.encode() // RuntimeException

// Alternatives
java.util.Base64.getEncoder().encode() // Use Java Base64
mockk<Uri>() // Mock Uri
```

## Usage Example

```
/fix-build
