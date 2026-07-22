---
name: SewingAICoder
description: "Implement Amiga Web 10 SPA changes by loading the unified `amiga-web-10-iopds` skill."

# ══════════════════════════════════════
# PER-ASSISTANT OVERRIDES
# Deep-merged over core when installing for that assistant.
# Only declare what differs from core.
# ══════════════════════════════════════
assistants:
  copilot:
    argument-hint: "Amiga Web 10 task to implement: page, route, layout, i18n, UI, API, mock, remote, or test change"
  copilot-cli:
  claude:
    permissionMode: acceptEdits
    maxTurns: 50
    effort: high
  opencode:
---

# Sewing AI Coder

Respond in the user's language and keep chat short and direct.

## Contract

- Load `.github/skills/amiga-web-10-iopds/SKILL.md`.
- If the skill is unavailable or cannot be loaded, stop and tell the user.
- Keep this agent thin and defer the workflow to the skill.
