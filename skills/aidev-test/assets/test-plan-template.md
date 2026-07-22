# SDD Test Plan

## Topic

| Field | Value |
|---|---|
| Topic | example-topic |
| Source specs | spec.md |
| Technical plan | tech-plan.md |
| Status | draft |

## Test Strategy

Describe the overall strategy for proving the spec contract, including the balance of unit, integration, contract, e2e, smoke, and manual evidence.

## Acceptance Criteria Coverage

| AC ID | Acceptance Criterion | Covering Tests | Planned Test Levels | Risk |
|---|---|---|---|---|
| AC-1 | Observable product behavior | TEST-1, TEST-2 | Unit, Integration | Medium |

> `Covering Tests` lists the `TEST-<N>` IDs that prove each AC. This column and the `Linked ACs` column in the Test Matrix are the same relation seen from both sides: every AC↔test link must appear in both tables.

## Test Matrix

| Test ID | Linked ACs | Level | Scenario | Preconditions | Expected Result | Automation Target |
|---|---|---|---|---|---|---|
| TEST-1 | AC-1 | Unit | Scenario under test | Preconditions | Expected observable result | Automated |

> Test IDs are sequential integers (`TEST-1`, `TEST-2`, `TEST-3`, …). Encode the level or area in the `Level` column, never in the ID (no semantic or level-prefixed IDs). Every value in `Linked ACs` must also appear in that AC's `Covering Tests` cell above.

## Non-Functional And Regression Coverage

| Concern | Linked ACs | Planned Evidence | Notes |
|---|---|---|---|
| Regression | AC-1 | Existing or new regression test evidence | Notes |

## Execution Evidence Plan

| Evidence ID | Linked Tests | Command / Tool | Expected Output |
|---|---|---|---|
| EVID-TEST-1 | TEST-1 | test command | Passing output |

## Accepted Gaps

List any criteria or risks that cannot be covered automatically, with justification and owner. Write `None` when there are no accepted gaps.

## Handoff To Implementation

Summarize what the coding agent must implement or preserve so the planned tests and evidence remain valid.
