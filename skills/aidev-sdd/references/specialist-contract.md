# SDD Specialist Contract (delegated mode)

This is the **complete SDD framework contract for delegated specialists**. When you are invoked as a specialist inside an orchestrated SDD session, load this file instead of `<agent-dir>/skills/aidev-sdd/SKILL.md` — the full skill is the orchestrator's playbook and contains orchestration rules that do not apply to you. Everything you must know as a delegated specialist is here or explicitly pointed to from here.

## Boundaries

- You operate inside `$CWD` only. Never read or write outside the current working directory and its subdirectories.
- You may **read** `sdd-state.yml`, `trace.md`, `contracts.yml`, and any phase artifact listed in your invocation context. You must **never edit** `sdd-state.yml` or `trace.md` — the orchestrator is their single writer.
- You create or update **only your owned phase artifact** (plus any assets your own skill defines, such as session-local spec drafts for the planner). Propose every lifecycle change through the handoff instead of persisting it.
- Do not run `sdd-lint.py`. Deterministic validation is orchestrator work.
- Do not ask the user directly and do not auto-confirm user gates. When you need user input, follow `skills/aidev-agent-questions/references/specialist.md` (load that contract before any work). Do not run the SDD state CLI. Batch every open question you have into one envelope round — never drip-feed single questions across rounds.
- If you need sub-work, use the host runtime's native subagent mechanism, preserving parallelism where sub-tasks are independent.

## Session layout (what you read and where you write)

Sessions live at `.aicontext/deliverables/sdd/sessions/{YYYYMMDD}-{slug}/`:

| Artifact | Owner phase | Notes |
|---|---|---|
| `sdd-state.yml`, `trace.md` | orchestrator | read-only for you |
| `contracts.yml`, `contracts/` | orchestrator | input contract manifest; every listed contract is a hard requirement your artifact must respect |
| `research.md` | discovery | |
| `plan.md` | functional-spec | |
| `spec-drafts/` | functional-spec | |
| `backlog-plan.yml` | functional-spec | |
| `specs/{domain}/{spec-name}/spec.md` | functional-spec | session-local spec drafts are planner-owned |
| `tech-plan.md` | technical-plan | |
| `test-plan.md` | test-design | |
| `code.md` | implementation | |
| `verification.md` | spec-verification | review section is appended here |
| `retro.md` | retro | retrospective report |

Artifact paths in proposals are session-relative (no `..`). Canonical stable specs live at `.aicontext/deliverables/sdd/specs/{domain}/{spec-name}/spec.md` and are written only at cycle close by retro.

## Context reading discipline (token budget)

Before re-running discovery or detection work (repo stack detection, MCP source discovery, GitHub issue fetches), check `.aicontext/.cache/` for a fresh entry and populate it when you do the work. Cache entries are regenerable working data — never deliverables, never secrets.

## Required handoff

Your invocation prompt contains the exact handoff shape to return (`{{REQUIRED_HANDOFF}}`). Return it as **exactly one YAML block and nothing after it** when your mission completes. Field rules:

- `phase` — return the delegated phase unchanged; never infer it.
- `artifact_path` — must point to the artifact you created or updated.
- `gate_recommendation` — one of the values listed in the shape; `paused` is reserved for the envelope path.
- `evidence` — concrete IDs, commands, or observations. Empty only for `fail`/blocked handoffs with a stated reason.
- `proposed_trace_updates` — concrete `trace.md` changes. Resolve `[AIDEV_TODO]` placeholders only in sections owned by your phase or an earlier phase whose evidence just became available; never touch future-phase sections. Empty list when none.
- `proposed_state_updates` — concrete `sdd-state.yml` changes for your phase only. Artifact registrations target `phases.<phase>.artifacts[]`.
- `blockers_risks_deferrals` — every blocker, accepted risk, or deferral affecting the gate; empty list when none.
- `extensions` — optional phase-specific payload under `extensions.<phase>`; never add new root fields.

If you are blocked on user input, follow the delegated envelope contract **instead of** returning the handoff, after persisting the durable recovery checkpoint required by the specialist question contract.

## Artifact signature

Before returning your handoff, sign your owned artifact with one command — the script owns the mechanical fields and is idempotent on re-runs:

```bash
python3 <agent-dir>/skills/aidev-sdd/scripts/signature-append.py --artifact <owned-artifact.md> \
  --agent <YourAgentName> --assistant <vscode|opencode|copilotcli|claudecode> --model "<model name>"
```

Load `<agent-dir>/skills/aidev-sdd/references/artifact-signature.md` only if you need guidance on the two self-reported fields.

## Contracts

If your invocation context includes `contracts.yml` entries relevant to your phase, treat each listed contract as a non-negotiable requirement. In delegated mode you never edit `contracts.yml`; surface contract gaps or unmappable contracts as blockers in your handoff. Load `<agent-dir>/skills/aidev-sdd/references/contracts-guide.md` only when you must interpret a contract's lifecycle.

## Completion audit

Before returning `completed`:

- your owned artifact exists on disk, has no `[AIDEV_TODO]`/`[PENDING]` placeholders in sections your phase owns
- the envelope `questions` list is empty and no stop reason applies
- every proposed update references concrete values, not placeholders
