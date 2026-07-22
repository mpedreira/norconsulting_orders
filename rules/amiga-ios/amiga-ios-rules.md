---
description: "Index of the fragmented iOS ruleset for ITX libraries, UI, architecture, build, and testing."
author: AMIGA Swift Team
version: 3.0
tags: ["amiga-swift", "copilot", "ai-agents", "ios", "inditex", "rules-index"]
---

# AMIGA iOS Rules — Lightweight Index

This file is now a lightweight index.

The active iOS rules have been split into smaller files with narrower `applyTo` scopes so agents load only the guidance that is relevant to the current file.

## Active domain rules

- [amiga-ios-rules-itx-first.md](amiga-ios-rules-itx-first.md) — ITX-first mandate, project identification, Geppetto verification, offline library fallback.
- [amiga-ios-rules-ui.md](amiga-ios-rules-ui.md) — ITX Components, design system tokens, list rules, UI anti-pattern replacement.
- [amiga-ios-rules-architecture.md](amiga-ios-rules-architecture.md) — MVVM-C, BaseViewModel, ITX network/auth/observability, Swift development standards.
- [amiga-ios-rules-build.md](amiga-ios-rules-build.md) — SPM, Package.swift, versioning, Xcode project configuration.
- [amiga-ios-rules-testing.md](amiga-ios-rules-testing.md) — iOS testing policy and delegation to the canonical testing skill.

## Companion instruction files

- [instructions/swift-source.instructions.md](instructions/swift-source.instructions.md) — Swift source conventions and layer patterns.
- [instructions/spm.instructions.md](instructions/spm.instructions.md) — Detailed SPM snippets and build guidance.
- [instructions/swift-tests.instructions.md](instructions/swift-tests.instructions.md) — Lightweight test policy for test files.
- [instructions/documentation-ios.instructions.md](instructions/documentation-ios.instructions.md) — Antora and AsciiDoc documentation rules.
- [instructions/audit-ios.instructions.md](instructions/audit-ios.instructions.md) — Compatibility shim for legacy audit entrypoints; delegates to canonical skills and shared references.
- [instructions/perf-audit-ios.instructions.md](instructions/perf-audit-ios.instructions.md) — Compatibility shim for legacy performance-audit entrypoints; delegates to canonical skills and shared references.
- [instructions/learning-mode-ios.instructions.md](instructions/learning-mode-ios.instructions.md) — Pedagogical WHY comments and checkpoints.

## Maintenance rules for this index

1. Do not add broad `applyTo` rules back into this file.
2. Add new iOS rules as focused domain files under this folder.
3. Keep workflow detail in instructions, prompts, skills, or agents instead of rebuilding another monolith here.
4. Prefer delegation to canonical assets over duplicating checklists and examples.

## Migration note

The original monolithic content (~1800 lines) has been split into the domain-specific files listed above.
If an older asset still links to `amiga-ios-rules.md`, this index serves as the stable entry point.
