---
name: IOP-Product-REST-API-Guidelines-Extension
description: REST API Guidelines Extension for IOP Product. This document extends the common Inditex REST API rules with IOP Product-specific guidance. Always read and apply the common REST API rules first (rest-api-rules.md). Author IOP Product Team. Version 1.1. Tags iop-product, api-rest, rest, openapi, guidelines, extension. Context IOP Product.
applyTo: "**/openapi-rest.yml"
---

# REST API Guidelines for Inditex - IOP Product

> **📚 PREREQUISITE: READ THE COMMON REST API RULES FIRST**
> 
> This document is an **extension** to the [Common Inditex REST API Rules](../../../api/rest-api-rules.md).
> Before using this document, you **MUST** read and understand the common rules.
> 
> This extension provides IOP Product-specific guidance, preferences, and clarifications
> that complement the common rules. Where this document is silent on a topic, 
> follow the common REST API rules.

---

## When to Apply These Rules

Apply this document when:

✅ **Designing new REST APIs** for IOP Product bounded contexts or BFFs
✅ **Modifying existing IOP Product REST endpoints** (enhancements, bug fixes)
✅ **Reviewing API specifications** in IOP Product pull requests
✅ **Generating OpenAPI definitions** using LLM agents for IOP Product
✅ **Resolving conflicts** between different API guidelines within IOP Product context
✅ **Onboarding new developers** to IOP Product API standards

❌ Do NOT apply when:
- Working on non-REST protocols (gRPC, GraphQL, AsyncAPI)
- Implementing APIs outside IOP Product domain
- Following legacy API patterns that cannot be migrated yet

---

## How This Extension Works

This document **extends** the common Inditex REST API rules. It does not override them.

**Reading Order:**
1. **First**: Read [Common Inditex REST API Rules](../../../api/rest-api-rules.md) - mandatory foundation
2. **Then**: Apply this document for IOP Product-specific preferences and clarifications

**Decision Logic:**

```
IF topic is covered in Common REST API Rules
  → Follow common rules (they are the foundation)

IF this document provides additional guidance on a topic
  → Apply it as a complement to the common rules

IF this document specifies a preference among valid options
  → Use the preferred option for IOP Product (e.g., cursor-based pagination)
```

**What This Extension Provides:**
- **Preferences**: When the API White Paper allows multiple approaches (e.g., pagination models), this document specifies which one IOP Product prefers
- **Clarifications**: Additional examples and guidance specific to IOP Product domain
- **Patterns**: Common patterns used across IOP Product APIs (business operations, BFFs, etc.)

---

## Quick Decision Reference

Use this table to quickly resolve common API design decisions:

| Decision | Preferred Choice | Alternative (When) | See Section |
|----------|------------------|-------------------|-------------|
| **Pagination** | Cursor-based | Offset (small static datasets, "Page X of Y" UI required) | Pagination |
| **ID format** | UUID v7 (client-generated) | UUID v4 (if no ordering needed) | Idempotency and Client-Generated Identifiers |
| **Optimistic locking** | Version field in body | ETag header (cache validation only) | HTTP Caching and Optimistic Locking |
| **Error format** | RFC 9457 Problem Details | — | Error Handling |
| **Filter naming** | `minPrice`/`maxPrice` (numeric), `createdDateFrom`/`createdDateTo` (dates) | — | Filtering |
| **Sort parameter** | `sort=field,direction` | Multi-field: `sort=field1,asc&sort=field2,desc` | Sorting |
| **Complex filters** | POST `/search` | GET with query params (simple filters) | Filtering |
| **Batch ID retrieval** | POST `/lookup` | GET with query params (< 20 UUIDs or integer codes) | Business Operations |
| **HATEOAS links** | Use only when needed (see HATEOAS section) | — | HATEOAS Links |
| **Versioning** | URL path (`/v1/`) | — (header-based NOT recommended) | Versioning |
| **Content-Type (errors)** | `application/problem+json` | — | Error Handling |

---

## Section Dependency Map

This map shows how sections in this document relate to each other. Use this when implementing features that span multiple concerns.

| Section | Related Sections |
|---------|------------------|
| **Pagination** | Filtering, Sorting, Idempotency (UUID v7 benefits) |
| **Sorting** | Pagination, Filtering |
| **Filtering** | Pagination, Sorting, Business Operations |
| **Error Handling** | HTTP Caching and Optimistic Locking (409 vs 412) |
| **Idempotency** | Pagination, HTTP Caching and Optimistic Locking |
| **Business Operations** | Filtering (POST /search vs /lookup) |

---

## HTTP Methods and Status Codes

> **📖 Reference:** For complete HTTP methods usage and status code guidelines, see the [Common REST API Rules](../../../api/rest-api-rules.md).

**Key points for IOP Product:**
- **[MANDATORY]** Empty collections return **200 OK with empty array**, NOT 404
- **[MANDATORY]** **409 Conflict** for business rule violations (including body-based version mismatch)
- **[MANDATORY]** **412 Precondition Failed** for ETag header mismatches only
- **[RECOMMENDED]** DELETE returns **204 No Content** (preferred)
- **[RECOMMENDED]** Include 400 response only when there are parameters to validate

---

## API Responsibility and Scope

### Single Responsibility Principle
**[RECOMMENDED]** Each REST API SHOULD have a **single, clear responsibility**. Do NOT mix different concerns in the same API.

**Common API Types:**

| Type | Purpose | Example |
|------|---------|--------|
| **Bounded Context API** | Exposes domain business operations for a specific bounded context | Order Management API with business operations like confirmation, cancellation |
| **Backend for Frontend (BFF)** | Aggregates/transforms data specifically for a client application | Mobile App API that combines data from multiple domains for screen rendering |
| **Integration API** | Provides data for integration with external systems or legacy systems | Inventory sync API for warehouse systems |
| **CRUD API** | Simple data management for configuration or reference data | Country codes, configuration settings |

### Do NOT Mix Responsibilities

**If a component serves multiple purposes, create separate APIs:**

```yaml
# GOOD: Separate APIs for different responsibilities

# Bounded Context API - business operations
/api/v1/reservations/{id}/confirmation
/api/v1/reservations/{id}/cancellation

# BFF API - optimized for mobile client screens
/api/v1/mobile/reservation-summary/{id}  # Aggregates reservation + customer + payment data
```

```yaml
# AVOID: Mixing responsibilities in the same API
/api/v1/reservations/{id}           # Business entity
/api/v1/reservations/{id}/confirmation  # Business operation
/api/v1/reservation-screen-data/{id}    # BFF concern mixed in
```

**Why separate?**
- Different consumers have different needs (latency, data shape, versioning)
- BFFs evolve with UI changes; domain APIs evolve with business rules
- Easier to scale, version, and maintain independently
- Clear ownership and responsibility boundaries

### BFF API Guidelines
When designing a **Backend for Frontend** API:
- **Purpose:** Optimize data delivery for a specific client (web, mobile, TV)
- **Operations:** Typically read-heavy, aggregating data from multiple domains
- **Response shape:** Tailored to UI screens, may denormalize data
- **Versioning:** Tied to client releases, can change more frequently

```yaml
# BFF example: Single call returns all data needed for a screen
paths:
  /mobile/v1/home-screen:
    get:
      operationId: getHomeScreenData
      summary: Returns aggregated data for the mobile home screen
      # Response combines: user profile, recent orders, recommendations
```

### When Business Operations Are Unclear
If the **business update capabilities are not clearly defined**:
1. **Do NOT assume** a generic PATCH/PUT is appropriate
2. **Flag for human review** - this decision requires domain knowledge that cannot be inferred
3. **Document the question** explicitly in your API design review
4. Include these clarifying questions for the reviewer: "What business actions can be performed on this resource?"

**Example questions to flag for human review:**
> "The current requirement mentions 'updating an order'. The following needs clarification:
> - Can items be added/removed after creation?
> - Can the shipping address be changed? Until when?
> - What triggers order confirmation vs cancellation?"
>
> ⚠️ **HUMAN REVIEW REQUIRED** - Do not generate generic endpoint without explicit approval.

---

## Business Operations (Noun-based Resources)

### Semantic Business Methods
When an API exposes **business operations** (common in Bounded Context APIs, DDD aggregates, or any domain-rich service), model operations as **noun-based sub-resources**, not verbs.

**Key Principle:** Use **nouns** (sub-resources) that represent business actions or state transitions, NOT verbs in the URL.

**Naming Pattern:**
1. Take the business action verb (e.g., "confirm", "cancel", "ship")
2. Convert it to a **noun** (e.g., "confirmation", "cancellation", "shipment")
3. Model it as a **sub-resource** of the main resource

### Examples of Noun-based Operations

```yaml
paths:
  /orders/{orderId}/confirmation:
    post:
      operationId: confirmOrder
      summary: Confirm an order
  /orders/{orderId}/cancellation:
    post:
      operationId: cancelOrder
      summary: Cancel an order
  /orders/{orderId}/shipment:
    post:
      operationId: shipOrder
      summary: Ship an order
  /orders/{orderId}/items:
    post:
      operationId: addItemToOrder
      summary: Add an item to the order
    put:
      operationId: replaceOrderItems
      summary: Replace all items in the order
```

### Common Verb → Noun Conversions

| Business Verb | Resource Noun | Example Path |
|---------------|---------------|--------------|
| confirm | confirmation | `/orders/{id}/confirmation` |
| cancel | cancellation | `/orders/{id}/cancellation` |
| ship | shipment | `/orders/{id}/shipment` |
| approve | approval | `/requests/{id}/approval` |
| reject | rejection | `/requests/{id}/rejection` |
| activate | activation | `/accounts/{id}/activation` |
| suspend | suspension | `/accounts/{id}/suspension` |
| reserve | reservation | `/inventory/{id}/reservation` |
| release | release | `/inventory/{id}/release` |
| add items | items | `/orders/{id}/items` |

### What to Avoid

**AVOID:** Verbs in the URL path:
```yaml
# AVOID - verbs in URL
paths:
  /orders/{orderId}/confirm:     # BAD: verb in path
    post: ...
  /orders/{orderId}/cancel:      # BAD: verb in path
    post: ...
```

**AVOID:** Generic update endpoints when business operations exist:
```yaml
# AVOID when clear business operations exist
paths:
  /orders/{orderId}:
    patch:
      operationId: updateOrder  # Too generic - what business action is this?
```

### POST Patterns: `/search` vs `/lookup`

When GET with query parameters is not suitable, use these POST patterns:

| Pattern | Purpose | Use Case |
|---------|---------|----------|
| **`/resources/search`** | Complex filtering with criteria | Filter by status AND date range AND text search |
| **`/resources/lookup`** | Batch retrieval by identifiers | Get details for 50+ UUIDs in one request |

**`/search` - Complex Filtering:**
```yaml
# Use when: complex filter criteria, nested conditions, full-text search
paths:
  /orders/search:
    post:
      operationId: searchOrders
      requestBody:
        content:
          application/json:
            schema:
              properties:
                statuses:
                  type: array
                  items:
                    type: string
                dateRange:
                  type: object
                  properties:
                    from:
                      type: string
                      format: date
                    to:
                      type: string
                      format: date
```

**`/lookup` - Batch ID Retrieval:**
```yaml
# Use when: retrieving multiple resources by their IDs (especially UUIDs)
paths:
  /labels/lookup:
    post:
      operationId: getLabelsByIds
      requestBody:
        content:
          application/json:
            schema:
              properties:
                ids:
                  type: array
                  items:
                    type: string
                    format: uuid
                  minItems: 1
                  maxItems: 100
```

**When to use GET vs POST for batch lookups:**

| ID Type | Count | Recommendation |
|---------|-------|----------------|
| Integer codes | < 50 | GET `/resources?codes=1,2,3` |
| Integer codes | 50+ | POST `/resources/lookup` acceptable |
| UUIDs | < 20 | GET `/resources?ids=uuid1&ids=uuid2` |
| UUIDs | 20+ | POST `/resources/lookup` preferred |

> **Note:** UUIDs are 36 characters each. With 50 UUIDs, the query string alone exceeds 1800 characters, approaching URL length limits.

### When to Use Generic PATCH vs Semantic Operations

| Approach | When to Use |
|----------|-------------|
| **Semantic operations** (e.g., `/confirmation`) | Resources with clear business workflows (orders, reservations, approvals) |
| **Generic PATCH** | Simple CRUD entities, configuration resources, or when explicitly marked as allowed in requirements |

**Decision Tree for LLM Agents:**
```
IF requirement mentions specific business action (confirm, cancel, approve, ship, etc.)
  → Use semantic noun-based sub-resource: POST /resource/{id}/{action-noun}
  → Example: POST /orders/{id}/confirmation

ELSE IF resource is configuration, settings, or simple reference data
  → Use generic PATCH: PATCH /resource/{id}
  → Example: PATCH /settings/{id}

ELSE IF requirement says "update" without specifying what can be updated
  → FLAG FOR HUMAN REVIEW
  → Do NOT generate a generic PATCH endpoint
  → Ask: "What specific fields or state transitions are allowed?"

ELSE IF requirement explicitly allows generic updates
  → Use generic PATCH with clear documentation of allowed fields
```

---

## Pagination

> **📖 Reference:** For detailed pagination mechanics and all valid models, see the [Common REST API Rules](../../../api/rest-api-rules.md) and the [Pagination Schema Set](https://inditex.jfrog.io/artifactory/apischemas-public/apidsg/rest/default-pagination-utils/) from the API White Paper.

### IOP Product Preference: Cursor-Based Pagination

For IOP Product APIs, we **prefer cursor-based pagination** due to its superior performance characteristics and consistency guarantees. Use offset pagination only for small, static datasets where random page access is required.

**When to use cursor-based pagination:**
- Large or growing datasets
- Real-time data where items can be added/removed during pagination
- Performance-critical endpoints
- Infinite scroll UIs

**When offset pagination is acceptable:**
- Small, static datasets (< 1000 items)
- UI requires "Page X of Y" display (admin/backoffice)
- Random page access is needed (jump to page 50)

### Cursor-Based Pagination (Preferred)

**[RECOMMENDED]** Use **cursor-based pagination** for collection endpoints. Cursor pagination provides better performance and consistency than offset-based pagination.

> **💡 Rationale:** For detailed explanation of performance characteristics (O(log n) vs O(n)), consistency guarantees, and scalability benefits, see `rest-api-iopproduct-rationale.instructions.md`.

```yaml
parameters:
  - name: cursor
    in: query
    description: Opaque cursor for pagination. Use the value from `nextCursor` in the previous response.
    schema:
      type: string
    example: "eyJpZCI6IjEyMzQ1In0="
  - name: limit
    in: query
    description: Number of items per page
    schema:
      type: integer
      minimum: 1
      maximum: 100
      default: 20
```

### Optional Total Count

> **📖 Delegated:** The `totalItems` field is optional and handled by the [Common REST API Rules](../../../api/rest-api-rules.md). Follow the common rules for when and how to include total counts in pagination responses.

### Pagination Response Schema

> **Note on API White Paper alignment: The API White Paper's minimal cursor pagination example only includes `nextCursor` in the response. This guidelines document extends it with `hasMore` and `limit` for better developer experience. These fields are **optional extensions** — the presence/absence of `nextCursor` is sufficient to determine if more pages exist.

```yaml
components:
  schemas:
    PaginatedResponse:
      type: object
      required:
        - data
      properties:
        data:
          type: array
          description: Array of items for the current page
          items:
            $ref: '#/components/schemas/YourItemSchema'  # Replace with actual schema
        pagination:
          type: object
          required:
            - nextCursor  # Only required field per API White Paper
          properties:
            nextCursor:
              type: string
              description: Cursor to fetch the next page. Null/absent if no more pages.
              example: "eyJpZCI6IjEyMzQ1In0="
            # --- Extensions beyond API White Paper minimal example ---
            limit:
              type: integer
              description: Number of items requested per page (extension)
              example: 20
            hasMore:
              type: boolean
              description: Whether more items exist (extension - can be inferred from nextCursor)
              example: true
```

### Cursor Implementation Guidelines

**Cursor Format:**
- Cursors SHOULD be **opaque** to clients (base64-encoded is common)
- Internally, cursors typically encode: the last seen ID, sort field values, or a combination
- Using UUID v7 IDs simplifies cursor implementation (IDs are naturally sortable by creation time)

**Example cursor encoding:**
```yaml
# Internal: { "id": "08fef0fc-0a22-40c0-8f23-691d169596ec", "createdDate": "2025-01-15" }
# Exposed: "eyJpZCI6IjA4ZmVmMGZjLTBhMjItNDBjMC04ZjIzLTY5MWQxNjk1OTZlYyIsImNyZWF0ZWREYXRlIjoiMjAyNS0wMS0xNSJ9"
```

**Query Pattern:**
```sql
-- Instead of: SELECT * FROM orders OFFSET 10000 LIMIT 20
-- Use: 
SELECT * FROM orders 
WHERE id > :lastSeenId 
ORDER BY id ASC 
LIMIT 21  -- Fetch limit+1 to determine hasMore
```

### When to Use Offset Pagination

Offset pagination MAY be used when:
- Dataset is **small and static** (< 1000 items, rarely changes)
- UI specifically requires **"Page X of Y"** display (admin/backoffice)
- Random page access is required (jump to page 50)

```yaml
# Offset pagination (use sparingly)
parameters:
  - name: page
    in: query
    description: Page number (1-based). Use cursor pagination for large datasets.
    schema:
      type: integer
      minimum: 1
      default: 1
```

### Common Pagination Mistakes

**❌ Returning 404 for empty collections:**
```yaml
# BAD - Never return 404 for empty results
responses:
  '404':
    description: No orders found  # WRONG!
```

**✅ Return 200 with empty array:**
```yaml
# GOOD - Empty collection is still a valid response
responses:
  '200':
    description: List of orders (empty if none match criteria)
    content:
      application/json:
        example:
          data: []
          pagination:
            nextCursor: null
```

**❌ Exposing internal cursor structure:**
```yaml
# BAD - Cursor reveals internal implementation
nextCursor: "id=12345&createdDate=2025-01-15"  # Client might parse this!
```

**✅ Use opaque encoded cursors:**
```yaml
# GOOD - Opaque cursor, client treats as black box
nextCursor: "eyJpZCI6IjEyMzQ1IiwiY3JlYXRlZERhdGUiOiIyMDI1LTAxLTE1In0="
```

---

## Sorting

This section defines conventions for sorting collection responses. The format follows **Spring Data REST conventions** for seamless integration with AMIGA Framework Java.

### Sort Parameter Format (Spring Data Standard)

Use the **Spring Data native format** for sorting, which is automatically parsed by Spring's `Pageable` resolver:

```yaml
# Single field sort
?sort=fieldName,direction

# Examples
?sort=createdDate,desc     # Sort by createdDate descending
?sort=name,asc             # Sort by name ascending
?sort=price,desc           # Sort by price descending
```

**Direction values:** `asc` (ascending) or `desc` (descending), lowercase.

### Multiple Sort Fields

For multiple sort criteria, **repeat the `sort` parameter** (Spring Data standard):

```yaml
# Multiple fields - repeat the parameter
?sort=status,asc&sort=createdDate,desc

# This sorts by:
# 1. status ascending (primary)
# 2. createdDate descending (secondary)
```

**AVOID:** Comma-separated multiple fields in a single parameter (non-standard):
```yaml
# BAD - not Spring Data standard, requires custom parsing
?sort=status:asc,createdDate:desc
```

### OpenAPI Parameter Definition

```yaml
parameters:
  - name: sort
    in: query
    description: |
      Sort order for results. Format: `fieldName,direction` where direction is `asc` or `desc`.
      Repeat parameter for multiple sort fields: `?sort=status,asc&sort=createdDate,desc`
    required: false
    schema:
      type: array
      items:
        type: string
      example: ["createdDate,desc"]
    style: form
    explode: true   # Enables ?sort=a,asc&sort=b,desc format
```

### Default Sort Order

- Collection endpoints SHOULD define a **sensible default sort** (typically by creation date descending)
- Document the default sort in the operation description
- When no `sort` parameter is provided, apply the default

```yaml
paths:
  /orders:
    get:
      summary: List orders
      description: |
        Returns a paginated list of orders.
        
        **Default sort:** `createdDate,desc` (newest first)
      parameters:
        - $ref: '#/components/parameters/SortParam'
```

### Sortable Fields Documentation

**Explicitly document which fields are sortable** in the API specification:

```yaml
paths:
  /products:
    get:
      summary: List products
      description: |
        Returns a paginated list of products.
        
        **Sortable fields:** `name`, `price`, `createdDate`, `updatedDate`
        
        **Default sort:** `createdDate,desc`
```

### Common Sorting Mistakes

**❌ Using non-standard separator:**
```yaml
# BAD - colon separator requires custom parsing
?sort=createdDate:desc

# GOOD - Spring Data standard with comma
?sort=createdDate,desc
```

**❌ Combining multiple sorts in one parameter value:**
```yaml
# BAD - non-standard, requires custom parsing
?sort=status:asc,createdDate:desc

# GOOD - repeat the parameter (Spring Data standard)
?sort=status,asc&sort=createdDate,desc
```

**❌ Allowing sort on non-indexed fields:**
```yaml
# BAD - sorting on non-indexed field causes full table scan
?sort=description,asc  # 'description' is a TEXT field without index
```

**❌ Missing default sort for cursor pagination:**
```yaml
# BAD - cursor pagination without consistent sort order
# Can cause items to appear in different positions across pages
```

**✅ Always enforce sort for cursor pagination:**
```yaml
# GOOD - cursor pagination with deterministic sort
# If client doesn't provide sort, use default (e.g., id,asc)
```

---

## Filtering

This section defines conventions for filtering collection endpoints using query parameters. The approach prioritizes **simplicity**, **native Spring support**, and **self-documenting OpenAPI definitions**.

### Simple Query Parameters (Preferred)

Use **individual query parameters** for each filterable field. This approach requires no custom parsing and works natively with Spring's `@RequestParam`.

```yaml
# Basic equality filters
?status=ACTIVE
?category=ELECTRONICS
?storeId=550e8400-e29b-41d4-a716-446655440000

# Multiple values (OR within same field)
?status=ACTIVE&status=PENDING
# Or using comma-separated (choose one convention per API)
?status=ACTIVE,PENDING

# Combined filters (AND between different fields)
?status=ACTIVE&category=ELECTRONICS&storeId=123
```

### Range Filters

Use different conventions for **numeric** vs **date** ranges as per the API Whitepaper:

**Numeric ranges** (prices, quantities, amounts) - use `min`/`max` prefix:

| Prefix | Meaning | Example |
|--------|---------|---------|
| `min{Field}` | Greater than or equal | `?minPrice=100`, `?minQuantity=5` |
| `max{Field}` | Less than or equal | `?maxPrice=500`, `?maxQuantity=100` |

**Date ranges** - use `from`/`to` suffix:

| Suffix | Meaning | Example |
|--------|---------|---------|
| `{field}From` | Greater than or equal | `?createdDateFrom=2025-01-01` |
| `{field}To` | Less than or equal | `?createdDateTo=2025-12-31` |

```yaml
# Price range (numeric - min/max prefix)
?minPrice=100&maxPrice=500

# Date range (dates - from/to suffix)
?createdDateFrom=2025-01-01&createdDateTo=2025-06-30

# Combined with other filters
?status=ACTIVE&minPrice=100&maxPrice=500&createdDateFrom=2025-01-01
```

### Partial Match Filters

For text search within fields, use the `Contains` or `Like` suffix:

```yaml
# Search products where name contains "phone"
?nameContains=phone

# Search by partial SKU
?skuContains=ABC
```

**IMPORTANT:** Partial match filters can be expensive. Document performance implications and consider:
- Requiring minimum character length (e.g., at least 3 characters)
- Limiting which fields support partial matching
- Using database indexes (trigram indexes for PostgreSQL)

### OpenAPI Parameter Definitions

**Explicit parameters (recommended for discoverability):**

```yaml
parameters:
  - name: status
    in: query
    description: Filter by order status
    required: false
    schema:
      type: string
      enum: [PENDING, CONFIRMED, SHIPPED, DELIVERED, CANCELLED]
    example: PENDING

  - name: minPrice
    in: query
    description: Minimum price (inclusive)
    required: false
    schema:
      type: number
      format: double
      minimum: 0
    example: 100.00

  - name: maxPrice
    in: query
    description: Maximum price (inclusive)
    required: false
    schema:
      type: number
      format: double
      minimum: 0
    example: 500.00

  - name: createdDateFrom
    in: query
    description: Filter orders created on or after this date (inclusive)
    required: false
    schema:
      type: string
      format: date
    example: "2025-01-01"

  - name: createdDateTo
    in: query
    description: Filter orders created on or before this date (inclusive)
    required: false
    schema:
      type: string
      format: date
    example: "2025-12-31"
```

### Filterable Fields Documentation

**Explicitly document which fields are filterable** in the operation description:

```yaml
paths:
  /orders:
    get:
      summary: List orders
      description: |
        Returns a paginated list of orders.
        
        **Filterable fields:**
        - `status` - Order status (enum: PENDING, CONFIRMED, SHIPPED, DELIVERED, CANCELLED)
        - `customerId` - Filter by customer UUID
        - `minTotal` / `maxTotal` - Order total range (numeric)
        - `createdDateFrom` / `createdDateTo` - Creation date range
        
        **Default sort:** `createdDate,desc`
      parameters:
        - $ref: '#/components/parameters/StatusFilter'
        - $ref: '#/components/parameters/CustomerIdFilter'
        - $ref: '#/components/parameters/MinTotalFilter'
        - $ref: '#/components/parameters/MaxTotalFilter'
        - $ref: '#/components/parameters/CreatedDateFromFilter'
        - $ref: '#/components/parameters/CreatedDateToFilter'
```

### When to Use POST for Complex Filtering or Batch Retrieval

While GET with query parameters is preferred, use **POST** when:

| Scenario | Pattern | Reason |
|----------|---------|--------|
| **Complex nested conditions** | `/search` | OR logic between groups, nested AND/OR combinations |
| **Sensitive filter criteria** | `/search` | Filter values that shouldn't appear in server logs or browser history |
| **Full-text search with options** | `/search` | Search queries with highlighting, facets, or scoring options |
| **Batch ID retrieval (20+ UUIDs)** | `/lookup` | URL length limits (~2000 chars) make GET impractical |

> **See Business Operations section** for detailed guidance on `/search` vs `/lookup` patterns and when to use each.

**POST Search Endpoint Pattern:**

```yaml
paths:
  /orders/search:
    post:
      operationId: searchOrders
      summary: Search orders with complex filters
      description: |
        Use this endpoint when filters are too complex for query parameters.
        For simple filtering, prefer GET /orders with query parameters.
      requestBody:
        required: true
        content:
          application/json:
            schema:
              $ref: '#/components/schemas/OrderSearchRequest'
      responses:
        '200':
          description: Search results
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/OrderSearchResponse'

components:
  schemas:
    OrderSearchRequest:
      type: object
      properties:
        statuses:
          type: array
          items:
            type: string
            enum: [PENDING, CONFIRMED, SHIPPED, DELIVERED, CANCELLED]
          maxItems: 10
          description: Filter by multiple statuses (OR)
        customerIds:
          type: array
          items:
            type: string
            format: uuid
          maxItems: 100
          description: Filter by multiple customers (OR)
        totalRange:
          type: object
          properties:
            min:
              type: number
            max:
              type: number
        createdDateRange:
          type: object
          properties:
            from:
              type: string
              format: date
            to:
              type: string
              format: date
        sort:
          type: array
          items:
            type: string
          example: ["createdDate,desc"]
        pagination:
          type: object
          properties:
            cursor:
              type: string
            limit:
              type: integer
              default: 20
              maximum: 100
```

**IMPORTANT:** POST search endpoints are **not cacheable** by HTTP caches. Only use when GET limitations are genuinely hit.

### Decision Tree for LLM Agents

```
WHEN implementing filtering for a collection endpoint:

1. IDENTIFY filterable fields from requirements
   → List fields that make sense for filtering (status, dates, foreign keys, etc.)
   → Confirm with domain knowledge which fields have indexes

2. FOR EACH filterable field, determine filter type:
   
   IF field is enum or status
     → Use exact match: ?status=ACTIVE
     → Support multiple values if needed: ?status=ACTIVE&status=PENDING
   
   ELSE IF field is numeric (price, quantity, amount)
     → Add range parameters: ?minPrice=X&maxPrice=Y
     → Use min/max prefix convention
   
   ELSE IF field is date or datetime
     → Add range parameters: ?createdDateFrom=X&createdDateTo=Y
     → Use from/to suffix convention
     → Use ISO 8601 format (date or date-time)
   
   ELSE IF field is foreign key (customerId, storeId)
     → Use exact match: ?customerId=uuid
     → Support array if batch lookup needed: ?customerId=uuid1&customerId=uuid2
   
   ELSE IF field is text that needs partial search
     → Use Contains suffix: ?nameContains=phone
     → Document minimum length requirement
     → Flag potential performance concerns

3. DETERMINE if POST /search is needed:
   
   IF requirement mentions:
     - "complex queries" or "advanced search"
     - "search by multiple IDs" (more than 20)
     - "OR conditions between field groups"
     - "full-text search"
   THEN
     → Create POST /resource/search endpoint
     → Keep GET /resource with simple filters for basic cases
   
   ELSE
     → Use GET with query parameters only

4. DOCUMENT in OpenAPI:
   → Add each filter as explicit parameter with description
   → Include enum values where applicable
   → Add examples for each parameter
   → List filterable fields in operation description
   → Document default behavior when filter is omitted

5. VALIDATE filter values:
   → Whitelist allowed filter fields (prevent arbitrary field filtering)
   → Validate enum values against allowed set
   → Validate date formats
   → Enforce maxLength on string filters
   → Limit array sizes (maxItems) for multi-value filters
```

### Common Filtering Mistakes

**❌ Allowing arbitrary field filtering:**
```yaml
# BAD - accepts any field name, security risk
?filter[anyField]=value
?where={"arbitraryField": "value"}
```

**✅ Whitelist filterable fields in your implementation**

**❌ Missing validation on filter values:**
```yaml
# BAD - no maxLength, allows injection
?nameContains=<script>alert('xss')</script>
```

**✅ Validate and sanitize filter inputs:**
```yaml
# GOOD - explicit constraints
parameters:
  - name: nameContains
    in: query
    schema:
      type: string
      minLength: 3      # Prevent expensive single-char searches
      maxLength: 50     # Prevent overflow
      pattern: "^[a-zA-Z0-9\\s-]+$"  # Alphanumeric only
```

**❌ Using POST for simple filters:**
```yaml
# BAD - overengineered for simple case
POST /orders/search
{ "status": "ACTIVE" }

# GOOD - simple GET is sufficient
GET /orders?status=ACTIVE
```

**❌ Inconsistent naming conventions:**
```yaml
# BAD - mixing conventions incorrectly
?price_min=100        # snake_case
?dateMax=2025-01-01   # wrong convention for dates
?created-from=2025-01-01 # kebab-case

# GOOD - consistent conventions (min/max for numeric, from/to for dates)
?minPrice=100
?maxPrice=500
?createdDateFrom=2025-01-01
?createdDateTo=2025-12-31
```

**❌ Not documenting filter behavior:**
```yaml
# BAD - unclear what happens with multiple statuses
?status=ACTIVE&status=PENDING  # AND or OR?
```

**✅ Document filter logic explicitly:**
```yaml
# GOOD - behavior documented in description
parameters:
  - name: status
    in: query
    description: |
      Filter by status. Multiple values can be provided and are combined with OR logic.
      Example: ?status=ACTIVE&status=PENDING returns orders that are ACTIVE OR PENDING.
```

---

## HATEOAS Links

HATEOAS links are **optional** for IOP Product APIs. Only implement them when they provide clear value.

**When to use HATEOAS:**
- Public APIs consumed by external partners who benefit from discoverability
- Complex workflows where next valid actions vary by state
- APIs where resource relationships need to be navigable

**When NOT to use HATEOAS:**
- Internal BC-to-BC communication (clients know the API contract)
- Simple CRUD operations
- High-performance endpoints where link generation adds latency
- BFFs (clients already know the navigation paths)

**If you implement HATEOAS**, follow the HAL or JSON:API format from the common rules.

---

## Error Handling

### Error Response Schema (RFC 9457 Problem Details)
Use consistent error format across all endpoints following [RFC 9457 - Problem Details for HTTP APIs](https://datatracker.ietf.org/doc/html/rfc9457).

```yaml
components:
  schemas:
    Problem:
      type: object
      description: RFC 9457 Problem Details
      required:
        - status
        - title
      properties:
        type:
          type: string
          format: uri
          default: "about:blank"
          description: |
            A machine-friendly reference that identifies the problem type. Can be:
            - A URI reference (e.g., "https://api.inditex.com/problems/resource-not-found")
            - A machine-friendly code (e.g., "GENERIC.MISSING_REQUIRED_PARAMETERS")
            When omitted or set to "about:blank", the problem type is defined by the HTTP status code.
          example: "https://api.inditex.com/problems/resource-not-found"
        title:
          type: string
          description: |
            A short, human-readable summary of the problem type. SHOULD NOT change 
            from occurrence to occurrence.
          example: "Resource Not Found"
        status:
          type: integer
          description: The HTTP status code for this occurrence of the problem.
          example: 404
        detail:
          type: string
          description: |
            A human-readable explanation specific to this occurrence of the problem.
            Helps developers understand the issue. Clients SHOULD NOT parse this field
            or rely on it for internal logic. The service can change this field freely.
          example: "The product with ID 'abc123' does not exist in the database."
        instance:
          type: string
          description: |
            A URI reference that identifies the specific occurrence of the problem.
            Typically the request path.
          example: "/products/abc123"
```

### Error Response Examples

> **Tip:** For a consistent look and feel of the error patterns, you can use the official [Error Schema Set](https://inditex.jfrog.io/artifactory/apischemas-public/apidsg/rest/default-error-utils/0.1.1/schemas/errors.yml) from the API White Paper.

> **`type` field format guidance:**
> - **Use URI format** (`https://api.inditex.com/problems/...`) when you have a documentation portal where each error type has its own page explaining causes and solutions
> - **Use code format** (`DOMAIN.ERROR_CODE`) when you don't have a documentation portal or for internal/BC APIs where codes are sufficient
> - **Be consistent** within an API — don't mix URI and code formats
> - When using URI format, the URI SHOULD be dereferenceable (link to actual documentation)

**Resource not found (404):**
```json
{
  "type": "https://api.inditex.com/problems/resource-not-found",
  "title": "Resource not found",
  "status": 404,
  "detail": "The requested resource with ID 08fef0fc-0a22-40c0-8f23-691d169596ec does not exist in the database.",
  "instance": "/products/08fef0fc-0a22-40c0-8f23-691d169596ec"
}
```

**Validation error (400) - with machine-friendly type code:**
```json
{
  "type": "GENERIC.MISSING_REQUIRED_PARAMETERS",
  "title": "Bad Request",
  "status": 400,
  "detail": "The request does not contain the required parameters.",
  "instance": "/products"
}
```

**Validation error (400) - with field details:**
```json
{
  "type": "https://api.inditex.com/problems/validation-error",
  "title": "Bad Request",
  "status": 400,
  "detail": "The request body contains invalid fields.",
  "instance": "/products",
  "errors": [
    {
      "field": "price",
      "message": "Price must be greater than zero"
    },
    {
      "field": "name",
      "message": "Name is required"
    }
  ]
}
```

**Version conflict (409):**
```json
{
  "type": "https://api.inditex.com/problems/version-conflict",
  "title": "Conflict",
  "status": 409,
  "detail": "The resource was modified by another client. Expected version 2, but current version is 5.",
  "instance": "/orders/08fef0fc-0a22-40c0-8f23-691d169596ec"
}
```

### Extension Members
RFC 9457 allows extending the problem details with additional members. Common extensions:

> **Note:** The `errors` array and `traceId` are **extensions** to RFC 9457 — they are NOT part of the base specification.

```yaml
# Extended Problem schema with validation errors
ProblemWithErrors:
  allOf:
    - $ref: '#/components/schemas/Problem'
    - type: object
      properties:
        errors:
          type: array
          description: Detailed field validation errors
          items:
            type: object
            properties:
              field:
                type: string
                example: "email"
              message:
                type: string
                example: "Invalid email format"
        traceId:
          type: string
          description: W3C Trace Context trace ID for debugging correlation
          example: "4bf92f3577b34da6a3ce929d0e0e4736"
```

### Content-Type for Errors
Error responses MUST use:
```
Content-Type: application/problem+json
```

OpenAPI definition:
```yaml
responses:
  '400':
    description: Bad Request
    content:
      application/problem+json:
        schema:
          $ref: '#/components/schemas/Problem'
  '404':
    description: Not Found
    content:
      application/problem+json:
        schema:
          $ref: '#/components/schemas/Problem'
```

### Common Error Response Mistakes

**❌ Using wrong Content-Type for errors:**
```yaml
# BAD - Error responses must use application/problem+json
responses:
  '400':
    content:
      application/json:  # WRONG! Use application/problem+json
        schema:
          $ref: '#/components/schemas/Problem'
```

**❌ Using 412 for version conflicts in body:**
```yaml
# BAD - 412 is for HTTP header preconditions only
# When version field in request body doesn't match:
responses:
  '412':  # WRONG! Use 409 for body-based version conflicts
    description: Version mismatch
```

**✅ Use 409 for optimistic locking conflicts:**
```yaml
# GOOD - 409 Conflict for business rule violations including version mismatch
responses:
  '409':
    description: Version conflict - resource was modified by another client
    content:
      application/problem+json:
        schema:
          $ref: '#/components/schemas/Problem'
```

**❌ Missing status field in Problem response:**
```json
// BAD - status is required in RFC 9457
{
  "type": "https://api.inditex.com/problems/not-found",
  "title": "Not Found",
  "detail": "Order not found"
  // Missing "status": 404
}
```

**✅ Always include required fields:**
```json
// GOOD - includes all required fields
{
  "type": "https://api.inditex.com/problems/not-found",
  "title": "Not Found",
  "status": 404,
  "detail": "Order with ID 123 not found",
  "instance": "/orders/123"
}
```

---

## Security

### Security Schemes (Global Security Field)

**[MANDATORY]** The global `security` field MUST be defined. Only authentication methods specified in the `securitySchemes` field can be used in the `security` field (both globally and at the operation level). Otherwise, the affected operation would not be authenticated.

**Standard Inditex Security Schemes:**

```yaml
security:
  - itxBasicAuth: []
  - itxBearerAuth: []
  - itxApiKeyAuth: []

components:
  securitySchemes:
    itxBasicAuth:
      type: http
      scheme: basic
    itxBearerAuth:
      type: http
      scheme: bearer
      bearerFormat: JWT
    itxApiKeyAuth:
      type: apiKey
      in: header
      name: accessToken
```

**Rules:**
- Every API MUST define at least one security scheme in `components.securitySchemes`
- The global `security` field MUST reference at least one defined security scheme
- Operation-level `security` SHOULD NOT remove global security (use `security: []` only for truly public endpoints)
- Use `itxBearerAuth` for JWT-based authentication (most common)
- Use `itxBasicAuth` for service-to-service authentication
- Use `itxApiKeyAuth` for third-party integrations

### Server Configuration

**HTTPS Required:**
**[MANDATORY]** All server URLs MUST use `https://` (or `localhost` for local development).

```yaml
# GOOD
servers:
  - url: https://api.example.com/v1
    description: Production server
  - url: http://localhost:8080/v1
    description: Local development

# BAD - insecure
servers:
  - url: http://api.example.com/v1    # ❌ Must use HTTPS
```

**Operation-Level Servers Prohibited:**
Do NOT define `servers` within individual operations. Use only global `servers`.

```yaml
# BAD - operation-level servers not allowed
paths:
  /users:
    get:
      servers:                         # ❌ Not allowed here
        - url: https://other-api.com
```

### OAuth2 Security Scheme

```yaml
components:
  securitySchemes:
    oauth2:
      type: oauth2
      description: OAuth 2.0 authentication
      flows:
        clientCredentials:
          tokenUrl: /authenticate
          scopes:
            Entity.Read: Read access to entities
            Entity.Write: Write access to entities

security:
  - oauth2:
      - Entity.Read
```

### Scope and Permission Format

Scopes (OAuth2) and user permissions follow the **same naming conventions** based on the API layer:

| Layer | Pattern | Example | Description |
|-------|---------|---------|-------------|
| **Bounded Context (BC)** | `{AggregateRoot}.{Operation}` | `Product.Read`, `Order.Write` | Domain layer, RBAC-based |
| **Application (BFF/Purpose)** | `{Product}.{Purpose}.{Operation}` | `Situation.MarketingPlan.Internal` | Application layer, ABAC-based |

**Operations:** `Read`, `Write`, or purpose-specific (e.g., `Internal`, `Partner`, `All`)

```yaml
components:
  securitySchemes:
    oauth2:
      type: oauth2
      flows:
        clientCredentials:
          tokenUrl: /authenticate
          scopes:
            Product.Read: Read access to products
            Product.Write: Write access to products
            Situation.MarketingPlan.Internal: Internal access to marketing plans
```

> **Reference:** See IOP Product Core Documentation - Authorization Model for complete details on the layered authorization architecture, RBAC/ABAC strategies, and attribute-based access control with categories, markets, and supplier hierarchies.

### Permission Documentation in Operations

**[MANDATORY]** Every operation MUST document the required permission** in its `description` field. This enables developers and LLM agents to understand authorization requirements at a glance.

> **Why in the description?** The permission is documented in the operation's `description` field (using markdown code block format) because this makes it visible in the API catalogue to humans browsing the API documentation. OpenAPI `securitySchemes` alone are not always rendered prominently in all documentation tools.

**Format:**
```yaml
paths:
  /products/{productId}:
    put:
      operationId: updateProduct
      summary: Update a product
      description: |-
        Updates an existing product in the catalog.

        ```Permission: Product.Write```

        ---
        Additional details about the operation...
```

**Rules:**
- Permission MUST be documented using markdown code block format: `` ```Permission: <permission>``` ``
- Use `Permission: None` for public endpoints that require no authorization
- Place the permission block **after the first paragraph** of the description
- Follow with `---` separator before additional documentation

**Bounded Context (BC) Examples:**
```yaml
# BC - Aggregate Root permissions
paths:
  /products/{productId}:
    get:
      description: |-
        Retrieves product details by ID.

        ```Permission: Product.Read```
    put:
      description: |-
        Updates product information.

        ```Permission: Product.Write```

  /sustainability-strategies:
    get:
      description: |-
        Lists sustainability strategies.

        ```Permission: SustainabilityStrategy.Read```
```

**Application/BFF Examples:**
```yaml
# BFF - Purpose permissions with fine-grained access
paths:
  /mobile/v1/marketing-plans:
    get:
      description: |-
        Retrieves marketing plans for the mobile app.

        ```Permission: Situation.MarketingPlan.Internal```

        Internal users can view marketing plan information.

  /partner/v1/samples:
    post:
      description: |-
        Creates a new sample request from partner portal.

        ```Permission: Situation.Samples.Partner```
```

**Special Permissions:**
```yaml
# Administrator permission - bypasses ABAC for management endpoints
paths:
  /admin/users:
    get:
      description: |-
        Lists all users (admin only).

        ```Permission: Administrator```

# Public endpoint - no permission required
paths:
  /health:
    get:
      description: |-
        Health check endpoint.

        ```Permission: None```
```

> ⚠️ **CHECKPOINT: Permission Documentation**
> Before finalizing an API specification, verify that **every operation** has a `Permission:` block in its description. This is a common omission that should be flagged during review.

### Content-Type Requirements
- All requests with body MUST include `Content-Type: application/json`
- All **success** responses with body MUST include `Content-Type: application/json`
- **Error responses** (4xx, 5xx) MUST use `Content-Type: application/problem+json` (see Error Handling section)
- Clients SHOULD send `Accept: application/json` header

```yaml
requestBody:
  required: true
  content:
    application/json:
      schema:
        $ref: '#/components/schemas/OrderRequest'

responses:
  '200':
    description: Success
    content:
      application/json:
        schema:
          $ref: '#/components/schemas/OrderResponse'
```

### Rate Limiting
APIs SHOULD support rate limiting to protect against abuse. Rate limiting is typically handled by **Janus** (API Gateway).

**Response Headers (when rate limited):**
```yaml
components:
  headers:
    X-RateLimit-Limit:
      description: Maximum requests allowed per time window
      schema:
        type: integer
    X-RateLimit-Remaining:
      description: Remaining requests in current window
      schema:
        type: integer
    X-RateLimit-Reset:
      description: Unix timestamp when the rate limit resets
      schema:
        type: integer

responses:
  '429':
    description: Too Many Requests - Rate limit exceeded
    headers:
      X-RateLimit-Limit:
        $ref: '#/components/headers/X-RateLimit-Limit'
      X-RateLimit-Reset:
        $ref: '#/components/headers/X-RateLimit-Reset'
```

**Note:** Rate limiting policies are configured in Janus API Gateway. Define appropriate limits based on API classification (Application, Shell, Kernel).

---

## Internationalization (i18n)

### Accept-Language Header
APIs that return **localized content** (e.g., master data descriptions, labels) MUST support the `Accept-Language` header.

**When to include Accept-Language:**
- Endpoints returning **user-facing text** (names, descriptions, messages, labels)
- Master data endpoints with **localized descriptions**
- Error detail messages that may be shown to end users

**When NOT to include Accept-Language:**
- Endpoints returning only **codes, identifiers, or numeric values**
- Endpoints returning **technical data** not shown to end users
- Aggregation endpoints returning references (IDs/codes) without descriptions

```yaml
parameters:
  - name: Accept-Language
    in: header
    description: Preferred language for localized content (ISO 639-1 or IETF Language Tag)
    schema:
      type: string
      example: "es-ES"
```

### Language Code Requirements

APIs with localized content **MUST accept both formats**:

| Format | Example | When Used |
|--------|---------|----------|
| **ISO 639-1** (two-letter) | `es`, `en`, `tr`, `zh` | IOP Product Shell default, most clients |
| **IETF Language Tag** | `es-ES`, `en-US`, `zh-CN` | L10N tooling, specific regional content |

**Implementation Rules:**
- APIs **MUST** accept ISO 639-1 codes (`es`, `en`) as many IOP Product clients send only these
- APIs **SHOULD** also accept IETF Language Tags (`es-ES`, `en-US`) for finer granularity
- When receiving IETF format, extract the language portion if regional variant is not supported (e.g., `es-MX` → `es`)
- Document in your OpenAPI spec which codes your API specifically supports

**Supported locales in IOP Product:**
- `es` / `es-ES` - Spanish
- `en` / `en-US` - American English (default)
- `tr` / `tr-TR` - Turkish (product-specific)
- `zh` / `zh-CN` - Chinese (product-specific)

### Default Language Fallback
- If the requested locale is not available, the API MUST return content in the **default language**
- The default language SHOULD be **English (en)**
- APIs MUST NOT fail if a translation is missing - always return the default

### Cache Considerations for Localized Responses
When caching responses that vary by locale:
- Include `Accept-Language` in cache key calculations
- Use `Vary: Accept-Language` response header to indicate content varies by language

> ⚠️ **CHECKPOINT: Vary Header**
> When an endpoint includes `Accept-Language` parameter, verify the 200 response includes a `Vary` header. This is commonly forgotten and can cause caching issues.

```yaml
responses:
  '200':
    description: Localized resource
    headers:
      Vary:
        description: Indicates response varies by Accept-Language
        schema:
          type: string
          example: "Accept-Language"
```

### Error Codes for Translation
- Business errors SHOULD return **error codes** (not translated messages)
- The **frontend/BFF is responsible** for translating error codes to user-facing messages
- This allows consistent error handling across different locales

```yaml
# GOOD: Return error codes for frontend translation
{
  "code": "ORDER_ALREADY_CONFIRMED",
  "message": "Order has already been confirmed"  # Default message, frontend can override
}

# AVOID: Returning pre-translated messages from BC
{
  "message": "El pedido ya ha sido confirmado"  # Pre-translated, loses flexibility
}
```

---

## Versioning

### API Version in URL (Recommended)
Include major version in the base path:

```yaml
servers:
  - url: https://api.example.com/v1
    description: Production server
```

> **Header-based versioning is NOT recommended.** While some APIs use `Accept` header versioning (e.g., `Accept: application/vnd.api.v1+json`), URL-based versioning is preferred because:
> - More explicit and visible in documentation
> - Easier to route at load balancer/gateway level
> - Simpler for clients to implement and debug
> - Better supported by API catalogues and tooling

### Two Types of Versions

| Type | Location | Purpose | Example |
|------|----------|---------|---------|
| **API Version** | URL path (`/v1/`) | Major version indicator for routing and compatibility | `/v1/orders`, `/v2/orders` |
| **Spec Version** | OpenAPI `info.version` | Full semantic versioning of the API specification | `1.0.0` → `1.1.0` → `2.0.0` |

**API Version (URL path):**
- Shows only the **MAJOR** version number (`v1`, `v2`)
- Used by API gateways and clients for routing
- Incremented when the Spec Version MAJOR increments (breaking changes)
- Multiple spec versions can share the same URL version (e.g., `1.0.0`, `1.1.0`, `1.2.0` all use `/v1/`)

**Spec Version (OpenAPI `info.version`):**
- Follows **full semantic versioning** (`MAJOR.MINOR.PATCH`)
- Tracks the complete evolution of the API specification
- **MAJOR** = breaking changes (also increments URL version)
- **MINOR** = new features (backward compatible)
- **PATCH** = bug fixes (backward compatible)

```yaml
# Example: Spec version 1.2.0 uses URL /v1/
openapi: 3.0.3
info:
  title: Order Management              # Avoid 'API' or 'REST' in title
  version: "1.2.0"    # Spec version (semantic)
servers:
  - url: https://api.example.com/v1    # URL version (major only)
```

### Semantic Versioning Rules
- **MAJOR**: Breaking changes (increment when incompatible)
- **MINOR**: New features (backward compatible)
- **PATCH**: Bug fixes (backward compatible)

### Version Lifecycle Management

> **Critical Policy:** Once an API version is published, it creates a permanent record in the API lifecycle. Published versions SHOULD NOT be deleted.

**Why versions should NOT be removed:**

| Reason | Impact |
|--------|--------|
| **Traceability & Auditability** | Each released version represents a contract. Removing it erases historical context required for compliance, audits, and debugging. |
| **Ecosystem Consistency** | Deleting versions breaks references, documentation links, SDK mappings, and dependency records. |
| **Predictable Client Migration** | Consumers may rely on old versions for operational or contractual reasons. Removal forces unplanned migration. |
| **Operational Stability** | Deleting artifacts creates maintenance overhead (broken pipelines, failed deployments) without adding real value. |

**Version Lifecycle States:**
```
active → deprecated → sunset → archived
```

- **Active**: Current recommended version
- **Deprecated**: Still functional, but clients should migrate to newer version
- **Sunset**: End-of-life announced, will stop working on specific date
- **Archived**: No longer available for new requests, but record preserved

**Rules:**
- Versions SHOULD move through lifecycle states, not be erased
- Even "leftover artifacts" from old versions should remain for traceability
- Storage and publication costs are minimal; deletion costs are not
- If more than ~5 major versions exist, consider whether the API should be split

---

## Documentation Requirements

### Summary and Description
Every operation MUST include **both** `summary` and `description`:
- **`summary`**: Short, action-oriented (< 120 chars)
- **`description`**: Detailed explanation with behavior, side effects, use cases
- **Summary MUST NOT match or repeat the description**

```yaml
# GOOD - summary and description are different
paths:
  /orders:
    post:
      summary: Create a new order              # Short, action-oriented
      description: |                           # Detailed explanation
        Creates a new order in draft status. The order ID must be 
        client-generated (UUID v7 preferred). Returns 201 with Location 
        header. The order can be confirmed via POST /orders/{id}/confirmation.

# BAD - summary matches description
paths:
  /orders:
    post:
      summary: Create order                    # Too similar
      description: Create order                # Duplicate!
```

**Avoid generic phrases:**
- ❌ "Summary", "Description", "Create", "Get", "Update"
- ✅ "Create a new customer order", "Retrieve order details by ID"

### Description Requirements
MUST provide descriptions for:
- API info section
- All paths/endpoints
- All operations (summary + description)
- All parameters
- All schemas and properties
- All responses

### Examples
MUST provide examples for:
- All request bodies
- All response bodies
- All parameters
- All schema properties

### Tags

> **📖 Reference:** For tag usage and naming conventions, see the [Common REST API Rules](../../../api/rest-api-rules.md).

Follow the common rules for all tag conventions, including naming format, logical grouping, global declaration, and operation-level tagging.

```yaml
# Global tags definition (REQUIRED)
tags:
  - name: Orders
    description: Order management operations
  - name: Products
    description: Product catalog operations
  - name: MasterDataLookups    # CamelCase, no spaces
    description: Batch lookup operations for master data

paths:
  /orders:
    get:
      tags:
        - Orders     # MUST match a global tag
      operationId: listOrders

# BAD - missing tags or undeclared tag
paths:
  /products:
    get:
      tags: []       # BAD: empty tags array
    post:
      # BAD: missing tags entirely
      operationId: createProduct
    put:
      tags:
        - Inventory  # BAD: not declared in global tags
```

### README.md Structure (Mandatory)

Every API MUST have a `README.md` file with these sections:
- **Summary** (80-150 chars, same as SUMMARY.md)
- **About** (purpose, problem solved, audience)
- **Main Goal** (business need)
- **Context** (ecosystem, related APIs - if applicable)
- **Getting Started** (authentication, first endpoint)
- **Usage** (environment URLs, base path)
- **Configuration** (scopes, permissions)
- **Example** (curl or code snippet)
- **Documentation** (links to OpenAPI spec, Confluence)
- **Support** (team, Slack channel, Jira project)

### SUMMARY.md Requirements

- **Length**: 80-150 characters
- **Content**: Main purpose of the API
- **Avoid**: Don't repeat API name (already in card title)

```markdown
# GOOD - 113 characters
Read-only API exposing label and alarm master data for product assignment. Provides assignment options and lookups.

# BAD - too short or repeats name
Label API for products.
Label Configuration API provides label configuration...
```

---

## Idempotency and Client-Generated Identifiers

### Aggregate ID Type
- **[MANDATORY]** Use **UUID** for all aggregate and entity identifiers exposed outside your application context
- **[RECOMMENDED]** **UUID v7** is preferred over v4 for performance and debugging benefits
- **UUID v4** is also acceptable when your tech stack lacks UUID v7 support or you need maximum unpredictability
- UUID provides universal uniqueness without coordination between services
- Even entities with low instance counts SHOULD use UUID identifiers

> **💡 Rationale:** For detailed explanation of time-ordering, index fragmentation reduction, cache locality, and debugging benefits, see `rest-api-iopproduct-rationale.instructions.md`.

> **Note:** The original IOP RFC (October 2023) recommended UUID v4 due to wider library support at the time. Since then, UUID v7 support has matured significantly (RFC 9562 published May 2024), making it the preferred choice for new implementations.

**Naming Convention for Identifiers:**

| Suffix | Format | Description | Example |
|--------|--------|-------------|----------|
| `Id` | UUID (v7 preferred, v4 acceptable) | IOP aggregate identifier | `orderId`, `productId` |
| `Code` | String/Number | Legacy system identifier | `storeCode`, `articleCode` |

**URN Format for Ambiguous References:**

When storing a reference to another entity and the **field name alone doesn't clearly convey the entity type**, consider using URN (Uniform Resource Name) format:

```yaml
# When field name is clear - use simple UUID
productId: "550e8400-e29b-41d4-a716-446655440000"  # Clearly a product

# When field name is ambiguous - consider URN format
relatedEntity: "urn:campaign:550e8400-e29b-41d4-a716-446655440000"
assignedTo: "urn:purchase-center:6ba7b810-9dad-11d1-80b4-00c04fd430c8"
```

URN pattern: `urn:<entity-type>:<entity-id>`

```yaml
components:
  schemas:
    Order:
      type: object
      required:
        - id
      properties:
        id:
          type: string
          format: uuid
          description: Unique identifier generated by the client
          example: "08fef0fc-0a22-40c0-8f23-691d169596ec"
        storeCode:
          type: string
          description: Legacy store code from source system
          example: "1234"
```

### Client-Generated IDs
- **[RECOMMENDED]** The **client SHOULD generate the ID** before sending the creation request
- **[BENEFIT]** This achieves **idempotency for free** - retrying a failed request with the same ID won't create duplicates
- **[BENEFIT]** Client doesn't need to wait for the response to know the resource ID

```yaml
# Client generates UUID before POST
POST /v1/orders
{
  "id": "08fef0fc-0a22-40c0-8f23-691d169596ec",
  "items": [...]
}
```

### Creation Response Pattern (CQS/CQRS)
When the client provides the ID, follow the **Command Query Separation** pattern:
- Return **201 Created** with **no response body** for synchronous creation
- Return **202 Accepted** with **no response body** for asynchronous creation
- The client can fetch the resource later using the ID they provided

```yaml
responses:
  '201':
    description: Resource created successfully
    headers:
      Location:
        description: URL of the created resource
        schema:
          type: string
          format: uri
          example: "/v1/orders/08fef0fc-0a22-40c0-8f23-691d169596ec"
  '202':
    description: Creation accepted, resource will be available shortly
    headers:
      Location:
        description: URL where the resource will be available
        schema:
          type: string
          format: uri
```

### Idempotent API Design
- Design APIs as **idempotent** whenever possible
- Use PUT for full replacement (naturally idempotent)
- For POST operations, accept client-provided IDs to enable idempotency
- Consider using `Idempotency-Key` header for operations that cannot use client IDs

---

## HTTP Caching and Optimistic Locking

This section covers two **separate** concerns:
- **Caching**: Reducing unnecessary data transfer using ETags (subsections below)
- **Optimistic Locking**: Preventing lost updates using a `version` field in the request/response body (subsections below)

**IMPORTANT:** These mechanisms serve different purposes and should NOT be mixed:
- Use **ETag** headers for **caching only**
- Use **version field in body** for **optimistic locking only**

### ETag for Cache Validation
ETag is a mechanism for web cache validation that allows conditional requests:
- An ETag is an **opaque identifier** assigned to a specific version of a resource
- When the resource changes, a new ETag is assigned
- ETags are like fingerprints to quickly compare resource versions

### When to Use HTTP Cache
Use ETag-based caching when:
- You have many **read requests** to resources that **vary little in time**
- The underlying idea is to verify if the response is the same as the last response for the resource

**IMPORTANT:** The **producing party** is responsible for verifying that the source data has not changed.

### Cache Validation with Conditional GET

```yaml
components:
  headers:
    ETag:
      description: Entity tag for cache validation
      schema:
        type: string
        example: '"33a64df551425fcc55e4d42a148795d9f25f89d4"'

parameters:
  - name: If-None-Match
    in: header
    description: Return resource only if ETag doesn't match (for caching)
    schema:
      type: string
      example: '"33a64df551425fcc55e4d42a148795d9f25f89d4"'

responses:
  '200':
    description: Resource has changed, returning new version
    headers:
      ETag:
        $ref: '#/components/headers/ETag'
  '304':
    description: Not Modified - client cache is still valid
```

### Optimistic Locking Overview
Optimistic locking prevents **lost updates** when multiple clients modify the same resource concurrently.

**Use the `version` field in the request/response body:**

| Mechanism | Status Code on Conflict |
|-----------|-------------------------|
| `version` field in request/response body | 409 Conflict |

**Why version field (not ETag) for optimistic locking:**
- Keeps locking logic explicit in your domain model
- Works seamlessly with AMIGA API-First generated code (no manual header handling)
- Separates concerns: ETag for caching, version for locking
- Version is part of the business payload, not HTTP infrastructure

### Optimistic Locking with Version Field

**Key Rules:**
1. **[MANDATORY]** Client sends the **current version** they have (from previous GET)
2. **[MANDATORY]** Server validates the version matches before applying the update
3. **[MANDATORY]** Server **MUST return at least the new version** in the response (to enable consecutive modifications)
4. **[RECOMMENDED]** Server **MAY return the full updated resource** (business decision, see Response Body Requirements subsection below)

```yaml
components:
  schemas:
    Product:
      type: object
      required:
        - id
        - version
      properties:
        id:
          type: string
          format: uuid
        version:
          type: integer
          description: Technical version for optimistic locking. Send current version, receive new version.
          example: 3
        name:
          type: string
```

**Example Flow:**
```yaml
# Step 1: Client fetches resource with version
GET /v1/products/123
# Response: { "id": "123", "version": 1, "name": "Product", "price": 100 }

# Step 2: Client sends update with CURRENT version
PUT /v1/products/123
{
  "id": "123",
  "version": 1,  # The version client currently has
  "name": "Updated Product",
  "price": 100
}

# Step 3a: Success - server returns updated resource with NEW version
# Response: 200 OK
# Body: { "id": "123", "version": 2, "name": "Updated Product", "price": 100 }

# Step 3b: Conflict - version doesn't match
# Response: 409 Conflict
# Body: { "code": "VERSION_CONFLICT", "message": "Resource was modified. Current version: 3" }
```

### Response Body Requirements for Modifications

**Modification responses MUST return at least the new `version` to enable optimistic locking.**

Beyond the version, the response body content is a **business decision**:

| Response Option | When to Use |
|-----------------|-------------|
| **Full resource with version** | When clients need updated state for consecutive modifications or UI updates |
| **Version only** | When the operation is semantically complete (e.g., cancellation) and client doesn't need more data |
| **Partial response** | When bandwidth matters or only specific fields are relevant |

**Considerations for choosing:**

| Factor | Full Resource | Version Only |
|--------|---------------|---------------|
| Consecutive modifications needed | ✅ Preferred | ❌ Requires GET |
| Semantic/terminal operations (e.g., cancel) | Optional | ✅ Sufficient |
| Large resources / bandwidth concerns | ⚠️ Consider partial | ✅ Preferred |
| Server-computed fields needed by client | ✅ Preferred | ❌ Requires GET |

**Examples:**

```yaml
# Full resource - good for updates where client continues editing
PUT /v1/products/123
# Response: { "id": "123", "version": 2, "name": "Updated", "price": 100 }

# Version only - good for terminal operations like cancellation
POST /v1/reservations/456/cancellation
# Response: { "version": 3 }  # Reservation is cancelled, client doesn't need more

# Version only - also acceptable for semantic operations
POST /v1/orders/789/confirmation  
# Response: { "version": 2, "status": "confirmed" }  # Minimal relevant data
```

**The only hard requirement:** Always include the new `version` so clients can perform subsequent modifications if needed.

### When NOT to Use Optimistic Locking

Optimistic locking adds complexity. Skip it when:

| Scenario | Reason |
|----------|--------|
| **Append-only resources** | No concurrent updates possible (e.g., logs, events) |
| **Single-owner resources** | Only one client ever modifies the resource |
| **Idempotent operations** | Repeated updates produce the same result (e.g., setting a flag) |
| **Last-write-wins is acceptable** | Business allows overwrites without conflict detection |
| **High-frequency low-value updates** | Cost of conflict handling exceeds value (e.g., view counters) |

**Decision Tree for LLM Agents:**
```
IF resource can be modified by multiple clients concurrently
  AND lost updates would cause business problems
  → ADD version field to schema (required: true)
  → Return 409 Conflict on version mismatch

ELSE IF resource is append-only (logs, events, audit trail)
  → NO version field needed

ELSE IF resource has single owner (user profile, personal settings)
  → version field OPTIONAL (nice for debugging, not required)

ELSE IF updates are idempotent (setting a boolean flag)
  → NO version field needed (repeated updates are safe)

ELSE IF business explicitly accepts last-write-wins
  → NO version field needed (document this decision)
```

### Error Codes for Concurrency

| Scenario | Status Code | Description |
|----------|-------------|-------------|
| `If-None-Match` header mismatch (caching) | **412 Precondition Failed** | Cache validation failed |
| Version field mismatch (body) | **409 Conflict** | Optimistic locking conflict |
| Duplicate unique key | **409 Conflict** | Business rule violation |

---

## API Classification and Types

### API Types
APIs MUST be classified based on their operation type:

| Type | Description | Use Case |
|------|-------------|----------|
| **Application** | APIs targeted to end-user applications | Frontend-facing APIs |
| **Shell** | Domain services with accepted downtime | Non-critical domain APIs |
| **Kernel** | Domain services requiring high availability | Critical domain APIs |

### API Publication Rules
- APIs MUST be published in **Janus** (API Gateway) **without the projectId prefix**
- Consumers should NOT be aware of the internal project implementing the API
- This allows transparent migration between microservices or Azure functions

```yaml
# GOOD - Consumer-facing path (published in Janus)
/api/v1/products

# BAD - Internal path exposed (avoid)
/projectkey/api/v1/products
```

---

## Request Traceability

### Distributed Tracing Standard
APIs MUST support **W3C Trace Context** propagation using the `traceparent` header for distributed tracing across services. This follows the OpenTelemetry standard and enables end-to-end request visibility.

**Header Specification:**
- **`traceparent`**: W3C Trace Context header containing trace-id, parent-id, and trace-flags
- Format: `{version}-{trace-id}-{parent-id}-{trace-flags}` (e.g., `00-4bf92f3577b34da6a3ce929d0e0e4736-00f067aa0ba902b7-01`)

> **Do NOT document `traceparent` in OpenAPI specs.** The trace header is an **infrastructure concern**, not part of the API contract:
> - AMIGA Framework middleware handles trace propagation **transparently**
> - HTTP headers are **optional by nature** — clients can always add custom headers
> - API consumers don't need to know about tracing — it's for **observability teams**
> - Adding it to every operation creates **unnecessary boilerplate** without value
>
> The trace context support is an **implementation detail** of the service runtime, not something API consumers interact with directly.

### Traceability Best Practices (Implementation)
These are **implementation guidelines** for service developers, NOT OpenAPI documentation requirements:

- **Accept and propagate** `traceparent` header from incoming requests (handled by middleware)
- **Generate a new trace** if `traceparent` is not provided by the caller
- **Propagate trace context** to ALL downstream API calls (HTTP, messaging, database)
- **Include trace ID in error responses** for debugging and support (see below)

```yaml
# Include traceId in error responses using the Problem schema extension (see Error Handling section)
responses:
  '500':
    description: Internal Server Error
    content:
      application/problem+json:
        schema:
          allOf:
            - $ref: '#/components/schemas/Problem'
            - type: object
              properties:
                traceId:
                  type: string
                  description: W3C Trace Context trace ID for debugging
                  example: "4bf92f3577b34da6a3ce929d0e0e4736"
        example:
          type: "https://api.inditex.com/problems/internal-error"
          title: "Internal Server Error"
          status: 500
          detail: "An unexpected error occurred."
          instance: "/orders/123"
          traceId: "4bf92f3577b34da6a3ce929d0e0e4736"
```

### Tracing Correlation
- The `trace-id` portion of `traceparent` can be used to correlate logs, metrics, and traces
- Tracing information is available in application logs via MDC (Mapped Diagnostic Context)
- Use tracing tools (e.g., Grafana Tempo) to visualize the full request flow across services
- Sampling decisions are made at the trace root and propagated downstream

---

## Things LLMs MUST NOT Generate

> **Critical Anti-Patterns:** When generating or modifying REST APIs, LLM agents MUST avoid these common mistakes:

### Schema and Field Anti-Patterns
- ❌ **Server-generated IDs** — Use client-generated UUIDs (v7 preferred) for idempotent creation
- ❌ **OFFSET pagination for large datasets** — Use cursor-based pagination
- ❌ **Inconsistent filter naming** — Use `min`/`max` prefix for numeric ranges, `from`/`to` suffix for date ranges
- ❌ **`required: true` on audit fields** — `createdDate`, `modifiedDate`, `createdBy` are response-only
- ❌ **Returning response body on POST create** — Follow CQS: return 201 + Location header only
- ❌ **Empty `items: {}` in arrays** — Always specify the item type

### URL and Naming Anti-Patterns
- ❌ **Verbs in URLs** — Use `/orders/{id}/confirmation` NOT `/orders/{id}/confirm`
- ❌ **snake_case or UPPERCASE** — Use camelCase for fields, kebab-case for URL paths
- ❌ **`Dto` suffix on schemas** — Use `Order`, not `OrderDto` or `OrderResponse`
- ❌ **Generic operationIds** — Use `createOrder`, not `postOrders`
- ❌ **Duplicate summary and description** — Summary should be short, description detailed

### Error Handling Anti-Patterns
- ❌ **`Content-Type: application/json` for errors** — Use `application/problem+json` (RFC 9457)
- ❌ **412 for version conflicts in body** — Use 409 Conflict (412 is for header preconditions only)
- ❌ **404 for empty collections** — Return 200 with empty array
- ❌ **Mixing URI and code formats in `type`** — Be consistent within an API

### Security and Configuration Anti-Patterns
- ❌ **HTTP URLs in production** — Always use HTTPS
- ❌ **Operation-level servers** — Define servers only at the global level
- ❌ **Undeclared tags** — All operation tags MUST be in the global `tags` array
- ❌ **Unused schemas** — All components MUST be referenced

### Versioning Anti-Patterns
- ❌ **Header-based API versioning** — Use URL path versioning (`/v1/`)
- ❌ **Missing version field for updates** — Include version for optimistic locking

---

## Topics Delegated to Common Rules

The following topics are **NOT covered** in this IOP Product-specific document. For these topics, **always refer to the [Common Inditex REST API Rules](../../../api/rest-api-rules.md)**:

### Fully Delegated Topics

| Topic | Reason | Reference |
|-------|--------|----------|
| **OpenAPI file structure** | Standard Inditex structure with metadata.yml | Common Rules - File Organization |
| **URL path design** | Standard lowercase, kebab-case, plural nouns | Common Rules - Path Design |
| **operationId conventions** | Standard verbNoun camelCase format | Common Rules - Operation IDs |
| **Schema design** | Field naming, enums, data types, nullable fields | Common Rules - Schema Design |
| **Input validation** | maxLength, minimum/maximum, maxItems | Common Rules - Input Validation |
| **Backward compatibility** | Postel's Law, breaking changes | Common Rules - Versioning |
| **External references** | Relative $ref, no unused components | Common Rules - References |
| **Inheritance (allOf/oneOf)** | Discriminator usage, polymorphism | Common Rules - Schema Composition |
| **Tags usage and naming** | Follow standard conventions from common rules | Common Rules - OpenAPI Tags |
| **Total count (totalItems)** | Optional field handling defined in common rules | Common Rules - Pagination |
| **Contact information format** | Standard Inditex format applies | Common Rules - Metadata |
| **Parameter naming conventions** | Standard camelCase/kebab-case applies | Common Rules - Path Design |
| **Enum naming conventions** | Standard UPPER_SNAKE_CASE applies | Common Rules - Schema Property Naming |
| **Date/Time format standards** | ISO 8601 is universal | Common Rules - Schema Property Naming |
| **Response wrapping for arrays** | Standard Inditex pattern applies | Common Rules - Response Format |
| **File upload/download patterns** | Not specific to IOP Product | Common Rules or API White Paper |
| **Webhook design** | Not specific to IOP Product | Common Rules or API White Paper |
| **Rate limiting headers** | Handled by Janus API Gateway | Common Rules - Security |
| **CORS configuration** | Infrastructure concern | Common Rules - Security |

### Partially Covered Topics

| Topic | IOP Product Adds | Common Rules Cover |
|-------|------------------|--------------------|
| **Pagination** | Prefers cursor-based, UUID v7 integration | All pagination mechanics |
| **Error handling** | Business operation errors | RFC 9457 structure, all HTTP codes |
| **Versioning** | API classification (Shell/Kernel) | Version format, lifecycle |
| **Security** | Permission documentation format | Security schemes, OAuth2 config |
| **Internationalization** | ISO 639-1 + IETF support | Header format, fallback logic |

**Agent Guidance:** If asked about a topic not listed in the IOP Product guidelines table of contents, search the common rules first before answering or inventing rules.

---

## Quick Reference Checklist

Before submitting an API specification, verify:

**API Registration:**
- [ ] API registered in `/apis/metadata.yml` with correct `name`, `api-spec-type`, and `definition-path`
- [ ] `SUMMARY.md` present with 80-150 character description (no placeholder content)
- [ ] `README.md` present with usage examples and documentation links

**API Structure:**
- [ ] `info` section complete with title (no 'API' or 'REST' suffix), version, description, and contact
- [ ] All paths use lowercase and kebab-case
- [ ] All operationIds are unique and follow verbNoun pattern
- [ ] All fields use camelCase
- [ ] Date/DateTime fields have proper suffixes
- [ ] All schemas have descriptions and examples
- [ ] Cursor-based pagination implemented for collection endpoints
- [ ] Error responses follow RFC 9457 Problem Details format (application/problem+json)
- [ ] Security scheme properly configured
- [ ] Maximum 15 global tags
- [ ] All references are relative
- [ ] No breaking changes (for minor/patch versions)

**IOP Product Guidelines:**
- [ ] Aggregate identifiers use UUID format (v7 preferred, v4 acceptable)
- [ ] `Id` suffix for UUIDs, `Code` suffix for legacy identifiers
- [ ] Client-generated IDs for idempotent creation
- [ ] Creation endpoints return 201/202 without response body (CQS pattern)
- [ ] API has single responsibility (BC, BFF, or Integration - not mixed)
- [ ] Business operations use noun-based sub-resources (not verbs in URL)
- [ ] Version field defined for optimistic locking (not ETag)
- [ ] Modification responses include at least the new version
- [ ] Correct error codes: 409 for version/business conflicts, 412 for cache validation only
- [ ] DELETE returns 204 No Content
- [ ] API classified as Application, Shell, or Kernel type
- [ ] Published in Janus without projectId prefix
- [ ] Content-Type: application/json for all requests/responses with body
- [ ] Rate limiting configured in Janus (429 response documented)
- [ ] Cross-domain data access only through APIs
- [ ] `Accept-Language` header supported for localized content (ISO 639-1 codes)
- [ ] **Permission documented in every operation description** (BC: `AggregateRoot.Operation`, BFF: `Product.Purpose.Operation`)

---

*Last updated: November 2025*
*Sources:*
- *Inditex API White Paper v1.16.0*
- *IOP Product Core Documentation*
- *IOP Compras RFCs*
- *Inditex Observability Documentation (Traces)*
- *AMIGA Java Framework Distributed Tracing*
- *RFC 9457 - Problem Details for HTTP APIs*
- *CAC Moya Agent REST API Rules*
