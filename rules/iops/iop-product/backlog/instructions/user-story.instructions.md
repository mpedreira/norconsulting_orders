---
description: "Instructions for creating a User Story. Useful in the Backlog agent."
---

### User Story Instructions

Whenever a user story is requested or produced, you must output exactly the Jira description content using this template and process.

Process:
1. Validate clarity of: user role, need, benefit, acceptance criteria scope, observability, feature flag. If missing / ambiguous, ask first.
2. Produce Jira-ready description (English). UI literals introduced must be bilingual (EN + ES) in a notes or dedicated subsection.
3. Show for validation before persisting.
4. Persist only after explicit approval.

---
### Jira User Story Description Template

---
**[Concise descriptive title]**

**As a** [user type], **I want** [need] **so that** [benefit].

---

**Acceptance Criteria**

| Acceptance Criteria |
| -- |
| Criterion 1 (clear, testable) |
| Criterion 2 |
| Criterion 3 |

---

**Scenarios**

| Scenarios |
| -- |
| **Scenario name** |
| **Given** [initial condition], **When** [action], **Then** [expected result]. |
| **Another scenario** |
| **Given** ..., **When** ..., **Then** ... |

---

**Observability**

* What to measure? Functionally. What's needed in terms of business. No technical details. If none, state explicitly.
* If not clear / not inferable: must ask before generating.

---

**Feature Flag**

* Needed? Where applied (FE, iOS, BE)? Default state prod? What should hide/disable when off? If none, state explicitly.
* If unclear / not inferable: must ask before generating.

---

**Figma / Designs**

* [Placeholder: add design links here if available]
* Do NOT remove if empty.

---

**Additional Notes (if any)**

* Technical considerations
* Dependencies
* Impact
* UI literals (EN / ES) if introduced by this story.

---
### Additional Rules
- Acceptance Criteria: single-column table, each row one criterion.
- Scenarios: single-column table, title row + G/W/T row pattern per scenario.
- Always include Observability and Feature Flag sections (even if "Not applicable").
- If user role not provided, default to "user".
