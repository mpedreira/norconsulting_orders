```prompt
---
mode: 'prompt'
description: "Use when you need to compare two mobile audit reports to track progress, regressions, and trends with the shared audit comparison workflow."
---

# Compare Audit Reports

> Dependencies:
> - `#skill:android-audit-comparison`
> - `#skill:android-audit-report-template` in `Comparison` mode
> - `audit` prompt when `current_report=live`

Compare a **previous audit report** with the **current state** of the project (or a second report) to identify improvements, regressions, and trends.

Run autonomously. This prompt is the execution contract and parameter normalizer.
Comparison logic, delta tracking, and HTML rendering live in the skills.

## Parameters

### Previous Report: {{previous_report}}

Path to the previous audit report. Options:
- **auto** (default): Automatically find the most recent report in `audit/` directory
- **path/to/AUDIT_REPORT.md**: Explicit path to a specific report

### Current Report: {{current_report}}

What to compare against. Options:
- **latest** (default): The most recent report in `audit/` (different from previous)
- **live**: Run a fresh audit first, then compare (invokes `audit-mobile` agent)
- **path/to/AUDIT_REPORT.md**: Explicit path to a specific report

### Language: {{language}}

- **en** (default): English
- **es**: Spanish

If `previous_report` is missing or invalid, normalize it to `auto`.
If `current_report` is missing or invalid, normalize it to `latest`.
If `language` is missing or invalid, normalize it to `en`.

## Execution

1. Resolve the requested report pair.
2. If `current_report=live`, run a fresh audit first and keep that audit at full functional parity with the standard audit flow.
3. Use `#skill:android-audit-comparison` to locate reports, extract scores, calculate deltas, and categorize findings.
4. Use `#skill:android-audit-report-template` in `Comparison` mode to render the final HTML.
5. Generate the comparison artifacts in the current audit folder.

## Required Behavior

- Do not fabricate scores, findings, or trends.
- Do not silently replace comparison with a raw textual summary.
- Preserve the standard comparison artifacts and visual output.
- Keep the same comparison sections as before: score trend, delta table, visual comparison, findings evolution, action-plan progress, and recommendations.
- If a required report or template is missing, fail explicitly instead of producing a partial comparison.

## Output

- **File**: `comparison.html` in the current audit folder (self-contained HTML with embedded CSS)
- **Optional PDF**: `AUDIT_COMPARISON.pdf` in the same folder
- **Format**: HTML with the same visual style as the audit report
- **Language**: Report text in selected language

Return:

1. Resolved previous and current report inputs
2. Output directory
3. Generated artifacts
4. Whether a live audit was executed first
5. Highest-level trend summary
6. Any blockers or compatibility warnings

## Example Usage

```
# Compare last two audits automatically
Follow instructions in audit-compare.prompt.md

# Compare specific reports
Follow instructions in audit-compare.prompt.md. previous_report=audit/2026-01-15_10-00/AUDIT_REPORT.md current_report=audit/2026-02-18_14-30/AUDIT_REPORT.md

# Run fresh audit and compare with previous
Follow instructions in audit-compare.prompt.md. current_report=live

# Compare in Spanish
Follow instructions in audit-compare.prompt.md. language=es
```
```
