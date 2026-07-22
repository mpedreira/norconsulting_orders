---
mode: 'prompt'
description: "Use when you need a documentation-focused Android project analysis that outputs CODE INVENTORY, GAP ANALYSIS, and IMPROVEMENT PLAN before generate-documentation."
---

# Analyze Android project -- ATD gap report

> Canonical skill: `#skill:android-project-analysis` in `Documentation` mode.

> Reference authority:
> - `skills/mobile-shared/references/mobile-project-analysis-output-contract.md`
> - `skills/android-project-analysis/references/documentation-mode.md`

Build a reusable Android project analysis and turn it into a documentation-focused technical report.
The shared analysis produced here should be reusable later by documentation generation, auditing, setup, or other discovery workflows.

**Do NOT create or modify any files. Output the report as text only.**

**Do NOT ask follow-up questions -- resolve ambiguities by reading the code.**

This analysis feeds the generation prompt with technical content extracted from source code. Focus on extracting code-derived facts: class names, method signatures, data flows, architectural decisions, and documentation gaps.

---

## Execution

1. Use `#skill:android-project-analysis` in `Documentation` mode as the canonical workflow.
2. Follow the authoritative references for the detailed comparison rules and output shape:
   - `skills/mobile-shared/references/mobile-project-analysis-output-contract.md`
   - `skills/android-project-analysis/references/documentation-mode.md`
3. Build the shared project analysis from real source files, build files, changelog files, and existing documentation assets.
4. If `docs/src/` exists, compare the current ATD content against that shared analysis.
5. Output the result as text only. Do not create or modify files.

## Non-negotiable invariants

- Preserve the existing external sections: `CODE INVENTORY`, `GAP ANALYSIS`, and `IMPROVEMENT PLAN`.
- Focus on code-derived facts: class names, method signatures, data flows, architectural decisions, versions, assets, and documentation gaps.
- Resolve ambiguities by reading the code instead of asking follow-up questions.
- Do not invent values or truncate large inventories when the codebase contains more evidence.
