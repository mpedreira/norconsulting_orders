# Orchestrator Question Contract

## Classify the specialist response

A delegated specialist returns exactly one of these outcomes:

- A normal SDD handoff defined by `specialist-invocation`.
- `My questions are in: {path}`, the delegated question response.

For the delegated question response, follow the remaining sections of this contract. Do not treat answered recommendations as a normal handoff: continue the original specialist invocation when the runtime supports it, and require that specialist to return a normal handoff before the phase can advance. Selecting the same custom-agent type in a new invocation is permitted only as the recovery path defined below.

## Priority and SDD lifecycle

Before workspace preflight, gate validation, phase routing, or any new specialist invocation, inspect `orchestration.pending_delegation`. When it is non-null, complete this protocol first. Do not advance, validate, or route another phase while the delegation is pending.

When a specialist returns `My questions are in: {path}`:

1. Read the persisted envelope and verify that its path is within the active session's `delegations/` directory.
2. Validate its identity and blocking content: stable delegation ID, delegated specialist, current owning phase, `needs_user_input` status, paused gate recommendation, and at least one declared question.
3. For SDD, run the `delegation-set` state operation. It atomically records `pending_delegation`, blocks the current phase, pauses its gate, and records the question round. Specialists never run the SDD CLI or edit SDD state.
4. Immediately run the `status` state operation and verify that `pending_delegation` names the returned specialist, the current phase is `blocked`, and its gate is `paused`.

Registration is a hard precondition to user interaction: do not perform the question until both steps succeed. If registration or verification fails, report the state error and do not present the envelope. A `status` result with `unregistered_question_envelopes` is likewise a stop signal: register the returned envelope before asking any question.

Do not resolve a pending delegation until every blocking question has a concrete answer and the orchestrator has either a valid native continuation target or confirmation that native continuation is unavailable or invalid and a recovery instance can be launched.

## Present questions

1. Preserve the envelope's question order.
2. Show each question's `Context`, plus `Progress` when decision-relevant, before or alongside its question. Include declared options, the recommendation, and freeform availability so the user can decide without workspace artifacts or prior conversation.
3. Ask only the envelope's declared questions through the host native question mechanism. Do not add synthetic prompts such as “continue?” or “resume after this?”.

## Map answers

- Treat native structured selections, freeform values, and user prose as valid answers.
- If the user accepts recommendations, map each question to its sole recommended option. Ask normally when a blocking question has no recommendation.
- Map every answer to its stable question ID. Keep an unanswered question distinct from an explicit `none` or freeform answer.
- User answers authorize continuing the original specialist invocation, or launching a recovery instance only when native continuation is unavailable or invalid. They do not authorize the orchestrator to perform specialist work inline or bypass later user gates.

## Resume the delegation

Once every blocking question has a concrete answer:

1. Build the canonical transient `# SDD Subagent Resume` packet from [../assets/subagent-resume-packet.md](../assets/subagent-resume-packet.md), combining its identity and resume sections with the envelope's original questions, checkpoint, and resume contract .
2. Select the original invocation as the resume target when native continuation is supported and valid. Select a recovery instance of the same specialist only when native continuation is unsupported or invalid.
3. Confirm the selected target can be invoked immediately. If neither continuation nor recovery is available, report that runtime blocker and do not resolve the delegation.
4. Give the packet and selected target to the active workflow's specialist.
5. If prompt preparation fails or any mapped answer is absent, keep the delegation pending and report the contract failure; do not resolve or delete the envelope.
6. Resolve the delegation immediately before dispatch.
7. Immediately dispatch the already-prepared delegation prompt to the selected target.

The resume packet is handoff context, not a persisted artifact. The resumed specialist applies durable decisions to its owned artifact.

## Failure and subsequent rounds

- If the envelope is missing, malformed, outside the session delegation directory, or inconsistent with the current SDD phase/delegation, do not register or present it. Treat it as a specialist contract failure and request a corrected envelope.
- If a user cancels, leaves a question unanswered, or supplies an unusable answer, keep the delegation pending and ask only the unresolved declared question again. Do not invent an answer or force a recommendation.
- If native continuation fails, use checkpoint-based recovery. Report a runtime blocker and keep the delegation pending without resolving or deleting the envelope only when a recovery instance also cannot be launched or its checkpoint is invalid.
- A resumed specialist that returns another envelope begins a new clarification round. Register and handle it independently; never merge answers across rounds.
- A normal handoff while a pending delegation remains is a contract failure. Do not accept it or advance the phase.
