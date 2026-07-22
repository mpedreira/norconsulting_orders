---
name: aidev-agent-questions
description: Question, pause, and resume protocol for AIDev specialists and orchestrators.
---

# AI Dev Questions

Load exactly one role contract before handling a question flow:

| Role | Load |
|---|---|
| Specialist | [references/specialist.md](references/specialist.md) |
| Orchestrator | [references/orchestrator.md](references/orchestrator.md) |

The specialist contract owns immutable envelope creation, pause conditions, and safe resumption. The orchestrator contract owns question presentation, answer mapping, transient resume-packet construction, and resume-target selection. A workflow-specific invocation contract owns embedding that packet in its delegation prompt. The SDD skill owns SDD state transitions and CLI use.

## Resources

| Asset | Purpose |
|---|---|
| [assets/subagent-question-envelope.md](assets/subagent-question-envelope.md) | Canonical immutable persisted question-envelope template. |
| [assets/subagent-resume-packet.md](assets/subagent-resume-packet.md) | Canonical transient resume-packet template; rendered into a prepared delegation prompt and never persisted in `delegations/`. |
| [references/specialist.md](references/specialist.md) | Complete specialist contract. |
| [references/orchestrator.md](references/orchestrator.md) | Complete orchestrator contract. |
