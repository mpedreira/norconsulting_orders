---
mode: 'prompt'
description: "Use when you need to compare two iOS audit reports to track progress, regressions, and trends with the shared audit comparison workflow."
---

# Compare Audit Reports -- iOS

> Dependencies:
> - `#skill:ios-audit-report-template` in `Comparison` mode
> - `audit-ios` prompt when `current_report=live`

Compare a **previous audit report** with the **current state** of the project or with a second audit report to identify improvements, regressions, and trends.

Run autonomously. This prompt is the execution contract and parameter normalizer.
Comparison logic, delta tracking, and HTML rendering live in the skill and its shared references.

## Parameters

### Previous Report

Path to the previous audit directory. Options:
- `auto` -- default, automatically find the most recent report in `audit/`
- `audit/YYYY-MM-DD_HH-MM` -- explicit path to a specific audit directory

### Current Report

What to compare against. Options:
- `latest` -- default, the most recent report in `audit/` different from previous
- `live` -- run a fresh audit first, then compare
- `audit/YYYY-MM-DD_HH-MM` -- explicit path to a specific audit directory

### Language

- `en` -- default
- `es` -- Spanish

If `previous_report` is missing or invalid, normalize it to `auto`.
If `current_report` is missing or invalid, normalize it to `latest`.
If `language` is missing or invalid, normalize it to `en`.

## Execution

1. Resolve the requested report pair.
2. If `current_report=live`, run a fresh audit first and keep that audit at full functional parity with the standard iOS audit flow.
3. Use `#skill:ios-audit-report-template` in `Comparison` mode to extract scores, calculate deltas, categorize findings, and render the final HTML.
4. Generate the comparison artifacts in the current audit folder.

## Required Behavior

- Do not fabricate scores, findings, or trends.
- Do not silently replace comparison with a raw textual summary.
- Preserve the standard comparison artifacts and visual output.
- Keep the same comparison sections as before: score trend, delta table, visual comparison, findings evolution, action-plan progress, and recommendations.
- If a required report or template is missing, fail explicitly instead of producing a partial comparison.

## Output

- **File**: `comparison.html` in the current audit folder
- **Optional PDF**: `AUDIT_COMPARISON.pdf` in the same folder
- **Format**: self-contained HTML with embedded CSS
- **Language**: report text in the selected language

Return:

1. Resolved previous and current report inputs
2. Output directory
3. Generated artifacts
4. Whether a live audit was executed first
5. Highest-level trend summary
6. Any blockers or compatibility warnings