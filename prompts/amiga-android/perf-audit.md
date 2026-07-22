```prompt
---
mode: 'prompt'
description: "Use when you need a full, quick, or scoped performance audit for an Android project with the standard HTML/PDF report."
---

# Run Performance Audit

> Dependencies:
> - Skills: `#skill:android-performance-audit`, `#skill:android-performance-audit-report-template`
> - Optional companion: `#skill:android-cli-integration` when runtime profiling needs an emulator or device workflow

Run the performance audit autonomously. This prompt is only the entrypoint and execution contract.
Methodology, scoring, detection patterns, and HTML generation rules live in the selected skills and their references.

## Parameters

### Scope: {{scope}}

- `full` — default, includes automations (section 10)
- `quick` — sections 1, 3, 4, 6, 7 only
- `sections N,N,N` — only specific sections

If `scope` is missing or invalid, normalize it to `full`.

### Language: {{language}}

- `en` — default
- `es` — translate all generated report text, keeping technical terms unchanged

If `language` is missing or invalid, normalize it to `en`.

## Execution

1. Detect platform, project type, and UI framework (Compose/XML) automatically.
2. If a recent `PROJECT ANALYSIS` or `CODE INVENTORY` is already available, reuse it to prefill metadata and context, then spot-check critical facts.
3. Validate that the performance audit init script and required report-template assets exposed by the selected skills are available before starting.
4. Read the `android-performance-audit` skill and its references (`perf-sections.md`, `perf-scoring.md`, `perf-detection-patterns.md`, `runtime-profiling-tools.md`).
5. Read the `android-performance-audit-report-template` skill before generating HTML.
6. Run all applicable sections sequentially without asking for confirmation between sections.
7. If required tooling is unavailable, record the blocker and continue with the static portion of the audit.

## Required Behavior

- Do not ask the user what to audit unless the workspace is genuinely ambiguous.
- Do not fabricate findings, scores, build sizes, or automation results.
- Generate the report under `perf-audit/YYYY-MM-DD_HH-MM/`.
- Reuse the same CSS as the standard technical audit, but always generate HTML with `perf-audit-report.template.html`.
- Prefer HTML report generation; export PDF only when the environment supports it.
- Keep the final action plan backlog-ready with expected performance impact.

## Output Contract

Return:

1. Detected platform, project type, and UI framework ratio
2. Requested scope
3. Output directory
4. Generated artifacts
5. Executed automations and skipped automations with blockers
6. Final global performance score and highest-priority findings
7. Confirmation that the performance audit sections for the requested scope are present
8. Report language used
```
