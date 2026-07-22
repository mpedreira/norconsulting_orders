# Retro spec-consolidation handoff

This reference defines the required `extensions.retro` payload for an `AIDevRetro` handoff. The orchestrator pastes the YAML shape below into the invocation's `{{REQUIRED_HANDOFF}}` together with the core handoff shape.

Retro writes the canonical specs and their changelog itself (the `specs/{domain}/{spec-name}/spec.md` package plus its `changes/` registry entry and per-session note), derived from the immutable session draft, which it never modifies. Because it cannot write `sdd-state.yml`, the handoff **reports** what it wrote and **proposes** the `specs[].path` repoint via `proposed_state_updates`, so the orchestrator can close the session without rediscovering the canonical spec.

```yaml
extensions:
  retro:
    closure_decision: "complete"   # complete | complete-with-follow-ups | reopen
    spec_consolidations:           # one per consolidated spec; [] when none
      - spec: "task-management/assign-tasks-by-email"   # {domain}/{spec-name}
        change_type: "created"     # created | updated | deleted
        version: "1.0.0"           # new spec version (previous → null on created)
        previous_version: null
        canonical_path: ".aicontext/deliverables/sdd/specs/task-management/assign-tasks-by-email/spec.md"
        changelog_paths:           # registry + per-session note retro wrote
          registry: ".aicontext/deliverables/sdd/specs/task-management/assign-tasks-by-email/changes/changes.json"
          note: ".aicontext/deliverables/sdd/specs/task-management/assign-tasks-by-email/changes/20260622-assign-tasks-by-email.md"
        summary: "Consolidated email task-assignment behavior with AC-1..AC-8."
    compounding_ledger:            # durable knowledge written to product docs; [] when none
      - target: "repos/spa-todoapp/ARCHITECTURE.md"
        section: "Constraints & Gotchas"
        status: "applied"          # applied | skipped-duplicate | kept-local
    publications:
      - status: "pushed"           # pushed | no-changes | blocked
        repository: "repos/spa-todoapp"
        branch: "feature/assign-tasks-by-email"
        commit: "d4e5f6a"
        reason: "Committed and pushed applied ARCHITECTURE.md guidance."
```
