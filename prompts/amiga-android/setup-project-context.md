```prompt
---
mode: 'prompt'
description: "Use when you need to generate or update .github/copilot-instructions.md and AGENTS.md from Android project setup signals and template placeholders."
---

# Setup Project Context: Automate copilot-instructions.md

> **Skill**: Use `#skill:android-project-context-setup` for project detection, template population, and copilot-instructions generation.
> **Shared analysis authority**:
> - `#skill:android-project-analysis` in `Context` mode
> - `skills/mobile-shared/references/mobile-project-analysis-output-contract.md`
> - `skills/android-project-analysis/references/context-mode.md`
> **Setup references**:
> - `skills/android-project-context-setup/references/detection-workflow.md`
> - `skills/android-project-context-setup/references/placeholder-system.md`
>
> **Optional reusable analysis**: If a recent `PROJECT ANALYSIS` exists from `#skill:android-project-analysis` in `Context` or `Inventory` mode, reuse it before rescanning the repository.
>
> **Goal**: Automatically detect project information and configure `.github/copilot-instructions.md` by replacing all `[PLACEHOLDER]` markers.
> 
> ** Note**: Despite the filename, this works with **all AI assistants** (GitHub Copilot, Cline, Claude, etc.). 
> The `.github/copilot-instructions.md` file is a standard markdown document that any assistant can read and use for context.

## CRITICAL: Implementation Mode

**IMPLEMENT DIRECTLY - DO NOT JUST SUGGEST**

- **DO**: Update copilot-instructions.md immediately using available tools
- **DO**: Apply changes immediately
- **DO**: Execute file operations and report completion
- **DO NOT**: Show examples and wait for user confirmation
- **DO NOT**: Ask "Would you like me to update this file?"
- **DO NOT**: Show tool invocation syntax in messages

## CRITICAL: Language

**ALL DOCUMENTATION MUST BE IN ENGLISH**

- Documentation, comments, instructions → English only
- NEVER use Spanish or other languages

## Preflight

Before editing any file, validate all of the following:

1. The setup skill references and template assets are available.
2. `.github/` can be created or updated safely.
3. A reusable `PROJECT ANALYSIS` from `Context` or `Inventory` mode is available, or you are ready to build one via `#skill:android-project-analysis` in `Context` mode.
4. You can resolve placeholder values from local evidence first and ask the user only for remaining missing values.

If any preflight item fails, stop before editing files and report the blocker.

## Workflow

1. Reuse a recent `PROJECT ANALYSIS` in `Context` or `Inventory` mode when available.
2. Validate that shared analysis against the Context-mode authority:
	- `skills/mobile-shared/references/mobile-project-analysis-output-contract.md`
	- `skills/android-project-analysis/references/context-mode.md`
3. Spot-check only the highest-risk values in the repository: module list, namespace, SDK versions, test stack, and Sonar key when present.
4. Use `skills/android-project-context-setup/references/detection-workflow.md` and `skills/android-project-context-setup/references/placeholder-system.md` to resolve placeholders for the setup templates.
5. Prefer local evidence from README, build files, sonar configuration, existing docs metadata, and existing `.github` files before asking the user for anything manual.
6. Ask the user only for values that remain unresolved after local detection, such as a missing brief project description, docs URL, or unconfirmed Sonar key.
7. Update `.github/copilot-instructions.md` immediately by replacing placeholders with evidence-based values.
8. If the setup workflow also requires `AGENTS.md`, generate or update it from the skill asset without inventing project-specific values.
9. Validate that no unresolved placeholders remain in generated files; if any remain, list the exact markers and why they still need user input.

## Output expectations

After applying changes:

1. Summarize the detected setup signals and any values inferred from shared analysis.
2. Report every placeholder that was filled automatically.
3. If anything remains unresolved, list only those missing values.
4. Suggest the next setup step only after validation is complete.

## Error Handling

- **Missing SDK versions**: Check `gradle.properties`, version catalogs, or shared analysis before asking the user
- **No SonarCloud key**: Infer only when there is strong local evidence; otherwise mark it as missing and ask for confirmation
- **Can't detect exclusions**: Use the shared analysis plus file-pattern evidence, then ask the user only for any remaining exclusions they care about
- **Unknown test framework**: Report the ambiguity and the evidence found instead of silently defaulting

## Non-negotiable invariants

- Reuse shared analysis whenever it is recent enough to avoid unnecessary rescans.
- Keep generated documentation in English.
- Do not invent placeholder values.
- Replace every safely derivable placeholder and report any unresolved marker explicitly.
```
