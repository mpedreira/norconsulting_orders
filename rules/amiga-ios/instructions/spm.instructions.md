---
applyTo: "**/Package.swift"
---

# Swift Package Manager Instructions

**Applies To**: `**/Package.swift`
**Version**: 2.0.0
**Target**: Swift 6.0+

## Canonical skill

`ios-spm-config` is the canonical skill for SPM configuration. Use it for comprehensive guidance.

This file provides lightweight per-file policy only. Do not duplicate the full configuration here.

## Quick policy

- **Dependency manager**: SPM only — no CocoaPods for new projects
- **Versioning**: Semantic ranges (`.upToNextMajor(from:)`) — never pin exact versions
- **Minimum iOS**: `.iOS(.v15)` for ITX Components compatibility
- **Test targets**: Named `*Tests`, depend on source target + test fixtures
- **Coverage**: `swift test --enable-code-coverage` or `xcodebuild test -enableCodeCoverage YES`
- **Multi-module**: Core → Networking → Feature → App dependency flow

## ITX dependencies template

```swift
dependencies: [
    .package(url: "https://github.com/inditex/mlb-itxcomponentsios",
             .upToNextMajor(from: "9.0.0")),
    .package(url: "https://github.com/inditex/mlb-itxdatautilsios",
             .upToNextMajor(from: "8.0.0")),
    .package(url: "https://github.com/inditex/mlb-itxobservabilityios",
             .upToNextMajor(from: "9.0.0"))
]
```

## Hard blockers

- `.exact("X.Y.Z")` version pinning
- CocoaPods in new projects
- Missing test targets
- iOS deployment target below 15.0 with ITX Components

## Delegation

- Use `#skill:ios-spm-config` for full SPM configuration, multi-module setup, and dependency management.
- Use `#skill:ios-build-diagnostics` for SPM resolution errors and cache issues.
- Use `#skill:ios-modularization` for multi-package workspace architecture.
 ),
 .testTarget(
 name: "MyFrameworkTests",
 dependencies: ["MyFramework"]
 ),
 ]
)
```

### Command Line Tool
```swift
let package = Package(
 name: "MyTool",
 platforms: [.macOS(.v12)],
 products: [
 .executable(
 name: "mytool",
 targets: ["MyTool"]
 ),
 ],
 targets: [
 .executableTarget(
 name: "MyTool",
 dependencies: []
 ),
 .testTarget(
 name: "MyToolTests",
 dependencies: ["MyTool"]
 ),
 ]
)
```

## Swift Settings

### Compiler Flags
```swift
.target(
 name: "MyModule",
 swiftSettings: [
 .enableExperimentalFeature("StrictConcurrency"),
 .enableUpcomingFeature("ConciseMagicFile"),
 .define("DEBUG", .when(configuration: .debug)),
 ]
)
```

## Running Tests

### Command Line
```bash
# Run all tests
swift test

# Run with coverage
swift test --enable-code-coverage

# Run specific test
swift test --filter MyModuleTests.testMethod

# Parallel execution
swift test --parallel
```

### Xcode
```bash
# Build
xcodebuild build -scheme MyLibrary

# Test
xcodebuild test -scheme MyLibrary -enableCodeCoverage YES

# Test on simulator
xcodebuild test \
 -scheme MyLibrary \
 -destination 'platform=iOS Simulator,name=iPhone 15' \
 -enableCodeCoverage YES
```

## Troubleshooting

### Clear SPM Cache
```bash
rm -rf ~/Library/Caches/org.swift.swiftpm
rm -rf .build
swift package resolve
```

### Update Dependencies
```bash
swift package update
```

### Show Dependency Graph
```bash
swift package show-dependencies
```

## Best Practices
- Use Swift 6.0+ tools version
- Specify minimum platform versions
- Organize code into focused modules
- Always include test targets
- Use semantic versioning for releases
- Document public API
- Don't commit `.build/` directory
- Don't use mutable global state

## Summary Checklist
- [ ] Package.swift uses Swift 6.0+
- [ ] Platform requirements specified
- [ ] Test targets configured
- [ ] Dependencies have proper versions
- [ ] Code coverage enabled
- [ ] Package builds without warnings
- [ ] Tests pass with `swift test`

---

Follow these instructions for well-configured Swift packages.
