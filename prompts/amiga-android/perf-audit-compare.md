```prompt
---
mode: 'prompt'
description: "Use when you need to compare two Android performance audit reports to track optimization progress, regressions, and trends with the shared performance comparison workflow."
---

# Compare Performance Audit Reports

> Dependencies:
> - `#skill:android-performance-audit-report-template` in `Comparison` mode
> - `perf-audit` prompt when `current_report=live`

Compare a **previous performance audit report** with the **current state** of the project or with a second performance audit report to identify improvements, regressions, and trends.

Run autonomously. This prompt is the execution contract and parameter normalizer.
Comparison logic, delta tracking, and HTML rendering live in the performance report-template skill and shared references.

## Parameters

### Previous Report: {{previous_report}}

Path to the previous performance audit directory. Options:
- `auto` — default, automatically find the most recent prior report in `perf-audit/`
- `perf-audit/YYYY-MM-DD_HH-MM` — explicit path to a specific performance audit directory

### Current Report: {{current_report}}

What to compare against. Options:
- `latest` — default, the most recent report in `perf-audit/` different from previous
- `live` — run a fresh performance audit first, then compare
- `perf-audit/YYYY-MM-DD_HH-MM` — explicit path to a specific performance audit directory

### Language: {{language}}

- `en` — default
- `es` — Spanish

If `previous_report` is missing or invalid, normalize it to `auto`.
If `current_report` is missing or invalid, normalize it to `latest`.
If `language` is missing or invalid, normalize it to `en`.

## Execution

1. Resolve the requested report pair under `perf-audit/`.
2. If `current_report=live`, run a fresh performance audit first with the same scope and output guarantees as the standard performance audit flow.
3. Use `#skill:android-performance-audit-report-template` in `Comparison` mode to extract scores, calculate deltas, categorize findings, and render the final HTML.
4. Generate the comparison artifacts in the current performance audit folder.

## Required Behavior

- Do not fabricate scores, findings, or trends.
- Do not silently replace the comparison with a textual summary.
- Preserve the standard comparison artifacts and visual output, adapted to the 7 performance areas.
- Keep the same comparison sections as the normal compare flow: score trend, delta table, visual comparison, findings evolution, action-plan progress, and recommendations.
- If a required report or template is missing, fail explicitly instead of producing a partial comparison.

## Output

- **File**: `comparison.html` in the current `perf-audit` folder
- **Optional PDF**: `PERF_AUDIT_COMPARISON.pdf` in the same folder
- **Format**: self-contained HTML with embedded CSS
- **Language**: report text in the selected language

Return:

1. Resolved previous and current report inputs
2. Output directory
3. Generated artifacts
4. Whether a live performance audit was executed first
5. Highest-level trend summary
6. Any blockers or compatibility warnings
```