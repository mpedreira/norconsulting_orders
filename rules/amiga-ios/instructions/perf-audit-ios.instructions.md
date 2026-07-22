---
applyTo: "**/perf-audit/**"
---

# Performance Audit — iOS Execution Reference

> Compatibility shim: the canonical performance-audit execution flow, detection authority, and report assets now live in `skills/ios-performance-audit/`, `skills/ios-performance-audit-report-template/`, and `skills/mobile-shared/references/mobile-performance-audit-report-template/assets/perf-audit-report.template.html` plus `skills/mobile-shared/references/mobile-audit-report-template/assets/audit-report.css`.
> Keep this file only for legacy rule-based consumers; new flows should load the skills and shared references directly.

This file now exists only to keep old Copilot rule-based iOS performance-audit entrypoints stable.

## Canonical Sources

- Performance methodology: `skills/ios-performance-audit/`
- Performance report generation contract: `skills/ios-performance-audit-report-template/`
- Shared performance HTML assets: `skills/mobile-shared/references/mobile-performance-audit-report-template/assets/perf-audit-report.template.html`
- Shared audit CSS assets: `skills/mobile-shared/references/mobile-audit-report-template/assets/audit-report.css`

## Legacy Consumer Contract

If a legacy consumer loads this rule directly, it should:

1. Read the iOS performance-audit skill before running any section checks.
2. Use the performance report-template skill and shared mobile assets as the only authority for HTML/CSS, placeholders, and comparison markup.
3. Treat this file as a redirect, not as the source of profiling commands, heuristics, or scoring logic.
4. Preserve the full 10-section coverage and report unavailable tooling as blockers or `N/A`, never as a silent pass.

## Compatibility Dependencies

- `git` remains the baseline repository analysis tool.
- `xcodebuild` or `swift` remains the expected iOS build/test entrypoint when executable validation is available.
- `xcrun xctrace`, `xcrun simctl`, `leaks`, `heap`, and `periphery` remain optional runtime or static profiling tools.
- GitHub MCP remains the preferred source for ITX library version and release verification.
- Geppetto MCP remains the preferred source for ITX integration guidance and live documentation lookup.

## Guardrails

- Never generate performance-audit HTML or CSS from scratch.
- Never treat this file as the profiling-command authority when the skills are available.
- Prefer the shared mobile references for placeholders, delta methodology, and report assets.