---
applyTo: "**/*.adoc"
---

# iOS Documentation Instructions

**Applies To**: Documentation files and technical docs 
**Version**: 1.0.0 
**Format**: Antora + AsciiDoc

## Overview
Guidelines for creating consistent, high-quality documentation for iOS projects using Antora and AsciiDoc format (compatible with AMIGA Tech Docs).

## Documentation Types

### 1. README Files
- Project overview
- Installation instructions
- Quick start guide
- Basic usage examples
- Links to detailed docs

### 2. API Documentation
- Swift DocC format
- Public API reference
- Code examples
- Usage guidelines

### 3. Architecture Docs
- System design
- Component diagrams
- Data flow
- Design decisions

### 4. User Guides
- Feature documentation
- Tutorials
- Best practices
- Troubleshooting

## Antora Structure

### Module Organization
```
docs/
└── modules/
 └── ios-ecosystem/
 ├── nav.adoc
 └── pages/
 ├── index.adoc
 ├── installation.adoc
 ├── usage.adoc
 └── components/
 ├── scripts.adoc
 ├── prompts.adoc
 └── agents.adoc
```

### nav.adoc Example
```asciidoc
* xref:index.adoc[Overview]
* xref:installation.adoc[Installation]
* xref:usage.adoc[Usage]
* Components
** xref:components/scripts.adoc[Scripts]
** xref:components/prompts.adoc[Prompts]
** xref:components/agents.adoc[Agents]
```

## AsciiDoc Formatting

### Headers
```asciidoc
= Document Title
:page-role: index

== Section Title
=== Subsection Title
==== Sub-subsection Title
```

### Code Blocks
```asciidoc
[source,swift]
----
let user = User(id: "123", name: "John")
try await repository.save(user)
----

[source,bash]
----
./scripts/run-tests-ios.sh MyScheme
----
```

### Lists
```asciidoc
* Unordered item 1
* Unordered item 2

. Ordered item 1
. Ordered item 2

* Nested lists
** Sub-item 1
** Sub-item 2
```

### Links
```asciidoc
// Internal cross-reference
xref:installation.adoc[Installation Guide]

// External link
https://swift.org[Swift.org]

// Link with custom text
link:scripts/run-tests-ios.sh[Test Script]
```

### Admonitions
```asciidoc
NOTE: This is a note

TIP: This is a tip

IMPORTANT: This is important

WARNING: This is a warning

CAUTION: This is a caution
```

### Tables
```asciidoc
[cols="1,2,1"]
|===
|Android |iOS |Notes

|Gradle
|xcodebuild
|Build system

|JaCoCo
|Xcode Coverage
|Coverage tool

|JUnit 4
|XCTest
|Testing framework
|===
```

## Swift Code Examples

### Best Practices for Examples
```swift
// Good: Complete, runnable example
import XCTest
@testable import MyModule

final class UserManagerTests: XCTestCase {
 func testFetchUser_WhenUserExists_ThenReturnsUser() async throws {
 // GIVEN
 let manager = UserManager()
 let userId = "123"
 
 // WHEN
 let user = try await manager.fetchUser(id: userId)
 
 // THEN
 XCTAssertEqual(user.id, userId)
 }
}

// Bad: Incomplete or pseudo-code
func testUser() {
 // Some test...
}
```

### Include Context
Always show:
- Necessary imports
- Setup code
- Actual usage
- Expected results

## Documentation Sections

### Installation
```asciidoc
= Installation

== Requirements

* Xcode 15.0+
* Swift 6.0+
* iOS 15.0+

== Installation Methods

=== Swift Package Manager

Add to `Package.swift`:

[source,swift]
----
dependencies: [
 .package(url: "https://github.com/org/repo.git", from: "1.0.0")
]
----

=== Script Installation

[source,bash]
----
curl -fsSL https://example.com/install.sh | bash
----
```

### Usage Examples
```asciidoc
= Usage Guide

== Basic Usage

[source,bash]
----
# Run tests with coverage
./scripts/run-tests-ios.sh MyScheme

# Analyze coverage
./scripts/analyze-coverage-ios.sh
----

== Advanced Usage

=== Custom Configuration

[source,swift]
----
let config = Configuration(
 coverageThreshold: 85.0,
 excludePatterns: ["*/Generated/*"]
)
----
```

## API Documentation

### Swift DocC Format
```swift
/// Manages user authentication and session.
///
/// Use `AuthManager` to handle user login, logout, and session management:
///
/// ```swift
/// let manager = AuthManager()
/// try await manager.login(email: "user@example.com", password: "secret")
/// ```
///
/// ## Topics
///
/// ### Authentication
/// - ``login(email:password:)``
/// - ``logout()``
///
/// ### Session
/// - ``currentUser``
/// - ``isAuthenticated``
public class AuthManager {
 
 /// Logs in a user with email and password.
 ///
 /// - Parameters:
 /// - email: The user's email address
 /// - password: The user's password
 /// - Throws: `AuthError` if credentials are invalid
 /// - Returns: The authenticated user
 public func login(email: String, password: String) async throws -> User {
 // Implementation
 }
}
```

## Diagrams

### Mermaid (if supported)
```asciidoc
[mermaid]
----
graph LR
 A[User] --> B[AuthManager]
 B --> C[API Client]
 C --> D[Backend]
----
```

### PlantUML (if supported)
```asciidoc
[plantuml]
----
@startuml
User -> AuthManager: login()
AuthManager -> APIClient: authenticate()
APIClient -> Backend: POST /auth
Backend --> APIClient: token
APIClient --> AuthManager: success
AuthManager --> User: User
@enduml
----
```

## Best Practices

### Writing Style
- Use clear, concise language
- Write in present tense
- Use active voice
- Provide complete examples
- Include error handling
- Avoid jargon without explanation
- Don't assume prior knowledge

### Code Examples
- Show complete, runnable code
- Include necessary context (imports, setup)
- Use realistic variable names
- Demonstrate error handling
- Show expected output
- Don't use pseudo-code
- Don't omit important details

### Organization
- Logical hierarchy (overview → details)
- Progressive disclosure (simple → complex)
- Cross-reference related content
- Include navigation aids
- Don't create orphan pages
- Don't duplicate content

## Summary Checklist
- [ ] Documentation follows Antora structure
- [ ] AsciiDoc syntax is correct
- [ ] Code examples are complete and runnable
- [ ] Swift examples include imports and context
- [ ] Navigation (nav.adoc) is updated
- [ ] Cross-references work correctly
- [ ] Admonitions used appropriately
- [ ] Tables formatted correctly
- [ ] Writing style is clear and concise

---

Follow these instructions for consistent, high-quality documentation.
