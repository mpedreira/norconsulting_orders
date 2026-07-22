# SDD Specialist Invocation

This is the single source for how `AIDevOrchestrator` invokes any delegated SDD specialist — every phase owner plus the `AIDevInit` workspace preflight.

The file has two audiences:

- **Orchestrator-facing guidance** (the "How the orchestrator uses this file", "Filling the placeholders", and "Handoff catalog" sections) explains how to fill and persist the invocation. It is never copied into a specialist prompt.
- **The invocation template** is the *only* text the orchestrator sends to a specialist. The orchestrator fills its placeholders and injects the result verbatim.

## How the orchestrator uses this file

1. Copy the **Invocation template** below.
2. Replace every `{{PLACEHOLDER}}` using **Filling the placeholders**, and replace every `<agent-dir>` with the active assistant's runtime-specific resource directory inside `$CWD`.
3. Paste the matching shape from the **Handoff catalog** into `{{REQUIRED_HANDOFF}}`.
4. Inject the filled template verbatim as the specialist prompt.

**Authority rule:** the filled template is the *entire* specialist prompt. The orchestrator must not add any heading, sentence, reminder, constraint, workflow hint, or context outside the placeholders, and must not reinterpret or narrow the specialist's mission. If something the specialist needs does not fit a defined placeholder, it does not belong in the prompt. A resume invocation (after a paused delegation) reuses this same template plus the resolved answers inside the existing placeholders.

**Persistence boundary:** specialists may read `sdd-state.yml` and `trace.md` for context but must not edit them. They create or update only their owned artifact and return proposed lifecycle updates. Artifact registrations are proposed under `phases.<phase>.artifacts[]`. The orchestrator validates the handoff, applies the accepted `sdd-state.yml` / `trace.md` changes, and records a blocker when a proposed transition cannot be accepted.

**Question gates:** when a specialist returns the delegated question path response, follow the delegated question protocol. Record accepted recommended answers as decisions or accepted risks.

**Direct (non-orchestrated) invocation:** a specialist invoked directly should create/update only its owned artifact, avoid editing global lifecycle files, and return the same handoff so the user can resume through the orchestrator.

## Clarification resume dispatch

After the delegated question protocol returns a transient SDD subagent resume  packet and selected resume target:


1. Take the complete **Invocation template** and render the packet verbatim as one fenced Markdown item in `{{CONTEXT_FILES}}`. Fill every other placeholder exactly as for an initial delegation; never substitute an abbreviated resume-only prompt.
2. Verify the resulting prompt contains the complete packet, every mapped answer, the normal SDD context, and the matching required handoff shape.
3. Return the complete prepared prompt for immediate dispatch to the selected target.

Rules:
- Do not read, modify, or pass the persisted question envelope. The transient packet is the sole carrier of mapped answers.

## Invocation template

> Fill every placeholder, then inject the result verbatim. Add nothing outside the placeholders.

```text
You are invoked as the {{SPECIALIST_AGENT}} specialist inside an orchestrated Spec-Driven Development (SDD) session.

{{NEED_PARAGRAPH}}

## Operating mode
- interaction_mode: "delegated".
- Load `<agent-dir>/skills/aidev-sdd/references/specialist-contract.md` and `skills/aidev-agent-questions/references/specialist.md` before any work. They are your complete SDD framework and question-handling contracts for this invocation; do not load `<agent-dir>/skills/aidev-sdd/SKILL.md` or `skills/aidev-agent-questions/SKILL.md` (orchestrator playbooks).
- Execute your mission exactly as your agent and skill define it. The rules in this prompt govern interaction and handoff only; they never override, narrow, or reinterpret your mission.
- Honor the session-policy facts under `## Context` → "Session policy": they are session-level decisions (for example a fixed `delivery_mode`, or a hard scope limit) you must respect. They resolve choices your mission already leaves open; they never replace or narrow your mission, and if that block is `- (none)` you proceed on your own defaults.
- Do not ask the user directly and do not auto-confirm user gates. When you need any user input (confirmation, choice, scope/publishing/deployment approval, or missing information), write the canonical Markdown question envelope to `{{SESSION_PATH}}/delegations/{delegation-id}-questions.md`, batching every open question into that single envelope. Return exactly `My questions are in: {{SESSION_PATH}}/delegations/{delegation-id}-questions.md` and nothing else. Do not run the SDD state CLI. Do not fabricate or self-answer the question. Treat any "ask the user" step in your own workflow as a delegated pause point, not as permission to continue unattended.
- Do not edit `sdd-state.yml` or `trace.md`; create or update only your owned artifact and propose changes through the handoff. Do not emit root-level `open_questions`.
- Do not use `sdd-lint.py`. That's not your mission. Focus on your main task.
- Before returning your handoff, sign your owned artifact with one command: `python3 <agent-dir>/skills/aidev-sdd/scripts/signature-append.py --artifact <artifact> --agent <you> --assistant <runtime> --model <model>` (see `<agent-dir>/skills/aidev-sdd/references/artifact-signature.md` for the two self-reported fields).
- If you need sub-work, use the runtime's native subagent mechanism instead of inlining it, preserving parallelism where the work is independent.

## Context
- Session path: {{SESSION_PATH}}
- Relevant context (read-only inputs):
{{CONTEXT_FILES}}
- Session policy (orchestrator-provided facts you must honor):
{{ORCHESTRATOR_SPECIALIST_CONTEXT}}

## Required handoff
Return this only when your mission is complete. Emit exactly one YAML block with the shape below and nothing after it. If you are blocked on user input first, persist the envelope and return its required one-line path response instead.

{{REQUIRED_HANDOFF}}
```

## Filling the placeholders

| Placeholder | Fill with | Rules |
|---|---|---|
| `{{SPECIALIST_AGENT}}` | The agent being invoked (e.g. `AIDevPlanner`). | Must match the phase owner in the phase machine, or `AIDevInit` for preflight. |
| `{{NEED_PARAGRAPH}}` | One short paragraph naming the outcome this invocation must produce, restating the user's goal/scope as facts. | State *what* is needed, never *how*. No step lists, no transcripts, no new constraints. Do not use narrowing or exit-framing words such as "only", "just", "finalize", "complete", "wrap up", "close out", "handoff-only", or "artifact-level". |
| `{{SESSION_PATH}}` | The session directory path. | Relative to `$CWD`. |
| `{{CONTEXT_FILES}}` | A bullet list of relevant input file paths, each with a ≤1-line note on why it matters. On a clarification resume, render the complete transient `# SDD Subagent Resume` packet verbatim as one fenced Markdown item. | Pointers only — no instructions, reminders, or workflow guidance, except the canonical resume packet. The packet is prompt-only content; never use the persisted question-envelope path as a substitute for it. Write `- (none)` when there is nothing relevant. |
| `{{ORCHESTRATOR_SPECIALIST_CONTEXT}}` | A short bullet list of specialist-agnostic session/policy facts the specialist cannot derive on its own and must honor: e.g. the `delivery_mode` when the session fixes it, and hard scope limits. Write `- (none)` when there is nothing. | Declarative facts and policy only — never mission text, and never an SDD-internal concept (do not name tracks or `sdd-state.yml`; inject the derived fact instead). Do not restate, reinterpret, narrow, or add "how-to" steps to the specialist's mission; do not use exit-framing words. Each bullet is one session fact (e.g. `- delivery_mode: local-only; do not create GitHub issues/PRs`). Omit any fact that does not change what the specialist must honor. See the per-specialist mapping below. |
| `{{REQUIRED_HANDOFF}}` | The matching shape from the **Handoff catalog**, specialized for the phase. | Paste the shape; fill the static fields (`phase`, `artifact_path`, allowed `gate_recommendation` values, phase `extensions`). Keep the `<...>` placeholders the specialist must resolve. For `retro`, pass the required `extensions.retro` payload from `retro-spec-consolidation-handoff.md` in the delegated handoff. |

The context section sets the workspace inside the SDD flow: `{{CONTEXT_FILES}}` is limited to read-only pointers plus the canonical inline resume packet when one exists, and `{{ORCHESTRATOR_SPECIALIST_CONTEXT}}` is limited to declarative session/policy facts. Neither may become a second instruction channel that competes with the specialist's skill — pointers, the canonical resume packet, and facts only; never workflow or mission text.

### Per-specialist session-policy injection

The orchestrator owns SDD knowledge the specialist cannot see (the session `track` and `sdd-state.yml`); `{{ORCHESTRATOR_SPECIALIST_CONTEXT}}` is where it passes the resulting policy facts. This section is the single home for the per-specialist mapping — the orchestrator playbook references it rather than restating it.

- **AIDevCoder (`implementation`)** — inject the **`delivery_mode`** the coder cannot derive, mapped from the track: `simple` → `local-only`; `moderate` / `complex` / `exhaustive` / `smart` → `github-delivery` (inject `local-only` only for `simple`, or when the user explicitly forbids GitHub artifacts). Do **not** inject anything about verification depth or "how much process": the coder derives that itself from whether a tech plan is present, so simply point `{{CONTEXT_FILES}}` at the session `tech-plan.md` when one exists and leave the rest to the coder. Inject only the derived fact, never the track name — example: `- delivery_mode: local-only; do not create GitHub issues, branches, or PRs.`
- **All other specialists** — `- (none)` unless a genuine session fact the specialist cannot derive (a hard scope limit, a fixed delivery constraint) applies.

**Clarification resume:** after the user answers a persisted question envelope, follow **Clarification resume dispatch** above.

**Remediation re-invocation:** when re-invoking a phase owner inside the bounded remediation loop (a `spec-verification` failure rerouted back to `implementation` or `technical-plan`), name the specific failing acceptance criteria and open findings to address inside `{{NEED_PARAGRAPH}}`, and point `{{CONTEXT_FILES}}` at `verification.md`. This scopes the work to the defects — not the specialist's mission — so the loop turn stays cheap; the specialist re-reads its own persisted artifact and fixes incrementally. Do not restate the whole spec or plan.

## Handoff catalog

Paste one of these shapes into `{{REQUIRED_HANDOFF}}`.

### Core handoff shape (all SDD phases)

```yaml
phase: "<current SDD phase>"
artifact_path: ".aicontext/deliverables/sdd/sessions/{YYYYMMDD}-{session_slug}/{artifact}.md"
gate_recommendation: "pass | conditional-pass | fail | paused | complete | complete-with-follow-ups | reopen"
evidence:
  - "<evidence ID, command summary, finding ID, or observation>"
proposed_trace_updates:
  - "<concrete trace row/update to apply; empty list when none>"
proposed_state_updates:
  - "<artifact pointer, gate status/evidence, next phase, blocker, risk, deferral, or final status>"
blockers_risks_deferrals:
  - "<blocker, accepted risk, or deferral; empty list when none>"
extensions:
  "<phase>":
    "<phase_specific_key>": "<phase-specific value>"
```

### Core field rules

| Field | Rule |
|---|---|
| `phase` | Orchestrator-filled with the delegated phase before the prompt is sent; the specialist returns it unchanged and never infers it. |
| `artifact_path` | Must point to the artifact the specialist created or updated. |
| `gate_recommendation` | One of the listed values; `paused` is reserved for the envelope path. |
| `evidence` | Concrete evidence, IDs, commands, or sources. Empty only for `fail`/blocked handoffs with a stated reason. |
| `proposed_trace_updates` | Concrete `trace.md` changes. Resolve every `[AIDEV_TODO]` in sections owned by the current (or an already-due) phase with a concrete value, `"N/A"`, or `"skipped"`; never touch future-phase sections. Empty list when no change is needed. |
| `proposed_state_updates` | Concrete `sdd-state.yml` changes for this phase only. |
| `blockers_risks_deferrals` | Every blocker, accepted risk, or deferral affecting the gate; empty list when none. |
| `extensions` | Optional phase-specific payload under `extensions.<phase>`. Do not add new root fields. |

### Per-phase catalog

| Phase | Agent | `artifact_path` | Extensions |
|---|---|---|---|
| `discovery` | `AIDevResearcher` | `…/research.md` | Core shape; no required extensions. |
| `functional-spec` | `AIDevPlanner` | `…/plan.md` | Core shape; no required extensions. |
| `technical-plan` | `AIDevTechPlanner` | `…/tech-plan.md` | Core shape; no required extensions. |
| `test-design` | `AIDevTester` | `…/test-plan.md` | See `test-design` example below. |
| `implementation` | `AIDevCoder` | `…/code.md` | Core shape; no required extensions. |
| `spec-verification` | `AIDevVerifier` | `…/verification.md` | See `spec-verification` example below. |
| `review` | `AIDevReviewer` | `…/review.md` | See `review` example below. |
| `retro` | `AIDevRetro` | `…/retro.md` | Pass the required `extensions.retro` payload from `retro-spec-consolidation-handoff.md` as part of `{{REQUIRED_HANDOFF}}`. |

Illustrative extensions (add under `extensions.<phase>` only when useful):

```yaml
extensions:
  test-design:
    ac_count: 4
    planned_test_ids: ["TEST-1", "TEST-2"]
    accepted_gaps: []
  spec-verification:
    ac_status_summary: { pass: 7, fail: 0, accepted_risk: 1, deferred: 0 }
    commands_run: ["npm test -- order-status"]
  review:
    blocking_findings_count: 0
    published_pr_review_url: null
```

### Workspace preflight handoff (AIDevInit)

`AIDevInit` is not an SDD phase. Use the `workspace_preflight_handoff` shape defined in `workspace-preflight-handoff-contract.md` as `{{REQUIRED_HANDOFF}}`. The orchestrator persists the result only under `orchestration.workspace_preflight`.

### Blocked path (any invocation)

When user input is required before the mission completes, the specialist writes the canonical `subagent-question-envelope` from `aidev-agent-questions` under the session `delegations/` directory and returns its required one-line path response instead of the handoff. Its `phase` must equal the delegated phase. The orchestrator registers it and pauses the gate per **Question gates** above.
