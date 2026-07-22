---
description: "Compatibility shim — redirects to skills/ios-audit-methodology/ for the canonical iOS audit flow."
author: AMIGA Mobile Team
version: 2.0.0
tags: ["audit", "ios", "shim"]
---

# Audit — iOS Execution Reference

> **Redirect**: all detection commands, scoring, and report generation now live in skills.
> This file exists only to keep old Copilot rule-based iOS audit entrypoints stable.

## Canonical Sources

| Concern | Skill |
|---|---|
| Methodology & detection | `skills/ios-audit-methodology/` |
| Report generation | `skills/ios-audit-report-template/` |
| Shared assets | `skills/mobile-shared/references/mobile-audit-report-template/assets/audit-report.template.html` and `skills/mobile-shared/references/mobile-audit-report-template/assets/audit-report.css` |

## Legacy Consumer Contract

1. Load the iOS audit methodology skill **before** running any section.
2. Use that skill's `references/detection-patterns.md` for all commands.
3. Treat this file as a redirect — never as the source of commands or scoring.
