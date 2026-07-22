---
description: Specific AsyncAPI design standards for IOP Product, complementing the base AsyncAPI rules.
applyTo: "**/asyncapi.yml,**/*.avsc"
---
# AsyncAPI IOP Product Rules

This document outlines the **mandatory** rules and best practices for defining AsyncAPI specifications specifically for **IOP Product**.
These rules **complement** the base `async-api-rules.md`. If a rule here conflicts with the base rules, **this document takes precedence** for IOP Product projects.

## 1. IOP Specific Overrides & Conventions

### 1.1. Platform Group
*   The `platformgroup` segment in topic names **MUST** always be `iop`.

### 1.2. Topic Naming
Topics must follow this strict hierarchy, using the standard variables.

**Format:**
`iop.${tenantId}.${environment}.[projectKey].[entity].[visibility][.custom-suffix].version`

**Segments:**
*   `iop`: Fixed platform group.
*   `${tenantId}`: Variable for tenant.
*   `${environment}`: Variable for environment.
*   `projectKey`: The identifier of the project/service (replaces domain). The value is the part of bounded context service project key after mic-, for example, if the project is mic-icdmnegord, the key is icdmnegord.
*   `entity`: The name of the Business Entity (DDD Aggregate) in **kebab-case**.
*   `visibility`: `public` or `private`.
*   `custom-suffix`: (Optional) Additional qualifier (e.g., `unified`).
*   `version`: `v{major}` (e.g., `v1`).

**Example:**
`iop.${tenantId}.${environment}.icdmnegord.order.public.unified.v1`

### 1.3. Examples
*   **Avro Schemas**: **ALWAYS** provide examples inside the `doc` property of the Avro schema fields.

**Example (Avro):**
```json
{
    "name": "label_id",
    "type": "int",
    "doc": "Id of the Label. Example: 5085"
}
```

### 1.4. Channel Parameters
Channels **MUST** define `tenant` and `env` parameters referencing reusable components.

**Usage in Channel:**
```yaml
channels:
  iop.${tenantId}.${environment}.[projectKey].[entity].[visibility].v1:
    parameters:
      tenantId:
        $ref: '#/components/parameters/tenantId'
      environment:
        $ref: '#/components/parameters/environment'
```

**Component Definition:**
```yaml
components:
  parameters:
    tenantId:
      description: The tenant identifier.
      schema:
        type: string
        enum: [global, za, ... ]
    environment:
      description: The environment identifier.
      schema:
        type: string
        enum: [des, pre, pro]
```

### 1.5. Common Headers
Messages **MUST** include the `CommonHeaders` trait injected by the Amiga framework.

**Trait Definition:**
```yaml
components:
  messageTraits:
    CommonHeaders:
      headers:
        type: object
        properties:
          itx_message_id:
            type: string
          itx_publication_timestamp:
            type: string
          itx_producer_id:
            type: string            
          itx_topic:
            type: string
          itx_envelope_id:
            type: string
          event:
            type: string
          idempotency_id:
            type: string
          entity_version:
            type: string
```

**Usage in Message:**
```yaml
messages:
  LabelCreatedV1:
    traits:
      - $ref: '#/components/messageTraits/CommonHeaders'
```


## 2. Naming Conventions

### 2.1. OperationId
Every operation (`publish`) **MUST** have a unique `operationId`.

*   **Format**: `verbNoun[Qualifier]` in **camelCase**.
*   **Rules**:
    *   Start with a verb reflecting the intent (e.g., `publish`, `notify`, `consume`).
    *   Follow with the Noun (Entity).
    *   **Do not** use HTTP verbs (get, post).
    *   **Do not** include transport terms (Kafka, Topic).
    *   **Do not** use special characters.

**Examples:** `publishOrderCreated`, `notifyShipmentStatus`

### 2.2. Subject Naming (Schema Registry)
**Format:**
`iop.[projectKey].[entity][.custom-suffix].version-type`

**Segments:**
*   `projectKey`: The identifier of the project/service (replaces domain).
*   `entity`: The name of the Business Entity.
*   `custom-suffix`: (Optional) Additional qualifier, e.g., `data` for unified events.
*   `version`: Versions must be set as vN (e.g., v1 or v2) where N is a sequence number of the topic version. A business requirement can force an entity change, so it is possible, although not recommended, to make a non-compatible schema change. In this case, you must create a new topic by increasing the version number and starting a client migration to use this new version.
*   `type`: Always use `-value` for event payloads.

**Example:** `iop.icdmnegord.order.data.v1-value`

### 2.3. Namespace Naming (Avro)
**Format:**
`com.inditex.<projectkey>.<entity>.<custom_suffix>.<version>`

**Example:** `com.inditex.icdmnegord.order.data.v1`

## 3. Unified Event Pattern

IOP Product follows a **Unified Event** approach:

*   **Single Schema per Entity**: Each domain entity has **ONE** event schema (e.g., `OrderEvent`) that contains the **full aggregate**.
*   **Event Type as Field**: The business event name (e.g., `OrderFormalized`) is a **field value**.
*   **Operation Field**: Indicates the type of change (`CREATE`, `UPDATE`, `DELETE`, `LOAD`).

**Standard Fields Envelope:**

| Field Name | Type | Description |
| :--- | :--- | :--- |
| `entity_id` | `string` (UUID) | Unique identifier of the entity |
| `event` | `string` | **Business event type name** |
| `operation_triggered_by`| `string` | Actor who triggered the event |
| `occurred_on` | `string` | Timestamp (ISO 8601) |
| `idempotency_id` | `string` (UUID) | Unique ID for idempotency |
| `entity` | `string` | Business entity name |
| `operation` | `enum` | `CREATE`, `UPDATE`, `DELETE`, `LOAD` |
| `event_data` | `string` | It contains semantic information related to the entity’s change, it contains information related to the delta or the change produced. It could be structured information. The objective is to have this field as a key reserved for that use but without defining the exact structure it may have. |
| `<entity>` | `record` | **The full aggregate data** |

## 4. File Split Strategy

Avro schemas **MUST** be split to avoid array index references.

### 4.1. Directory Layout
```text
apis/<api-name>/event/<entity>/<version>/
├── message_<entity>_envelope.avsc
└── imports/
    ├── <entity>_event.avsc           # Unified event schema
    └── common/
        ├── 1_<entity>.avsc           # Main aggregate
        ├── 2_<dependency>.avsc       # Enums/Dependencies
        └── N_<other>.avsc
```

### 4.2. Reference Pattern
In `asyncapi.yml`, reference the event schema file directly:
```yaml
payload:
  $ref: './order/v1/imports/order_event.avsc'
```

## 5. Schema Evolution
*   **Policy**: `FORWARD_TRANSITIVE`.
*   **Allowed**: Adding new fields (must have default), deleting optional fields.
*   **Forbidden**: Renaming fields, changing types, removing enum symbols.
*   **Breaking Changes**: Must create a **new topic** (new version).

## 6. Envelope Definition
*   **Naming**: `message_<domain_entity>_envelope.avsc`.
*   **Structure**: Contains `metadata` and `payload`.

## 7. Example AsyncAPI Structure (IOP Product)

```yaml
asyncapi: '2.0.0'
info:
  title: Order Management Events
  version: '1.0.0'
  description: Events published by the Order Management System using Unified Event pattern.
tags:
  - name: order
    description: Operations related to orders
channels:
  iop.${tenantId}.${environment}.icdmnegord.order.public.v1:
    description: Public events for Order entity lifecycle.
    parameters:
      tenantId:
        $ref: '#/components/parameters/tenantId'
      environment:
        $ref: '#/components/parameters/environment'
    publish:
      summary: Order events
      description: Order lifecycle events using the Unified Event pattern.
      operationId: publishOrderEvent
      tags: [{ name: order }]
      message:
        oneOf:
          - $ref: '#/components/messages/OrderEvent'
      x-itx-metadata-version: v1
      x-itx-envelop-namespace: com.inditex.icdmnegord.order.v1
      x-itx-envelop-name: OrderEnvelope

components:
  parameters:
    tenantId:
      description: The tenant identifier.
      schema:
        type: string
        enum: [global]
    environment:
      description: The environment identifier.
      schema:
        type: string
        enum: [des, pre, pro]
  messageTraits:
    CommonHeaders:
      headers:
        type: object
        properties:
          itx_message_id:
            type: string
          itx_publication_timestamp:
            type: string
          itx_producer_id:
            type: string            
          itx_topic:
            type: string
          itx_envelope_id:
            type: string
          event:
            type: string
          idempotency_id:
            type: string
          entity_version:
            type: string
  messages:
    OrderEvent:
      name: OrderEvent
      title: Order Event (Unified)
      summary: Unified event for all order lifecycle changes.
      contentType: application/*+avro
      schemaFormat: application/vnd.apache.avro+json;version=1.9.2
      traits:
        - $ref: '#/components/messageTraits/CommonHeaders'
      payload:
        $ref: './order/v1/imports/order_event.avsc'
```
