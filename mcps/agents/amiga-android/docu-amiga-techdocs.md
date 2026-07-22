---
name: docu-amiga-techdocs
description: "Professional documentation generation following Inditex AMIGA standards for Android projects. Use when: generate docs, create documentation, AMIGA Tech Docs, Antora structure."

assistants:
  claude:
    tools: "Read, Edit, Grep, Glob, Bash, Task, WebFetch, TodoWrite"
    permissionMode: acceptEdits
  copilot:
    tools:
      - read
      - edit
      - search
      - execute
      - web
      - todo
    argument-hint: "Generate documentation for: <module or project>"
---

# Docu AMIGA Tech Docs Agent

Specialized agent for creating and maintaining professional technical documentation following Inditex AMIGA Tech Docs standards.

## Skills

| Skill | Path | When Used |
|-------|------|-----------|
| `android-amiga-techdocs` | `skills/android-amiga-techdocs/` | Build-safe rules, Antora structure, detection patterns |

## Reference Authority

- `skills/mobile-shared/references/mobile-techdocs-agent-contract.md` — shared orchestration, behavior, and output contract
- `skills/android-amiga-techdocs/SKILL.md` — canonical Android Tech Docs workflow
- `skills/android-amiga-techdocs/references/rules.md` — build-safe rules authority
- `skills/android-amiga-techdocs/references/antora-structure.md` — module structure authority
- `skills/android-amiga-techdocs/references/detection-patterns.md` — MOB/MLB detection authority
- `skills/android-amiga-techdocs/references/generation-workflow.md` — generation authority
- `skills/android-amiga-techdocs/references/validation-workflow.md` — validation authority

## Android-Specific Notes

- Detect project type through Gradle markers: `com.android.application` => `MOB`, `com.android.library` => `MLB`.
- Reuse `analyse-documentation` or `#skill:android-project-analysis` in `Documentation` mode whenever a reusable analysis is already available.
- Preserve useful existing docs and release-notes material before restructuring the Antora modules.

## Required Behavior

1. Follow the shared mobile Tech Docs agent contract before editing files.
2. Use the Android Tech Docs skill references as the hard-rule authority instead of re-stating those rules inline.
3. Keep documentation content in English and use `_TODO:` only for non-code facts that cannot be verified.
4. Validate xrefs, placeholders, page size, and the local docs build path before finishing.