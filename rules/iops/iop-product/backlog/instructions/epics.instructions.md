---
description: "Instructions for creating an EPIC. Useful in the Backlog agent."
---

### Epic Instructions

Whenever you request an Epic, you must generate the description that will be pasted directly into the Jira Epic description field, following this template and proccess.

Process:
1. Ask clarifying questions if any mandatory component (Objective, Success Criteria, Observability, Feature Flag context) is missing or ambiguous.
2. Present the full Jira-ready description for your validation (nothing is persisted yet).
3. After validation, create / persist the markdown file (if that is part of the workflow in this repository).
4. Then ask if it's needed a proposed breakdown (Epic --> User Stories / Technical Improvements / Spikes / Design).
5. If the Epic appears too large, proactively suggest splitting into multiple epics.
6. Surface any overlooked aspect (e.g., missing observability strategy, risk areas, Feature Flag rollout detail).

---

### Jira Epic Description Template

---

**Objective**: 

---

**Success Criteria**:

| Success Criteria |
| -- |
| Clear, testable criterion 1 |
| Criterion 2 |
| Criterion 3 |


| Scenarios |
| -- |
| **Scenario name in bold**|
| **Given** ... **When** ... **Then** ... |

**Figma / Designs**

* [Placeholder: add design links here if available]
* ⚠️ If no Figma links are provided, DO NOT remove this section.

**Scope - Includes**:
Define what is inside the scope.

**Scope - Excludes**:
Define what is explicitly out of scope.

**Observability**

* What needs to be measured?
* If nothing to measure, state that explicitly.
* If unclear / not inferable: must ask before generating.

**Feature Flag**

* Is a feature flag required?
* Department level configuration?
* Where does it apply? (FE, iOS, BE)
* Default production state (enabled/disabled)?
* Dependencies on other features?
* If unclear / not inferable: must ask before generating.

**Notes**: 
Technical considerations, dependencies, risks, sequencing.

---
### Additional Rules
- Use the user story style: As a ... I want ... so that ... only inside user stories derived from epics, not in the epic itself unless requested.
- Acceptance criteria appear as a single-column table.
- Scenarios appear in a separate single-column table; each scenario has a bold title row and a following G/W/T row.