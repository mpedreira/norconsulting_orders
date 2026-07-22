---
description: Mandatory async api design standards across API specifications. Each section includes actionable rules and good and bad examples.
author: APIOFFICE Team
version: 1.0
tags: ["async-api", "event", "api", "rules", "best-practices", "mandatory", "openapi" ]
globs: ["**/*.yml", "metadata*.yml"]
applyTo: "**/asyncapi.yml"
---

# AsyncAPI design Rules

**Produce a production‑ready AsyncAPI spec** that models event‑driven interfaces (topics/queues/streams) with clear semantics, strong validation, and operational details suitable for docs, testing, and code‑gen.

# AsyncAPI Generation Instructions for Inditex

1. `ALWAYS` generate AsyncAPI Specification **version 2.0.0 only** (e.g `asyncapi: '2.0.0'`).
2. `ALWAYS` generate **valid YAML format** for the **AsyncAPI specification 2.0.0**.
3. `ALWAYS` apply Inditex-specific **instructions rules** and criteria **over any general or pretrained knowledge**.
4. `ALWAYS` validate against **Inditex-specific design conventions**, **not just AsyncAPI standards**.
5. `ALWAYS` repeat the checking **loop until full compliance** is achieved.
6. `ALWAYS` run **multiple validation** checks **after generating** the asyncapi specification
7. `ALWAYS` provide globals tags with meaningful names and descriptions.
8. `ALWAYS` follow Topics or Channels **inditex naming convention** (`platformgroup.tenant.environment.domain.entity.visibility[.custom-suffix].version`).
9. `ALWAYS` ensure **platformgroup** corresponds with vertical identifiers: `tiendas`, `comercial`, `logistica`, `sscc`, `meccano` or `iop`.
10. `ALWAYS` use `${tenantId}` for **tenant** and `${environment}` for **environment** in channel names.
11. `ALWAYS` ensure **environment** is one of: `des`, `pre`, `preint`, `prequa`, `prepru`, `stage`, `test` (only for Ireland), `pro`.
12. `ALWAYS` ensure **visibility** is either `public`, `private`, `input` or `error`.
13. `ALWAYS` ensure **entity** is written in kebab-case.
14. `ALWAYS` ensure **domain** matches the backend functional domain from the `application.yml` file in the service repository.
15. `ALWAYS` ensure **version** is in the format `v{major}`, e.g., `v1`, `v2`.
16. `ALWAYS` ensure path parameters in channel names are declared in `channels.*.parameters` with schemas and descriptions.
17. `ALWAYS` ensure each channel defines **at least one** of `publish` or `subscribe` with a clear `summary`/`description`.
18. `ALWAYS` add `oneOf` support although not explicitly required in the rules.
19. `ALWAYS` use **lowercase** for topic or queue definition.
20. `ALWAYS` provide examples in the AsyncAPI specification.  For each message (whether using JSON Schema or Avro), define an `examples` array.  Each element in the `examples` array **MUST** be an object containing exactly two properties: `payload` and `headers`.  These examples should illustrate the complete message structure (both payload and header) and may include multiple items in the array, but no additional properties beyond `payload` and `headers` are allowed.
21. `NEVER` create **multiple avro schemas in the same file**.
22. `NEVER` provide fixed URLs for external references. All references **must** be relative to the current API specification path.
23. `ALWAYS` use **Avro 1.9.2** for message schemas in PIPE events.
24. `ALWAYS` define **asyncAPI resources** and **avro fields names in snake_case**.
25. `ALWAYS` lint the spec with AsyncAPI-compatible linters/CLI; the document must be **machine-parseable** and **schema-valid**.
26. `ALWAYS` ensure the asyncapi specification is **machine-parseable** and **schema-valid**.
27. `ALWAYS` resolve all `$ref`s; no dead references.
28. `ALWAYS` if using code generation or docs rendering, validate outputs compile/build cleanly.
29. `ALWAYS` follow the detailed rules and examples in the sections below.
30. `ALWAYS` use **English** for AsyncAPI specifications, including general information, elements naming, comments, examples, and descriptions.

# General API Design Principles

## File Organization

✅ **Best Practice**: Split large AsyncAPI specifications into multiple files for better maintainability

```text
asyncapi.yml (main file) + separate files for each resource
```

✅ **Example Structure to metadata.yml file**:

`ALWAYS include the metadata.yml` file in the root of the API specification folder. This file contains essential metadata about the API, such as name, version, description, and contact information.

```yaml
api:
  name: "Application Name"
  version: "0.2.1"
  definition: asyncapi.yml
  type: application
  visibility: PUBLIC
  description: Async API intended for showing Schema Sets structure
  contact:
    name: API Team
    email: lddapifirst@inditex.com
  tags:
    - API Schema Sets
```

✅ **Example Structure to readme.me file**:

`ALWAYS include the readme.md` file in the root of the API specification folder. This file contains essential documentation about the API, including:

- About
- Configuration
- Main Goal
- Specifics
- Usage

```text
readme.md
```

```markdown
# My API Documentation
This API provides endpoints for managing resources related to My API.
## About
This API is designed to be used for managing resources in My API. It provides endpoints for creating, reading, updating, and deleting resources.
## Configuration
This API can be configured using the `metadata.yml` file. This file contains essential metadata about the API, such as name, version, description, and contact information.
## Main Goal
The main goal of this API is to provide a simple and efficient way to manage resources related to My API.
## Specifics
This API follows RESTful principles and uses standard HTTP methods for operations. It is designed to be easy to use and integrate with other systems.
## Usage
To use this API, make requests to the endpoints with the appropriate HTTP methods.
```

## File Structure

- **NEVER** create summary files like `summary.md` in the API specification folder.

✅ **Recommended Structure**:

```text
/apis/
  asyncapi.yml (main file)
  metadata.yml (metadata file)
  readme.md (documentation file)
```

❌ **Incorrect Structure**:

```text
/apis/
  asyncapi.yml (main file)
  summary.md (summary file)
```

❌ **Avoid**: One large monolithic OpenAPI file

# Scope & Goals

- The spec must precisely describe **event-driven interfaces** (topics/queues/streams) a producer or consumer uses.
- It should be **tool-friendly** (valid YAML/JSON, resolves all `$ref`s) and **human-friendly** (clear, complete descriptions).
- Prefer **reuse via `components/*`** and **protocol bindings** that match the broker you actually run (Kafka/MQTT/AMQP/WebSocket, etc.).

# Top-Level Document

**Rules**

1. `asyncapi` version is present and is **2.0.0** only.
2. `info.title`, `info.version`, and **meaningful** `info.description` are required.
3. Provide `license` when applicable.
4. `contact` is mandatory, and requires at least `email`. `name` and `url` are optional.
5. If provided, `contact.url` **must** be a valid URI.
6. Set `defaultContentType`according to the technology stack you are using (**`application/*+avro` is appropriate for PIPE**, other systems may use `application/json`).

**Good ✅**

```yaml
asyncapi: '2.0.0'
info:
  title: Orders Events API
  version: 1.3.0
  description: Events for order lifecycle: created, paid, shipped, cancelled.
  contact:
    name: API Owners
    email: apis@example.com
    url: https://docs.example.com/apis/orders-events
  license:
    name: Apache-2.0
defaultContentType: application/json
```

**Bad ❌**

```yaml
asyncapi: '2.1.0' # invalid version
info:
  title: API
  version: v1
  description: TBD
# defaultContentType missing and info fields are vague
```

# Global Tags (Document-Level)

**Rules**

1. The top-level `tags` array is required and must include at least one tag.
2. **Every tag** must have:
    - `name`: short and domain-oriented noun (avoid verbs).
    - `description`: clear and meaningful (never empty, TBD, or vague).
    - (Recommended) `externalDocs` object linking to additional documentation.
3. Global tags **must be reused** in operations (`publish` / `subscribe`) and in messages via their `tags` fields.
4. Each tag name **must be unique** within the document; **avoid duplicates**.
5. Naming:
    - Use **PascalCase** consistently.
    - Focus on the business domain (e.g., `orders`, `billing`, `inventory`).

**Good ✅**

```yaml
asyncapi: '2.0.0'
info:
  title: Orders Events API
  version: 1.0.0
  description: Events that describe the order lifecycle in the Orders domain.
tags:
  - name: Orders
    description: Events and schemas related to the Orders domain.
    externalDocs:
      description: Orders domain documentation
      url: https://docs.example.com/domains/orders
  - name: Audit
    description: Events for system audit and traceability.
```

**Bad ❌**

```yaml
asyncapi: '2.0.0'
info:
  title: API
  version: 1.0.0
  description: TBD
tags:
  - name: Orders 
    description: -  # vague description
  - name: orders  # inconsistent casing & duplicate tag name
    description: Events related to orders.
  - name: Billing
    # Missing description
```

# Servers
You may configure the servers (brokers) you are using to help developers and consumers using your API

**Rules**

1. Define at least one server with `url`, `protocol`, and (when needed) `protocolVersion`.
2. Use **variables** for environment-specific parts (host, port, cluster) rather than hardcoding.
3. Include `security` per server when credentials are required.
4. Add `bindings` that reflect broker specifics (Kafka/AMQP/MQTT/WS/… ).
5. For `binding kafka`, include `bindingVersion: 'latest'` and operational details like `schemaRegistryUrl`.
6. **Per-channel server scoping is not supported in 2.0.0**. If a channel is only available in certain environments, document this clearly in the **channel’s `description`** (and/or use tags or vendor extensions like `x-availability`), or maintain separate specs per environment.

**Good ✅**

```yaml
servers:
  prod:
    url: "{hostname}:{port}"
    protocol: kafka
    description: Production Kafka cluster.
    variables:
      hostname:
        default: kafka.prod.example.com
      port:
        default: "9092"
    security:
      - saslScram: []
    bindings:
      kafka:
        bindingVersion: 'latest'
        schemaRegistryUrl: https://schemaregistry.prod.example.com
```

**Bad ❌**

```yaml
servers:
  prod:
    url: kafka://10.0.0.20:9092  # hardcoded IP
    protocol: kafka
# missing security; no bindings; no description or variables
```

# Channels (Topics/Queues)

**Rules**

1. You **MUST use lowercase for topic or queue** definition.
2. **summary** is required for each channel to provide a brief overview.
3. **description** is required for each channel to explain its purpose.
4. **operationId** is required for each operation (`publish` / `subscribe`) to aid code generation and clarity.
   - It **MUST** be unique for each operation.
   - It **MUST** follow this naming convention:
     - First character MUST be either an underscore (_) or a letter (A–Z, a–z).
     - Only letters, digits, and underscores in the remaining characters.
     - Special characters such as hyphens, spaces, or symbols are not allowed.
     - Format: verbNoun[Qualifier] in camelCase (no hyphens). Example: createOrder, cancelOrder.
     - Do not include HTTP method (get, post, etc.) redundantly in a second spot, or path fragments like /v1.
     - Do not include transport or vendor terms (e.g., Rest, Http, Api).
     - Keep it action-oriented; the verb must reflect intent.
5. Channel names follow a **inditex naming convention** (`platformgroup.tenant.environment.domain.entity.visibility[.custom-suffix].version`).
    - **platformgroup**: Must correspond with vertical identifiers:Possible values: `tiendas`, `comercial`, `logistica`, `sscc`, `meccano`, or `iop`.
    - **tenant**: Use `${tenantId}`. It is the identifier associated to the specific business area.
      - Possible values: `global`, `bk`, `lf`, `md`, `oy`, `pb`, `st`, `ut`, `za` or `zh`.
      - In case platformgroup is `tiendas` or `iop` these values are also allowed: `eu`, `zes`, `ceu`, `am`, `ap`.
      - The `bk`, `st`, and `pb` tenants are deprecated in the **china region**.
    - **environment**: Use `${environment}`. It is the identifier associated to the specific environment
      - Possible values: `des`, `pre`, `preint`, `prequa`, `prepru`, `stage`, `test`, `pro`.
      - The `test` environment is only allowed for publications in **Ireland**.
    - **domain**: This is related to the backend functional domain. You can check it in the `application.yml` file included in the service repository.
    - **entity**: It is the functional entity associated with the event, e.g., a shopping cart. They should be written in kebab-case.
    - **visibility**: It indicates the visibility of the event. It can be `public`, `private`, `input` or `error`.
    - **custom-suffix**: It is an optional field that can be used to add any additional information to the channel name. It should be written in kebab-case.
    - **version**: It indicates the version of the event. It should be written in the format `v{major}`, e.g., `v1`, `v2`.
    - Examples:
      - `tiendas.${tenantId}.${environment}.orders.order-created.public.v1`
      - `comercial.${tenantId}.${environment}.billing.invoice-generated.private.v2`
      - `logistica.${tenantId}.${environment}.shipping.label-created.public.v1`
      - `sscc.${tenantId}.${environment}.inventory.stock-updated.private.v1`
      - `meccano.${tenantId}.${environment}.products.product-added.public.v1`

6. Path parameters in channel names MUST be declared in `channels.*.parameters` with schemas and descriptions.
7. **Do not use `channels.*.servers` in 2.0.0**. Instead, mention environment availability in the channel’s `description` or via tags / vendor extensions.

**Good ✅**

```yaml
channels:
  tiendas.${tenantId}.${environment}.orders.order-created.public.v1:
    description: Emitted when a new order is created.
    parameters:
      tenantId:
        description: Tenant identifier (UUID).
        schema:
          type: string
          enum: [global, bk, lf, md, oy, pb, st, ut, za, zh, eu, zes, ceu, am, ap]
      environment:
        description: Deployment environment.
        schema:
          type: string
          enum: [des, pre, preint, prequa, prepru, stage, test, pro]
    subscribe:
      summary: Consumers receive order creation events.
      description: Subscribe to get notified when new orders are created.
      operationId: subscribeOrderCreated
      tags: [{ name: Orders }]
      message:
        oneOf:
          - $ref: '#/components/messages/OrderCreated'
```

**Bad ❌**

```yaml
channels:
  getOrder:  # verb-y and HTTP-ish
    publish:
      message:
        name: m1
        payload: {}
# no description; unclear naming; empty payload
```

# Operations (publish/subscribe)

**Rules**

1. Each channel should define **at least one** of `publish` or `subscribe` with a clear `summary`/`description`.
2. Prefer **traits** to avoid repetition (e.g., common error handling, headers, tags).
3. Each operation must reference a **Message** (directly or via `$ref`).
4. Use **`oneOf` ALWAYS** although not explicitly required in the rules to support multiple message versions or variants.
5. If you are using PIPE, then you **MUST ALWAYS** set:
    - the `x-itx-metadata-version` field to **v1**.
    - the `x-itx-envelop-namespace` field to **com.inditex.{platformGroup}.{domain}** where `{platformGroup}` and `{domain}` are the functional group and domain of the event (e.g., orders, billing, shipping, inventory, products, etc.).
    - the `x-itx-envelop-name` field to the **PascalCase** name of the event (e.g., OrderCreated, InvoiceGenerated, LabelCreated, StockUpdated, ProductAdded, etc.).

**Good ✅**

```yaml
channels:
  tiendas.${tenantId}.${environment}.orders.order-created.public.v1:
    parameters:
      tenantId:
        description: Tenant identifier (UUID).
        schema:
          type: string
          enum: [global, bk, lf, md, oy, pb, st, ut, za, zh, eu, zes, ceu, am, ap]
      environment:
        description: Deployment environment.
        schema:
          type: string
          enum: [des, pre, preint, prequa, prepru, stage, test, pro]
    subscribe:
      summary: Consumers subscribe to order creation events.
      description: Subscribe to receive real-time notifications when new orders are created in the system.
      operationId: subscribeOrderCreated
      tags: [{ name: Orders }]
      message:
        oneOf:
          - { $ref: '#/components/messages/OrderCreated' }
          - { $ref: '#/components/messages/OrderCreated_v2' }
```

**Bad ❌**

```yaml
channels:
  orderCreated:
    publish: {}
# operation omitted details; no message; no summary
```

# Messages

**Rules**

1. Include `name`, `title`, `summary`, and **either** rely on `defaultContentType` or set `contentType` explicitly.
2. Define `headers` schema when you use headers (correlation, tracing, content-type overrides, etc.).
3. Provide a `correlationId` (component or inline) for traceability across services.
4. **All event messages from public topics must follow the same format** where there is a common container.
5. `payload` must be a **valid JSON Schema** (or Avro/others if you set `schemaFormat`).
6. Provide at least **one example** for every message (json and Avro).  Examples must be defined using the `examples` array.  Each example item must be an object with `payload` and `headers` properties to show the corresponding payload and header structures.
7. For **PIPE events**, message schemas **MUST be defined** with **Avro 1.9.2**.
8. `ALWAYS` include an `examples` array in each message definition to demonstrate how the message should look.  Each example in this array **MUST** contain only two keys: `payload` and `headers`.  Multiple examples are allowed, but they must follow this structure without additional properties.
9. `Don't` generate **multiple avro schemas in the same file**.

**Good ✅**

```yaml
components:
  messages:
    OrderCreated:
      name: OrderCreated
      title: Order Created
      summary: Emitted when an order record is persisted.
      contentType: application/json
      correlationId:
        $ref: '#/components/correlationIds/traceId'
      headers:
        type: object
        additionalProperties: false
        properties:
          traceparent:
            type: string
          tenantId:
            type: string
            format: uuid
      payload:
        $ref: '#/components/schemas/Order'
      examples:
        - payload:
            id: "o-123"
            status: "CREATED"
            items:
              - sku: "SKU-1"
                qty: 2
            total: 49.99
          headers:
            traceparent: "00-4bf92f3577b34da6a3ce929d0e0e4736-00f067aa0ba902b7-01"
            tenantId: "global"
```

**Bad ❌**

```yaml
components:
  messages:
    OrderCreated:
      summary: Creates order message
      payload: { }
# no name/title; vague summary; empty payload; no correlationId
```

# Schemas (JSON Schema)

**Rules**

1. Use **JSON Schema** (draft-07+); explicitly set `schemaFormat` if using non-default (e.g., Avro).
2. Disallow loose shapes: set `additionalProperties: false` unless open extensions are intended.
3. Always define `required` properties; avoid nullable ambiguity (use `oneOf`/`anyOf` or `type: ["string","null"]`).
4. Always define `default` values **for nullable properties**.
5. Provide **descriptions** for schemas and properties; no placeholders like `TBD` or `-`.
6. **Enums**: use uppercase symbolic values and explain meaning.
7. Include **format** (uuid, date-time, uri, email) when appropriate.
8. For **PIPE events**, message schemas **MUST be defined** with **Avro 1.9.2**.
9. Define **asyncAPI resources** and **avro fields names** in **snake_case**.
10. Nullable fields must be defined using `oneOf` with the type and `null`.
11. Nullable fields must have a `default` value of `null`.

**Good ✅**

```yaml
components:
  schemas:
    Order:
      type: object
      additionalProperties: false
      required: [id, status, items, total]
      properties:
        id:
          type: string
          description: Order identifier (business key).
          example: "o-123"
        status:
          type: string
          description: Current lifecycle state.
          enum: [CREATED, PAID, SHIPPED, CANCELLED]
        items:
          type: array
          minItems: 1
          items:
            $ref: '#/components/schemas/OrderItem'
        total:
          type: number
          minimum: 0
    OrderItem:
      type: object
      required: [sku, qty]
      additionalProperties: false
      properties:
        sku:
          type: string
          description: Stock-keeping unit code.
        qty:
          type: integer
          minimum: 1
```

## Avro schemas

- Always use **PascalCase** for type names
- Always use the `doc` field to provide a **non-empty description** for all types
- Always use **snake_case** for field names
- Always use the `doc` field to provide a **non-empty description** for all fields
- Payload type **must** express the represented event. For example, define an `Address` type for a complex addres payload containing street type, street name, number, etc.
- References to external Avro definitions **must** include an index pointer to the specific type.
- Nullable fields **must** have defined a default value.
- All names **must not** contain special characters besides `.` or `_`, and must not start with number after dot.
- Always add the `cause` field to specify the event reason
- Always keep messages **as short as possible**. If a message is too large, split it into sub-objects and reference them.
- Always add new fields **at the end of the message's object definition**

### Subject Naming (Schema Registry)

**Format:**
`{platformGroup}.[projectKey].[entity][.custom-suffix].version-type`

**Segments:**

- `projectKey`: The identifier of the project/service (replaces domain).
- `entity`: The name of the Business Entity.
- `custom-suffix`: (Optional) Additional qualifier, e.g., `data` for unified events.
- `version`: Versions must be set as vN (e.g., v1 or v2) where N is a sequence number of the topic version. A business requirement can force an entity change, so it is possible, although not recommended, to make a non-compatible schema change. In this case, you must create a new topic by increasing the version number and starting a client migration to use this new version.
- `type`: Always use `-value` for event payloads.

**Example:** `iop.icdmnegord.order.data.v1-value`

### Namespace Naming (Avro)

**Format:**
`com.inditex.<projectkey>.<entity>.<custom_suffix>.<version>`

- Definition `namespace` **must** start with `com.inditex`.
- Definition `namespace` **must not** contain special characters besides `.` or `_`, and must not start with number after dot.
- Namespace in fullnames **must** start with `com.inditex`

**Example:** `com.inditex.icdmnegord.order.data.v1`

**Good ✅ (PIPE Avro Example)**

```json
{
  "type": "record",
  "name": "Order",
  "doc": "Represents an order in the system.",
  "subject": "iop.icdmnegord.order.v1-value",
  "namespace": "com.example.events",
  "fields": [
    {
      "name": "id",
      "type": "string",
      "doc": "Order identifier (business key)."
    },
    {
      "name": "status",
      "type": {
        "type": "enum",
        "name": "Order_status",
        "symbols": ["CREATED", "PAID", "SHIPPED", "CANCELLED"],
        "default": "CREATED"
      },
      "doc": "Current lifecycle state."
    },
    {
      "name": "items",
      "type": {
        "type": "array",
        "items": {
          "type": "record",
          "name": "OrderItem",
          "fields": [
            { "name": "sku", "type": "string", "doc": "Stock-keeping unit code." },
            { "name": "qty", "type": "int", "doc": "Quantity ordered." }
          ]
        }
      },
      "doc": "List of items in the order."
    },
    {
      "name": "total",
      "type": ["double", "null"],
      "default": null,
      "doc": "Total order amount."
    }
  ]
}
```

**Bad ❌**

```yaml
components:
  schemas:
    Order:
      type: object
      properties:
        id: { type: string }
        status: { type: string }  # enum missing
        items: { type: array }    # no item schema
# missing required, additionalProperties not controlled, no descriptions
```

# Components & Reuse

**Rules**

1. Consolidate shared objects in `components/*` (schemas, messages, correlationIds, securitySchemes, *Traits*, *Bindings*).
2. Reference with `$ref` instead of duplicating.
3. Use *Traits* (`messageTraits`, `operationTraits`) for common tags, headers, or error semantics.

**Good ✅**

```yaml
components:
  correlationIds:
    traceId:
      description: W3C traceparent id
      location: $message.header#/traceparent
  messageTraits:
    auditTrait:
      headers:
        type: object
        properties:
          producer:
            type: string
```

# Security

**Rules**

1. Define `components.securitySchemes` and apply them at `servers.*.security` or operation-level as needed.
2. Avoid embedding credentials in the spec; use variables.
3. Document scopes/permissions if using OAuth2 or similar.

**Good ✅**

```yaml
components:
  securitySchemes:
    saslScram:
      type: userPassword
servers:
  prod:
    security:
      - saslScram: []
```

**Bad ❌**

```yaml
servers:
  prod:
    security:
      - basic: [admin:admin]  # credentials must not be in spec
```

# Bindings (Broker-Specific Details)

**Rules**

1. Use the binding matching your protocol (kafka, amqp, mqtt, ws, http, etc.).
2. Provide key operational details: partitions, retention, QoS, delivery mode, exchange/queue, acknowledgments, etc., as applicable to the broker.
3. Keep bindings **in sync** with runtime configuration or IaC.

**Kafka — Good ✅**

```yaml
channels:
  tiendas.${tenantId}.${environment}.orders.order-created.public.v1:
    bindings:
      kafka:
        topic: order.lifecycle.created.v1
        partitions: 6
        replicas: 3
        retentionMs: 604800000
    subscribe:
      bindings:
        kafka:
          groupId: consumer.orders.created
          clientId: orders-service
```

**AMQP — Good ✅**

```yaml
channels:
  tiendas.${tenantId}.${environment}.orders.order-created.public.v1:
    bindings:
      amqp:
        is: routingKey
        exchange:
          name: shipping.events
          type: topic
          durable: true
        queue:
          name: shipping.label.created
          durable: true
    subscribe: { message: { $ref: '#/components/messages/LabelCreated' } }
```

# Versioning & Change Management

**Rules**

1. `info.version` follows **SemVer** and changes whenever you publish new events that alter behavior or schemas.
2. Avoid breaking changes; if unavoidable, **publish new channels** (e.g., suffix `.v2`) and/or new message variants.
3. Never silently repurpose an existing channel/message schema.
4. Use clear **deprecation** signals in descriptions/tags and maintain **overlap** until consumers migrate.

**Good ✅**

```yaml
info:
  version: 2.0.0
channels:
  order.lifecycle.created.v2: { ... }
# v1 remains available with deprecation notice
```

**Bad ❌**

```yaml
info:
  version: 1.3.1
channels:
  order.lifecycle.created.v1:
    # payload changed in a breaking way without bumping version
```

# Descriptions, Naming & Docs Quality

**Rules**

1. Every channel, message, schema, and property has a **concise, specific** `description`.
2. Avoid abbreviations that aren’t explained; add `tags` for domain grouping.
3. Use **consistent casing**:

   - Channel names: lowercase + dots or slashes per your convention.
   - Enum values: **UPPER_CASE**.
   - Property names: lowerCamelCase (unless a domain standard dictates otherwise).

**Good ✅**

```yaml
components:
  schemas:
    Payment:
      description: Payment record as processed by the billing domain.
      properties:
        method:
          type: string
          description: Payment method code.
          enum: [CARD, PAYPAL, BANK_TRANSFER]
```

**Bad ❌**

```yaml
properties:
  m: { type: string, description: '-' }  # cryptic
  method: { type: string, enum: [card, paypal, transfer] }  # inconsistent enum casing
```

# Validation & Tooling

**Rules**

1. Lint the spec with AsyncAPI-compatible linters/CLI; the document must be **machine-parseable** and **schema-valid**.
2. Resolve all `$ref`s; no dead references.
3. If using code generation or docs rendering, validate outputs compile/build cleanly.

# Review Checklist (Copy/Paste)

- [ ] `asyncapi` version and `info` complete; descriptions are specific.
- [ ] `servers`: url/variables/protocol/security/bindings are correct for each environment.
- [ ] Channel naming follows convention; parameters declared with schemas.
- [ ] Each operation (`publish`/`subscribe`) has message(s), summary, and (if needed) traits.
- [ ] Messages define headers, correlationId, payload schema, and at least one valid example.
- [ ] Schemas are strict (required, additionalProperties, enums UPPER_CASE, formats), well-described, and version-safe.
- [ ] Components are reused via `$ref`; no duplication.
- [ ] Security schemes present and applied; no secrets in spec.
- [ ] Bindings set and aligned with runtime (Kafka/AMQP/MQTT/etc.).
- [ ] Versioning policy observed (no breaking changes without new version/channel).
- [ ] Linting and generation pass; `$ref`s resolve.

# Policy Defaults You Can Enforce Automatically

- Treat missing `description` as an error for **channels, messages, schemas, and properties**.
- Treat vague descriptions (e.g., `TBD`, `placeholder`, `-`) as an error.
- Treat **enum values not in UPPER_CASE** as a warning (or error, per team policy).
- Treat **open-ended schemas** (`additionalProperties: true` without justification) as a warning.
- Treat **breaking changes without new channel/version** as an error.

# Minimal but Complete AsyncAPI Example (Happy Path)

```yaml
asyncapi: '2.6.0'
info:
  title: Billing Events API
  version: 1.0.0
  description: Events emitted by the billing domain.
defaultContentType: application/json
servers:
  prod:
    url: "{host}:{port}"
    protocol: kafka
    variables:
      host: { default: kafka.prod.example.com }
      port: { default: '9092' }
    security: [ { saslScram: [] } ]
channels:
  billing.payment.completed.v1:
    description: Payment completed successfully.
    servers: [prod]
    subscribe:
      summary: Downstream services consume payment completion events.
      message: { $ref: '#/components/messages/PaymentCompleted' }
components:
  securitySchemes:
    saslScram:
      type: userPassword
  correlationIds:
    traceId:
      description: W3C trace
      location: $message.header#/traceparent
  messages:
    PaymentCompleted:
      name: PaymentCompleted
      title: Payment Completed
      summary: Emitted when a payment is captured.
      correlationId: { $ref: '#/components/correlationIds/traceId' }
      headers:
        type: object
        additionalProperties: false
        properties:
          traceparent: { type: string }
          tenantId: { type: string, format: uuid }
      payload:
        $ref: '#/components/schemas/Payment'
      examples:
        - payload:
            id: "pay-456"
            amount: 99.99
            currency: EUR
            method: CARD
            status: COMPLETED
          header:
            traceparent: "00-4bf92f3577b34da6a3ce929d0e0e4736-00f067aa0ba902b7-01"
            tenantId: "global"
  schemas:
    Payment:
      type: object
      additionalProperties: false
      required: [id, amount, currency, method, status]
      properties:
        id: { type: string, description: Payment id }
        amount: { type: number, minimum: 0 }
        currency: { type: string, minLength: 3, maxLength: 3, example: EUR }
        method:
          type: string
          enum: [CARD, PAYPAL, BANK_TRANSFER]
        status:
          type: string
          enum: [PENDING, COMPLETED, FAILED]
```

# Final Notes

- Keep the spec **auditable**: include contacts, tags, and links to runbooks or dashboards in descriptions.
- Align naming and versioning with your broader API governance so that service catalogs and discovery stay consistent.
