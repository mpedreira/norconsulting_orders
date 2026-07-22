---
description: "Index of the fragmented Android ruleset for ITX libraries, UI, architecture, build, and testing."
author: AMIGA Android Team
version: 3.0
tags: ["amiga-android", "copilot", "ai-agents", "android", "inditex", "rules-index"]
---

# AMIGA Android Rules Index

This file is now a lightweight index.

The active Android rules have been split into smaller files with narrower `applyTo` scopes so agents load only the guidance that is relevant to the current file.

## Active domain rules

- [amiga-android-rules-itx-first.md](amiga-android-rules-itx-first.md) - ITX-first mandate, project identification, Geppetto verification, offline library fallback.
- [amiga-android-rules-ui.md](amiga-android-rules-ui.md) - ITX Components, design system, list rules, UI anti-pattern replacement.
- [amiga-android-rules-architecture.md](amiga-android-rules-architecture.md) - Clean Architecture, MVI, ITX network/auth/observability, Kotlin development standards.
- [amiga-android-rules-build.md](amiga-android-rules-build.md) - Gradle, BoM, version catalog, Inditex plugins, manifest and ProGuard essentials.
- [amiga-android-rules-testing.md](amiga-android-rules-testing.md) - Android testing policy and delegation to the canonical testing skill.

## Companion instruction files

- [instructions/kotlin-source.instructions.md](instructions/kotlin-source.instructions.md) - Kotlin source conventions and layer patterns.
- [instructions/gradle.instructions.md](instructions/gradle.instructions.md) - Detailed Gradle snippets and build guidance.
- [instructions/kotlin-tests.instructions.md](instructions/kotlin-tests.instructions.md) - Lightweight test policy for test files.
- [instructions/documentation.instructions.md](instructions/documentation.instructions.md) - Antora and AsciiDoc documentation rules.
- [instructions/audit.instructions.md](instructions/audit.instructions.md) - Compatibility shim for legacy audit entrypoints; delegates to canonical skills and shared references.
- [instructions/perf-audit.instructions.md](instructions/perf-audit.instructions.md) - Compatibility shim for legacy performance-audit entrypoints; delegates to canonical skills and shared references.

## Maintenance rules for this index

1. Do not add broad `applyTo` rules back into this file.
2. Add new Android rules as focused domain files under this folder.
3. Keep workflow detail in instructions, prompts, skills, or agents instead of rebuilding another monolith here.
4. Prefer delegation to canonical assets over duplicating checklists and examples.

## Migration note

If an older asset still links to `amiga-android-rules.md`, keep this file as the stable entry point.
New domain-specific guidance should be linked from this index instead of extending the old monolithic document.