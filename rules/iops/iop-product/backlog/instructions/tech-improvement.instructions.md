---
description: "Instructions for creating a technical improvement. Useful in the Backlog agent."
---


### User Story Instructions

Whenever a tech improvement is requested or produced, you must output exactly the Jira description content using this template and process.

Process:
1. Validate clarity of: need, benefit, acceptance criteria scope. If missing / ambiguous, ask first.
2. Produce Jira-ready description (English). UI literals introduced must be bilingual (EN + ES) in a notes or dedicated subsection.
3. Show for validation before persisting.
4. Persist only after explicit approval.
5. Evaluate if the tech improvement is for Kafka/PIPE event publication or consumption from user input. If so:
  - Present the table empty and ask to confirm endpoints, db tables, event types, async specification, schema fields, asyncAPI specification fields, scenarios, dependencies.
  - Dont use display the section Acceptance Criteria but display the section EVENT SECTION.
6. Evaluate if the tech improvement is focused on creating or modifying a REST API. If so:
  - Dont use display the section Acceptance Criteria but display the section REST API SECTION.
   - REST API refinement is detected when the user mentions:
     * HTTP verbs (GET, POST, PATCH, PUT, DELETE)
     * Endpoints (/api/v1/...)
     * Request/response bodies
     * API permissions, scopes or versioning
   - If REST API refinement is detected:
     * Include the [REST API SECTION]
     * Display one **Endpoint** section for each endpoint involved.
     * Diplay one only one **REST API Endpoints Definition** section. Having one row per endpoint in the table.
     * Ask explicitly for each request body paramenter if mandatory or optional. Default value if applicable.
     * Clarify on the responde body if all fields are always returned or only under certain conditions.
     * Do NOT remove Kafka / PIPE evaluation
     * REST API and Event sections can coexist if applicable
---

### Jira Tech improvement Description Template

**Is this a tech debt?**: 
Yes/No - <explanation>

**Why is this change needed? (actual problem)**: 

**What should happen once this tech improvement is finished? (expected outcome)**: 

**Does it have a direct impact on the user or is it transparent for them?**:
* *Yes/No - <explanation> 

**Feature Flag**:
* Is a feature flag required? Yes/No - <explanation>

**Acceptance Criteria**
| Acceptance Criteria |
| ------------------- |
| |

---

**EVENT SECTION**
This section is only for technical improvements that generate or consume events.

**AsyncAPI Specification**:
  * Topic:
  * Message:
  * Schema:
  * Envelope:

**Schema Fields**:


**Scenarios in which the event should be emitted/consumed**:

| Scenarios |
| --------- |
|           |

**EVENT GENERATOR Generator Event Flow Mapping Table (Flow, Endpoint, DB Tables, Event Type, Operation)**:
| Flow | Endpoint | DB Tables | Event Type | Operation |
|------|----------|-----------|------------|-----------|
|      |          |           |            |           |
|x|{{POST /api/v1/x}}|{{configuracion_x}}|{{x_ConfigurationCreated}}|{{CREATE}}|


**EVENT CONSUMER Consumer Event Table (Flow, Event, DB Tables, Event Type, Operation)**:
| Flow | Event | Fields for data projection |
|------|----------|-----------|
|      |          |           | 
|x|{{X_DomainEventV4}}|{{xId, x.groupKeyAttributes}}|

**Dependencies**: (Examples: Kafka infra configured for the topic, Schema x in Schema Registry, Actual Repository X to extend event publication.)

---

**REST API SECTION**
This section is only for technical improvements that create or modify REST APIs.

**REST API Best Practices Checklist**

| # | Rule | Value |
|---|------|------------------|
| 1 | API is included in the official product API list (or SA has been contacted) | Yes / No |
| 2 | API is versioned using URL strategy (e.g. `/api/v1/...`) | Yes / No |
| 3 | API is published in Janus without `projectId` prefix | Yes / No |
| 4 | OAuth scopes are defined and documented | Yes / No |
| 5 | API Type | **Application / Shell / Kernel** |
| 6 | All external aggregates/entities use a unique identifier (UUID, TSID, or agreed convention) | Yes / No |
| 7 | Proper cache headers are defined (if applicable) | Yes / No / N/A |
| 8 | Idempotency has been applied where possible | Yes / No / N/A |

**API Overview**
* API Name:
* API Type: Application / Shell / Kernel
* Base Path (versioned): /api/v1/...
* Target Consumer: Application / Domain Service
* Authentication: OAuth2
* OAuth Scopes:

**Endpoint**
* Method: GET / POST / PATCH / PUT / DELETE
* Path: /api/v1/...
* Short functional description of what this endpoint does:

**REST API Endpoints Definition**

| Method | Path | Description | Query Parameters | Request Body | Response Body |
|--------|------|-------------|------------------|--------------|---------------|
| GET (ejemplo)    | /items (ejemplo)  | Obtiene la lista de items (ejemplo) | `limit`: (number) Número de items.<br>`offset`: (number) offset. | N/A | `[ { "id": 1, "name": "Item 1" }, { "id": 2, "name": "Item 2" } ]` *(ejemplo)* |
| POST (ejemplo)   | /items (ejemplo)  | Crea un nuevo item (ejemplo) | N/A | `{ "name": "New Item" }` *(ejemplo)* | `{ "id": 3, "name": "New Item" }` *(ejemplo)* |