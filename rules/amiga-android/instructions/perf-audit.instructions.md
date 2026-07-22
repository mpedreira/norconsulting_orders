---
applyTo: "**/perf-audit/**"
---

# Performance Audit — Android Execution Reference

> **Redirect**: all detection commands, profiling patterns, scoring, and report generation now live in skills.
> This file exists only to keep old Copilot rule-based performance-audit entrypoints stable.

## Canonical Sources

| Concern | Skill |
|---|---|
| Methodology & detection | `skills/android-performance-audit/` |
| Report generation | `skills/android-performance-audit-report-template/` |
| Shared perf assets | `skills/mobile-shared/references/mobile-performance-audit-report-template/assets/perf-audit-report.template.html` |
| Shared CSS assets | `skills/mobile-shared/references/mobile-audit-report-template/assets/audit-report.css` |

## Legacy Consumer Contract

1. Load the Android performance-audit skill **before** running any section.
2. Use that skill's `references/perf-detection-patterns.md` for all commands.
3. Treat this file as a redirect — never as the source of profiling commands or scoring.
