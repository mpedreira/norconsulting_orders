---
description: "Use when editing Package.swift, Xcode project files, or build configuration and you need SPM, versioning, or Xcode project guidance."
author: AMIGA Swift Team
version: 3.0
tags: ["amiga-swift", "ios", "spm", "package-swift", "xcode", "build"]
applyTo: "**/Package.swift,*.xcodeproj,*.xcworkspace,*.pbxproj"
---

# iOS Build Rules

## Dependency management

- Use Swift Package Manager (SPM) for all dependency management.
- Do not start new projects with CocoaPods.
- Use semantic version ranges (`.upToNextMajor(from:)`, `.upToNextMinor(from:)`) — never pin exact versions.

## Package.swift essentials

- Set `swift-tools-version: 5.9` or higher.
- Set `platforms: [.iOS(.v15)]` minimum for ITX Components.
- Set `defaultLocalization: "en"` when using localized resources.
- Map product names to package names correctly (e.g., `ITXComponents` from `mlb-itxcomponentsios`).

## Xcode project configuration

- Set `IPHONEOS_DEPLOYMENT_TARGET` to 15.0 or higher.
- Set `SWIFT_VERSION` to 5.9 or higher.
- Configure URL schemes in `Info.plist` for OAuth redirects.
- Keep permissions and capabilities aligned with the ITX libraries in use.

## Build anti-patterns

- Mixing CocoaPods and SPM for the same ITX libraries
- Pinning exact versions instead of semantic ranges
- Adding third-party network, auth, or analytics setup before checking ITX coverage
- Not configuring minimum iOS deployment target for ITX Components compatibility
- Missing URL scheme configuration for ITXAuthentication

## Delegation

- Use [instructions/spm.instructions.md](instructions/spm.instructions.md) for detailed SPM snippets and configuration.
- Use [amiga-ios-rules-itx-first.md](amiga-ios-rules-itx-first.md) when choosing the correct ITX library before editing build files.
