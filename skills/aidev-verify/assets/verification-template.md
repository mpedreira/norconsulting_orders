# SDD Verification

## Topic

| Field | Value |
|---|---|
| Topic | example-topic |
| Source requirement | approved-requirement.md |
| Test plan | test-plan.md |
| Coding journal | code.md |
| Trace | trace.md |
| Status | draft |

(approved-requirement.md might reference artifacts that are defined within a framework)


## Verification Summary

Summarize whether the implementation satisfies the approved acceptance criteria, which evidence sources were reviewed, and whether the combined verification/review gate can pass.

## Artifact Index
<Quick-access table of every artifact produced during verification. Include only verification artifacts such as videos, screenshots, logs, scripts, and captured outputs. Do not list repository source files (for example `code.md`, `approved-requirement.md`, `test-plan.md`, or `trace.md`); link those inline in their relevant sections. Give each artifact a short natural-language name, its file type, and a highlighted **Open** link. Keep the same order the artifacts are first referenced below. Write `None` when no artifacts were produced.>

| # | Artifact | Type | Open |
|---|---|---|---|
| 1 | Login redirect recording | Video (.webm) | **[Open](verification_artifacts/videos/verify-login.webm)** |
| 2 | Blocked row visible | Screenshot (.png) | **[Open](verification_artifacts/screenshots/verify-block-10.png)** |
| 3 | Unit test log | Log (.log) | **[Open](verification_artifacts/logs/unit/EVID-TEST-1-unit.log)** |
| 4 | Login VCP script | Script (.py) | **[Open](verification_artifacts/scripts/verify_login.py)** |

## Acceptance Criteria Verification

| AC ID | Acceptance Criterion | Evidence Reviewed | Status | Notes |
|---|---|---|---|---|
| AC-1 | Observable product behavior | EVID-TEST-1, EVID-CODE-1 | pass | Executed evidence proves the expected behavior. |

Each AC row must cite concrete `EVID-*` IDs near the AC. Planned tests or implementation intent alone are not sufficient proof.

## Evidence Reviewed

| Evidence ID | Type | Source | Result | Linked Tests | Linked ACs |
|---|---|---|---|---|---|
| EVID-TEST-1 | test-command | [EVID-TEST-1-unit.log](verification_artifacts/logs/unit/EVID-TEST-1-unit.log) | pass | TEST-1 | AC-1 |
| EVID-CODE-1 | implementation | [code.md](code.md#implementation-evidence) | pass | N/A | AC-1 |

Allowed evidence IDs include `EVID-TEST-N`, `EVID-CODE-N`, `EVID-RUN-N`, and adapter-defined IDs such as `EVID-SPA-N` or `EVID-WSC-N`. In the `Source` column, link each artifact as a filename-only link. Register only verification-produced artifacts in the [Artifact Index](#artifact-index); link repository source files inline.

## Empirical Evidence

| Evidence ID | Artifact | What It Proves | Linked ACs |
|---|---|---|---|
| EVID-RUN-1 | [EVID-RUN-1-command.log](verification_artifacts/logs/EVID-RUN-1-command.log) | Direct verification run completed successfully. | AC-1 |

## SPA Verification Evidence

Write `None` when no SPA verification adapter was used.

| Evidence ID | Scenario / Test | Artifacts | Result | Linked Tests | Linked ACs |
|---|---|---|---|---|---|
| EVID-SPA-1 | user-facing scenario | [verify-login.webm](verification_artifacts/videos/verify-login.webm), [verify-block-10.png](verification_artifacts/screenshots/verify-block-10.png) | pass | TEST-1 | AC-1 |

## WSC Verification Evidence

Write `None` when no WSC/backend verification adapter was used.

| Evidence ID | Command / Test | Log | Result | Linked Tests | Linked ACs |
|---|---|---|---|---|---|
| EVID-WSC-1 | backend test command | [EVID-WSC-1-command.log](verification_artifacts/logs/EVID-WSC-1-command.log) | pass | TEST-1 | AC-1 |

## Command Results

| Evidence ID | Command | Result | Log | Notes |
|---|---|---|---|---|
| EVID-TEST-1 | test command | pass | [EVID-TEST-1-unit.log](verification_artifacts/logs/unit/EVID-TEST-1-unit.log) | Command completed successfully. |

## Adapter Results

| Adapter | Result | Evidence IDs | Notes |
|---|---|---|---|
| technology-adapter | pass | EVID-ADAPTER-1 | Adapter evidence captured. |

## Open Findings

List failing ACs, missing evidence, accepted risks, or deferred scope. 

(In this section you must be extremely critical with your findings, ensuring that all the verification requirements are met.)

## Gate Decision

| Field | Value |
|---|---|
| Gate | spec-verification |
| Decision | pass |
| Review decision | pass |
| Next phase | next non-skipped phase |

## VCP Screenshot Annex

Write `None` when no SPA VCP screenshots were captured. When SPA VCP screenshots exist, embed them here in VCP execution order so reviewers can inspect the visual proof without opening videos.

### VCP1 - user-facing scenario (EVID-SPA-1)

Linked ACs: AC-1

Result: pass

![VCP1 - observable state](verification_artifacts/screenshots/example-1.png)

[example-1.png](verification_artifacts/screenshots/example-1.png) &middot; **[Open](verification_artifacts/screenshots/example-1.png)**

![VCP1 - observable state](verification_artifacts/screenshots/exampe-2.png)

[exampe-2.png](verification_artifacts/screenshots/exampe-2.png) &middot; **[Open](verification_artifacts/screenshots/exampe-2.png)**

Caption: The screenshot shows the expected browser-visible state for this VCP. Supporting video: [verify-login.webm](verification_artifacts/videos/verify-login.webm) &middot; **[Open](verification_artifacts/videos/verify-login.webm)**.

## Review

### Review Summary

Summarize whether the implementation is ready to pass the combined verification/review gate and why.

### Contract Review

| Dimension | Result | Evidence | Notes |
|---|---|---|---|
| Requirement alignment | pass | verification.md | Implementation remains within approved scope. |
| Technical plan alignment | pass | tech-plan.md, code.md | Implementation follows the planned approach, or the active track does not require a tech plan. |
| Test evidence | pass | test-plan.md, verification.md | Evidence covers acceptance criteria. |
| Rules and conventions | pass | AGENTS.md or repository rules | No blocking convention issues. |
| Bugs and edge cases | pass | diff review | No blocking bugs found. |
| Security | pass | security review | No blocking security findings. |
| Traceability | pass | trace.md proposals | Review outcome can be traced through the verification gate. |

### Findings

| Finding ID | Severity | Status | Linked ACs | Location | Description | Required Action |
|---|---|---|---|---|---|---|
| REVIEW-0 | none | closed | All verified ACs | N/A | No review findings. | No action required. |

### PR Publication

| Field | Value |
|---|---|
| Published | no |
| Review event | not-applicable |
| Notes | Local review only. |

### Combined Gate Decision

| Field | Value |
|---|---|
| Gate | spec-verification |
| Review decision | pass |
| Blocking findings | 0 |
| Combined decision | pass |
| Next phase | next non-skipped phase |

## PR Delivery

<!-- Written by AIDevVerifier Phase 3 (PR delivery decision), after the Review section. Decision is one of: in_review_wait | in_review_handoff | ignore_draft | n/a (no PR / local-only). Resulting PR status is one of: in-review | draft | n/a. Remote check summary applies only when the decision is in_review_wait; otherwise use "not-applicable". -->

| Field | Value |
|---|---|
| PR delivery decision | n/a |
| Resulting PR status | n/a |
| PR link(s) | n/a |
| Remote check summary | not-applicable |
| Notes | No PR delivered. |
