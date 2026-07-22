---
description: Mandatory RESTful OpenAPI design standards across API specifications. Each section includes actionable rules and good and bad examples.
author: APIOFFICE Team
version: 1.0
tags: ["api-rest", "api", "rules", "best-practices", "mandatory", "openapi" ]
globs: ["**/*.yml", "metadata*.yml"]
applyTo: "**/openapi-rest.yml"
---

# OpenAPI Design Rules Guide

This document enforce RESTful OpenAPI design standards across your API specifications. Each section includes actionable rules, good and bad examples, and prompts you can use to validate your spec interactively.

# OpenAPI Generation Instructions for Inditex

1. `ALWAYS` generate specifications using OpenAPI **version 3.0 only** (e.g., openapi: 3.0.4).
2. `ALWAYS` apply Inditex-specific **instructions rules** and criteria **over any general or pretrained knowledge**.
3. `ALWAYS` validate against **Inditex-specific design conventions**, **not just OpenAPI standards**.
4. `ALWAYS` repeat the checking **loop until full compliance** is achieved.
5. `ALWAYS` run **multiple validation** checks **after generating** the openapi specification
6. `ALWAYS` reference **jfrog shared** and **global error models**
7. `ALWAYS` ensure the OpenAPI spec is **well-formed** and adheres to Inditex standards.
8. `ALWAYS` ensure the OpenAPI spec is complete and **includes all required elements**.
9. `ALWAYS` ensure the OpenAPI spec is consistent with the **latest Inditex API design** guidelines.
11. `ALWAYS` ensure the OpenAPI spec is properly documented with **clear descriptions and examples**.
12. `ALWAYS` ensure the OpenAPI spec is properly **structured and organized** for maintainability.
13. `ALWAYS` ensure the OpenAPI spec is properly **tested and validated** against the defined rules.
14. `ALWAYS` ensure the OpenAPI spec **contains examples** for all parameters and responses.
15. `ALWAYS` ensure the **defaults values** are set and **valid where applicable**.
16. `ALWAYS` ensure the OpenAPI spec **security rules** are properly defined and enforced.
17. `NEVER` generate OpenAPI specifications that do **not follow the Inditex rules**.
18. `NEVER` generate **unreferenced or unused components** in the OpenAPI spec.
19. `Confirm` **all required rules are satisfied**.

# 📚 Table of Contents
- [General API Design Principles](#general-api-design-principles)
- [API Structure and Organization](#api-structure-and-organization)
- [Tags Usage](#openapi-tags-usage-rules)
- [Semantic Versioning](#openapi-versioning-rules)
- [Commons & Metadata](#openapi-design-rules)
- [Example Enforcement](#openapi-example-definition-rules)
- [HTTP Verb Mapping](#restful-action-to-http-verb-mapping-rules)
- [Pagination Structure](#openapi-pagination-and-response-structure-rules)
- [Path & Parameter Naming](#openapi-path-design-rules)
- [Schema Property Naming](#openapi-schema-property-naming-rules)
- [Inheritance & polymorphism](#inheritance-and-polymorphism)
- [Security Rules](#openapi-security--schema-rules)
- [HTTP Status Code Rules](#http-status-code-rules-for-openapi)
- [Shared Error Definitions Rules](#shared-error-definitions)

---

# General API Design Principles

🔑 **Core Principles**

- Follow RESTful design patterns and principles
- Use consistent naming conventions across all API elements
- Design APIs that are secure, consistent, and easy to use
- Follow the principle of least privilege for security
- Use semantic versioning for API versions

---

# API Structure and Organization

## File Organization

✅ **Best Practice**: Split large API specifications into multiple files for better maintainability

```text
openapi-rest.yml (main file) + separate files for each resource
```

❌ **Avoid**: One large monolithic OpenAPI file


✅ **Example Structure to metadata.yml file**:

`ALWAYS include the metadata.yml` file in the root of the API specification folder. This file contains essential metadata about the API, such as name, version, description, and contact information.

```text

```yaml
api:
  name: "My API"
  version: "0.2.1"
  definition: openapi-rest.yml
  type: kernel
  visibility: TEAM
  description: REST API intended for showing Schema Sets structure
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

✅ **Recommended Structure**:

```text
/apis/
  /books/
    books.yml
  /users/
    users.yml
  /libraries/
    libraries.yml
  openapi-rest.yml (main file)
  metadata.yml (metadata file)
  readme.md (documentation file)
```

## Imports

✅ **Import directly used refs only**:

❌ **Avoid importing nested imports if not used in the file directly, components are inherited if the path is imported**:

## File Naming

✅ **Consistent Naming**:

```text
books.yml, users.yml, libraries.yml
```

❌ **Avoid**:

```text
BooksAPI.yml, users_api.yml, Library-API.yml
```

## Component Organization

❌ **Avoid naming conflicts between domain concepts and OpenAPI components in folders**

✅ **Organize schemas by domain**:

```text
/apis/
  /domain1/
    schemas.yml  # Contains schemas specific to domain1
  /domain2/
    schemas.yml  # Contains schemas specific to domain2
  /shared/
    schemas.yml  # Contains only common/shared schemas
```

❌ **Avoid keeping all schemas in a single file**:

```text
/apis/
  /shared/
    schemas.yml  # Contains ALL schemas from all domains
```

## Component References

✅ **Use $ref for Components**:

```yaml
paths:
  /books/{bookId}:
    $ref: 'books/books.yml#/paths/~1books~1{bookId}'
```

## Components naming

🛡️ **Ensure each schema name does not collide with similar ones**

Using some case variants of the same name can cause issues in code generation tools.

✅ **Good**

```yaml
components:
  schemas:
    user:
      type: object
      properties:
        id:
          type: integer
        name:
          type: string
    # 😃 Appropriate name, clearly different from 'user'
    UserDetails:
      type: object
      properties:
        userId:
          type: integer
        email:
          type: string
```

❌ **Bad**

```yaml
components:
  schemas:
    user:
      type: object
      properties:
        id:
          type: integer
        name:
          type: string
    # 🤒 Wrong name, too similar to 'user'
    User:
      type: object
      properties:
        userId:
          type: integer
        email:
          type: string
```

## Path Organization

✅ **Group Related Paths with Comments**:

```yaml
paths:
  # Books
  /books:
    $ref: 'books/books.yml#/paths/~1books'

  # Users
  /users:
    $ref: 'users/users.yml#/paths/~1users'
```

---

# OpenAPI Tags Usage Rules

These rules ensure proper tagging is used in OpenAPI specifications for both global documentation and operation-level organization.

## 🏷️ Global `tags` Must Be Defined in Root Spec

The root OpenAPI document must define a `tags` array describing available operation groups.

✅ **Good**:
```yaml
tags:
  - name: Users
    description: Operations related to user management
  - name: Orders
    description: Manage customer orders
```

❌ **Bad**:
```yaml
# missing global tags
```

## 🔖 Each Operation Must Include a Non-Empty `tags` Array

All operations must be tagged with at least one tag from the global `tags` array.

✅ **Good**:
```yaml
paths:
  /users:
    get:
      tags: [Users]
      summary: Retrieve user list
```

❌ **Bad**:
```yaml
paths:
  /users:
    get:
      tags: []          # ❌ empty array
```

❌ **Also Bad**:
```yaml
paths:
  /users:
    get:
      summary: Retrieve user list   # ❌ missing tags
```

## 🔤 Tags names should be written in PascalCase

✅ **Good**:
```yaml
tags:
  - name: Users
    description: Operations related to user management
  - name: OrdersManagement
    description: Manage customer orders
```

❌ **Bad**:
```yaml
tags:
  - name: users  # ❌ lowercase
    description: Operations related to user management
```

❌ **Also Bad**:
```yaml
tags:
  - name: orders_management # ❌ snake_case
    description: Manage customer orders
  - name: users-management # ❌ kebab_case
    description: Operations related to user management
```

## 📌 Tags Should Match Global Definitions

Each operation-level tag should correspond to a name declared in the root `tags`.

✅ **Good**:
```yaml
# root
tags:
  - name: products
    description: Product catalog operations

# operation
paths:
  /products:
    get:
      tags: [products]
```

❌ **Bad**:
```yaml
# root
tags:
  - name: orders

# operation
paths:
  /products:
    get:
      tags: [products]   # ❌ tag not defined globally
```

## 📝 Design Tip: How many tags are appropriate?

- Less than 5 tags usually means a too broad approach. The tags lose value, since most operations are grouped under a few tags. Unless the API is too small and limited to a little set of entities, you should try to use more than 5 tags.
- The tags recommended range is 5 to 10 tags per API. It should be enough for most APIs.
- Up to 12–15 tags can be used for very large, multi-domain APIs, when they cannot be reasonably split into multiple OpenAPI specs
- Using more than 15 tags is usually a sign that the API should be split into multiple specifications for maintainability and consumer experience. Do not overcome this limit.

## 📝 Design Tip

Tags improve documentation grouping in Swagger UI and help identify API domains. Ask:

> “Validate that all operations are tagged and tags are declared globally”

---

# OpenAPI Versioning Rules

These rules ensure consistent semantic versioning practices in API specifications.

## 🔢 Semantic Versioning Required

All OpenAPI specs **MUST** use [Semantic Versioning](https://semver.org) in the `info.version` field.
The format **MUST** follow: `MAJOR.MINOR.PATCH` (e.g., 1.0.0).
The `info.version` value **SHOULD** start from 1.0.0 as starting point of semantic versioning strategy.

✅ **Good**:
```yaml
info:
  version: "2.1.0"
```

❌ **Bad**:
```yaml
info:
  version: "v1"           # ❌ Not semantic
```

❌ **Also Bad**:
```yaml
info:
  version: "1.0"          # ❌ Incomplete semver
```

## 🧪 Design Tip

Use semantic versioning to communicate compatibility:
- MAJOR: Breaking changes
- MINOR: New features, backward-compatible
- PATCH: Bug fixes

Ask:
> "Check that all OpenAPI specs use semantic versioning in `info.version`" to validate automatically during review.

---

# OpenAPI Design Rules

These rules define how OpenAPI specifications must be structured to ensure quality, consistency, and maintainability.

## ✅ You MUST identify resources

The fundamental concept in any REST API is the resource.

- A resource is an object with a type, associated data, relationships to other resources
- Exist a set of methods that operate on resources.
- It is not an exact science to correctly identify resources.
- Your entities can be uniquely identified and manipulated - (e.g., a document, video, device, repository).

## 📝 Design tip

REST is about nouns. Once you have identified the resources, you should use plural nouns to name them in the URLs.
This means the API will handle collections of resources, being able to retrieve, update or delete one or more.

## ✅ Required Metadata

- Every OpenAPI spec must include valid `info.contact.email`.
- The `info.contact.url` must be a properly formatted URI (e.g., starts with `https://`).

## 📝 Summary and Description

- Every endpoint must include a **`summary`** and **`description`** are both present and not identical or overly similar.
- **`summary`** must be short and action-oriented, while **`description`** should provide useful context and details.
- **`description`** must explain behavior, side effects, and use cases in clear language.
- The summary must **not repeat** or match the `description`.
- Avoid generic phrases like **`Summary**, **Description** or **Create**.

## 📦 Response Format

- `GET` operations with 2xx responses must **not return a root-level array**.
- Instead, wrap responses in a named object such as:

  ```json
  {
    "items": [ ... ]
  }

## Require `operationId` in All OpenAPI Operations

Each operation in the OpenAPI specification **must define an `operationId`**. This helps ensure client generators, testing tools, and documentation systems can uniquely identify operations.

### 🆔 Why It Matters

- `operationId` is used to generate method names in client SDKs.
- Without it, auto-generated clients can have collisions or unclear function names.
- It improves maintainability and tool compatibility.

### ✅ Rule

Every HTTP method under a path must include a non-empty `operationId`.

✅ **Good**:
```yaml
paths:
  /users:
    get:
      operationId: listUsers
      summary: List users
      responses:
        '200': { description: OK }
```

❌ **Bad**:
```yaml
paths:
  /users:
    get:
      summary: List users
      responses:
        '200': { description: OK }
      # ❌ missing operationId
```

### 📝 Design Tip

Write `operationId` in order to meet the following requirements:

- It **MUST** be **unique** across the spec.
- Its format **SHOULD** be verbNoun[Qualifier] in camelCase (no hyphens).
- It **MUST** start with a letter or an underscore.
- Subsequent characters **MUST** be letters, numbers, or underscores.
- It **SHOULD** not include HTTP method (get, post, etc.) redundantly in a second spot, or path fragments like /v1.
- It **SHOULD** not include transport or vendor terms (e.g., Rest, Http, Api).
- It **SHOULD** be action-oriented; the verb must reflect intent. Check table below.

| Intent                         | Canonical Verb                                           |
|--------------------------------|----------------------------------------------------------|
| Retrieve a single resource     | get                                                      |
| Retrieve a collection          | list                                                     |
| Create                         | create                                                   |
| Replace (PUT)                  | upsert or replace (pick one per API and stay consistent) |
| Partial update                 | update or patch (pick one per API and stay consistent)   |
| Delete                         | delete                                                   |
| Search with filters (POST/GET) | search                                                   |
| State change/action            | a domain verb, e.g., confirm, cancel, reserve, exchange  |

✅ **Good**:

```yaml
paths:
  /users:
    get:
      operationId: listUsers # searchUsers if filtering parameters are defined
      summary: List users
      responses:
        '200': { description: OK }
    post:
      operationId: createUser
      summary: Create user
      responses:
        '201': { description: Created}
    put:
      operationId: replaceUser
      summary: Replace user
      responses:
        '200': { description: OK }
    patch:
      operationId: updateUser
      summary: Update user
      responses:
        '200': { description: OK }
    delete:
      operationId: deleteUser
      summary: Delete user
      responses:
        '204': { description: No content }
```

❌ **Bad**:

```yaml
paths:
  /users:
    get:
      summary: List users
      operationId: list-users # hyphen is not allowed
      responses:
        '200': { description: OK }
    post:
      operationId: createUserPost # Do not include 'Post'.
      summary: Create user
      responses:
        '201': { description: Created}
    put:
      operationId: replaceUserRest # Do not include 'Rest'
      summary: Replace user
      responses:
        '200': { description: OK }
    patch:
      operationId: modifyUser # Should be 'updateUser' or 'patchUser'
      summary: Modify user
      responses:
        '200': { description: OK }
    delete:
      operationId: DeleteUser # Should be camelCase
      summary: Delete user
      responses:
        '204': { description: No content }
```

Ask:
> “Check all operations include operationId and suggest improvements to naming consistency”

---

# OpenAPI Example Definition Rules

- Always enforce the presence of `example` values on parameters and schema properties to ensure consistency and documentation quality.
- Always generate realistic and `valid example values for all parameters`, request bodies, and responses.
- Always validate all `examples` against their schemas to `ensure consistency and correctness`.
- Always ensure that `examples` are `not empty strings`.
- Always ensure that `examples` are `not null`.

## 🔣 Parameters Must Have Examples (Paths)

- Every parameter defined within a path must include an `example`.
- Always provide a meaningful `example` that reflects the expected value.

✅ **Good**:
```yaml
parameters:
  - name: userId
    in: path
    required: true
    schema:
      type: string
      example: "abc123"
```

❌ **Bad**:
```yaml
parameters:
  - name: userId
    in: path
    required: true
    schema:
      type: string
      # missing example
```

❌ **Bad**:
```yaml
parameters:
  - name: userId
    in: path
    required: true
    schema:
      type: string
      example: null  # ❌ example cannot be null
```

❌ **Bad**:
```yaml
parameters:
  - name: userId
    in: path
    required: true
    schema:
      type: string
      example: ""  # ❌ empty example
```

## 🔣 Parameters Must Have Examples (Components)

Always all parameters defined under `components.parameters` must include an `example`.

✅ **Good**:
```yaml
components:
  parameters:
    storeId:
      name: storeId
      in: path
      required: true
      schema:
        type: string
        example: "10701"
```

❌ **Bad**:
```yaml
components:
  parameters:
    storeId:
      name: storeId
      in: path
      required: true
      schema:
        type: string
        # missing example
```

❌ **Bad**:
```yaml
components:
  parameters:
    storeId:
      name: storeId
      in: path
      required: true
      schema:
        type: string
        example: null  # ❌ example cannot be null
```

❌ **Bad**:
```yaml
components:
  parameters:
    storeId:
      name: storeId
      in: path
      required: true
      schema:
        type: string
        example: ""  # ❌ empty example
```

## 🧬 Properties Must Include Examples

Each schema property (except complex ones like objects/arrays) must include an `example`.

✅ **Good**:
```yaml
type: object
properties:
  name:
    type: string
    example: "Zara"
  age:
    type: integer
    example: 30
```

❌ **Bad**:
```yaml
type: object
properties:
  name:
    type: string
    # missing example
  age:
    type: integer
    # missing example
```

## 📝 Documentation Tip

Providing examples improves:
- Mock server generation
- Documentation rendering
- Consumer understanding

Ask:
> "Scan the spec for any missing examples in parameters or properties"
to apply these rules automatically.

---

# RESTful Action to HTTP Verb Mapping Rules

These rules define how to model actions in REST APIs using the correct HTTP methods. Actions should be expressed via standard HTTP verbs applied to resource-based paths—not embedded in the path itself.

## ⚙️ Use HTTP Verbs to Represent Actions

You MUST map actions to standard HTTP methods where possible. Avoid encoding actions in the URL (e.g., `/cancel`, `/execute`, `/create`). Resources should drive API design.

### 🆕 Create a New Resource → `POST`

✅ **Good**:
```yaml
paths:
  /users:
    post:
      summary: Create a new user
```

❌ **Bad**:
```yaml
paths:
  /users/create:   # ❌ action in path
    post:
```

### 📖 Read/List/Find → `GET`

✅ **Good**:
```yaml
paths:
  /orders:
    get:
      summary: Get list of orders
```

❌ **Bad**:
```yaml
paths:
  /orders/find:    # ❌ action keyword in path
    get:
```

### 🔄 Create or Update (Upsert) → `PUT`

✅ **Good**:
```yaml
paths:
  /users/{userId}:
    put:
      summary: Create or update user profile
```

❌ **Bad**:
```yaml
paths:
  /users/{userId}/createOrUpdate:   # ❌ action in path
    put:
```

### ✏️ Update Existing Resource Only → `PATCH`

✅ **Good**:
```yaml
paths:
  /products/{productId}:
    patch:
      summary: Update partial product info
```

❌ **Bad**:
```yaml
paths:
  /products/updatePartial:   # ❌ action embedded in path
    patch:
```

### ❌ Delete Resource → `DELETE`

✅ **Good**:
```yaml
paths:
  /carts/{cartId}:
    delete:
      summary: Remove cart
```

❌ **Bad**:

```yaml
paths:
  /carts/{cartId}/remove:   # ❌ action verb in path
    post:
```

## 📝 Design Tip

REST is about nouns (resources), not verbs (actions). Let the HTTP method do the work. Ask:

> “Scan my paths for embedded actions and suggest refactors using standard HTTP verbs”

---

# OpenAPI Pagination and Response Structure Rules

These rules ensure that paginated responses follow the correct structure and naming conventions.

## 📦 Encapsulate List Responses in Objects

Paginated GET responses for list endpoints (e.g., `/users`, `/products`) **must return an object**, not a raw array.

✅ **Good**:
```yaml
paths:
  /users:
    get:
      responses:
        '200':
          content:
            application/json:
              schema:
                type: object
                properties:
                  data:
                    type: array
                    items:
                      $ref: '#/components/schemas/User'
```

❌ **Bad**:
```yaml
paths:
  /users:
    get:
      responses:
        '200':
          content:
            application/json:
              schema:
                type: array
                items:
                  $ref: '#/components/schemas/User'
```

## 🧭 Use a `data` Property to Encapsulate the Array

All item collections must be nested inside a `data` property.

✅ **Good**:
```yaml
type: object
properties:
  data:
    type: array
    items:
      type: object
```

❌ **Bad**:
```yaml
type: object
properties:
  users:
    type: array
```

## 🔢 Pagination Parameters Must Include `limit` and `offset`

When paginating, the response must reflect the query structure with `limit` and `offset` metadata.

✅ **Good**:
```yaml
type: object
required: [data, pagination]
properties:
  data:
    type: array
  pagination:
    type: object
    required: [limit, offset]
    properties:
      limit:
        type: integer
        example: 20
      offset:
        type: integer
        example: 0
```

❌ **Bad**:
```yaml
type: object
properties:
  data:
    type: array
  pagination:
    type: object
    # missing limit and offset
```

## 🔢 Pagination response may include `total` or `hasMore`

`total` field returns the number of elements in the collection, while `hasMore` informs of whether there are more elements to query or not.
Both fields are optional, but they **SHOULD NOT** be used together.

✅ **Good**:
```yaml
type: object
required: [data, pagination]
properties:
  data:
    type: array
  pagination:
    type: object
    required: [limit, offset]
    properties:
      limit:
        type: integer
        example: 20
      offset:
        type: integer
        example: 0
      total:
        type: integer
        example: 1000
```

✅ **Also Good**:
```yaml
type: object
required: [data, pagination]
properties:
  data:
    type: array
  pagination:
    type: object
    required: [limit, offset]
    properties:
      limit:
        type: integer
        example: 20
      offset:
        type: integer
        example: 0
      hasMore:
        type: boolean
        example: true
```

❌ **Bad**:
```yaml
type: object
properties:
  data:
    type: array
  pagination:
    type: object
    required: [limit, offset]
    properties:
      limit:
        type: integer
        example: 20
      offset:
        type: integer
        example: 0
      total:
        type: integer
        example: 1000
      hasMore:
        type: boolean
        example: true
    # Both 'total' and 'hasMore' are present.
```

## 🔗 HATEOAS Links Should Be Fully Defined

Array Links Must Include `rel` and `href`.

✅ **Good**:
```yaml
pagination:
  type: object
  required: [limit, offset]
  properties:
    limit:
      type: integer
      example: 20
    offset:
      type: integer
      example: 0
    links:
      type: array
      items:
        type: object
        required: [rel, href]
        properties:
          rel:
            type: string
            enum: [SELF, PREV, NEXT, FIRST]
            example: "SELF"
          href:
            type: string
            example: "https://api.example.com/users?limit=20&offset=0"
        examples:
          - rel: "SELF"
            href: "https://api.example.com/users?limit=20&offset=0"
          - rel: "NEXT"
            href: "https://api.example.com/users?limit=20&offset=20"
          - rel: "PREV"
            href: "https://api.example.com/users?limit=20&offset=-20"
          - rel: "FIRST"
            href: "https://api.example.com/users?limit=20&offset=0"
```

❌ **Bad**:
```yaml
links:
  type: object
  properties:
    next: { type: string }
    # missing self, prev, first
```

## 📝 Design Tip

Use these conventions to ensure consumer compatibility and to support auto-pagination handling in clients.

Ask:
> "Ensure list responses follow pagination structure with limit, offset, and links"

---

# OpenAPI Path Design Rules

These rules enforce naming consistency, RESTful best practices, and safe parameterization in API path definitions.

## Avoid equivalent and ambiguous paths

Paths **MUST** be unique and unambiguous to avoid routing conflicts. Follow OpenAPI specification version 3.0.4 to design paths

- Two paths are considered **equivalent** if they are identical after applying path templating.
- Allow literals when followed by additional segments.
- According to the same specification, two paths are **ambiguous** if they match the same concrete path, but it's unclear which one should handle the request.

### Use a single canonical parameter name per resource to avoid equivalent paths

Paths that differ only by parameter name are equivalent and MUST NOT coexist

❌ **Bad**:

```url
/users/{id}
/users/{userId}
```

✅ **Good**:

```url
/users/{userId}
```

### Avoid collisions between literals and parameters at the same level

A fixed segment MUST NOT be confused with a parameter value

⚠️ **Warning**:

```url
/users/{id}
/users/active
```

✅ **Good**:

```url
/users/{id}
/users/statuses/active
```

These may lead to ambiguous resolution:

⚠️ **Warning**:

```url
/{entity}/me
/books/{id}
```

✅ **Good**:

```url
/entities/{entity}/me
/books/{bookId}
```

### Validation guidance

**MANDATORY**: Before generating ANY endpoint, you MUST perform the following validation. This validation is of a **HIGH IMPORTANCE**. API certification service contains a rule that will prevent the API from being published if ambiguous or equivalent paths are found.

**MANDATORY**: Two paths conflict only if they have compatible segment counts and every segment can match pairwise, considering literals and parameters.
A literal-vs-parameter difference alone is not enough to declare ambiguity if one path requires additional trailing segments that the other path does not have.

#### Step 1: Check for Equivalent Paths

- List ALL existing paths with parameters
- A literal segment that could collide with a parameter is acceptable if it introduces a longer, more specific path
  - Example: `/users/{id}` and `/users/me/subscriptions` are NOT equivalent because the second path is more specific and cannot be confused with the first one.
- Check if the new path matches any existing pattern after parameter substitution
- **STOP and REFUSE** if equivalent paths are detected

#### Step 2: Check for Ambiguous Paths

- Identify if the new path contains:
  - Static segments that could match existing path parameters (e.g., `/users/active` vs `/users/{id}`)
  - Path parameters that could match existing static segments, except when the static segment is part of a longer path, e.g., `/users/{id}` vs `/users/statuses/active`
- **STOP and ASK** the user about their intentions if ambiguity is detected

#### Step 3: User Confirmation Required

**When ambiguous paths are detected, you MUST**:

1. **Show the conflict** explicitly (e.g., "The new path `/capacitors/common-models` is ambiguous with existing `/capacitors/{capacitorId}`")
2. **Ask for confirmation**: "This creates a routing ambiguity. Are you intentionally designing this for testing purposes?"
3. **Wait for explicit approval** before proceeding
4. **Document the ambiguity** prominently in the generated code if approved

**MANDATORY**: When user requests ambiguous paths in prompt or Jira task:

  1. **STOP generation immediately**
  2. **ASK explicitly**: "The requested path `[PATH]` is ambiguous with `[EXISTING_PATH]`. This violates REST best practices. Are you intentionally creating this for testing/demonstration purposes?"
  3. **WAIT for user confirmation** before proceeding
  4. **REFUSE** to generate equivalent paths under any circumstances

## 🔡 Paths Must Be Lowercase

URLs should follow a lowercase pattern for consistency and readability.

✅ **Good**:
```yaml
paths:
  /user-preferences:
```

❌ **Bad**:
```yaml
paths:
  /UserPreferences:   # ❌ contains uppercase letters
```

✅ **Use kebab-case for multi-word path segments**

```text
/api/book-reviews
```

❌ **Avoid underscores**

```text
/api/book_reviews
```

## 🐫 Path Parameters Must Be camelCase

Path parameters must use camelCase naming for alignment with code conventions.

✅ **Good**:
```yaml
parameters:
  - name: userId
    in: path
```

❌ **Bad**:
```yaml
parameters:
  - name: user_id      # ❌ uses snake_case
```

## 🐫 Query Parameters Must Be camelCase

Like path parameters, query parameters should use camelCase.

✅ **Good**:
```yaml
parameters:
  - name: sortBy
    in: query
```

❌ **Bad**:
```yaml
parameters:
  - name: sort_by
    in: query
```

## 🚫 No Underscores in Paths

Use kebab-case (`-`) in URL paths instead of underscores.

✅ **Good**:
```yaml
paths:
  /user-preferences:
```

❌ **Bad**:
```yaml
paths:
  /user_preferences:
```

## 🧱 Limit Path Segment Depth

Paths should have no more than 6 static segments, excluding parameters.

✅ **Good**:
```yaml
/users/{userId}/orders/{orderId}/items:
```

❌ **Bad**:
```yaml
/a/b/c/d/e/f/g:   # ❌ more than 6 segments
```

## 🚫 Avoid Required Query Params on Modifying Verbs

For POST, PUT, PATCH: query parameters must not be marked as required.

✅ **Good**:
```yaml
parameters:
  - name: trackingId
    in: query
    required: false
    schema:
      type: string
      default: "auto"
```

❌ **Bad**:
```yaml
parameters:
  - name: trackingId
    in: query
    required: true    # ❌ required query on POST
```

## 🚫 Avoid Required Query Params on GET/DELETE

Even on GET or DELETE operations, query parameters should not be required.

✅ **Good**:
```yaml
parameters:
  - name: filter
    in: query
    required: false
    schema:
      type: string
      default: "active"
```

❌ **Bad**:
```yaml
parameters:
  - name: filter
    in: query
    required: true    # ❌ should not be required
```

## 🧰 Optional Query Parameters Must Define Default

Every non-required query parameter must include a `default` value.

- Always provide a sensible default value for optional query parameters.
- It is a violation if:
  - `schema.default` is missing.
  - The default value is described only in description instead of being defined using the default keyword.
- If the Default Value Is null, `nullable: true` MUST Be Defined
- If a query parameter:
  - Defines `schema.enum`
  - AND sets `schema.default: null`
  - Then `nullable: true` MUST be defined.
  - AND `null` MUST be explicitly included as one of the allowed enum values.

✅ **Good**:
```yaml
parameters:
  - name: limit
    in: query
    required: false
    schema:
      type: integer
      default: 10
```

✅ **Good default null**:
```yaml
parameters:
  - name: limit
    in: query
    required: false
    schema:
      type: integer
      nullable: true
      default: null  # ✅ default can be null if nullable is true
```

✅ **Good enum default null**:
```yaml
parameters:
  - name: status
    in: query
    required: false
    schema:
      type: string
      enum: [ACTIVE, INACTIVE, PENDING, null]  # ✅ null included in enum
      nullable: true
      default: null  # ✅ default can be null if nullable is true and null is in enum
```

❌ **Bad**:
```yaml
parameters:
  - name: limit
    in: query
    required: false
    schema:
      type: integer
      # missing default
```
❌ **Bad**:
```yaml
parameters:
  - name: limit
    in: query
    required: false
    schema:
      type: integer
      default: null  # ❌ default cannot be null
```

❌ **Bad**:
```yaml
parameters:
  - name: limit
    in: query
    required: false
    schema:
      type: integer
      default: ""  # ❌ empty default
```

## 🚫 Hyphens are not allowed as wildcards for path templates

Only curly braces must be used for path templates.

✅ **Good**:

```yaml
/users/{userId}/orders/{orderId}/items:
```

❌ **Bad**:

```yaml
/users/{userId}/orders/-/items:   # ❌ Hardcoded hyphen used as wildcard for a broad user orders search.
```

## 📝 Design Tip

Lowercase paths, camelCase params, and non-required query parameters with defaults ensure RESTful clarity and predictable APIs.

Ask:
> "Check that all paths use lowercase, camelCase params, and safe query defaults"


---

# OpenAPI Schema Property Naming Rules

These rules ensure attribute naming consistency and descriptive structure in schema definitions.

## 🐫 Property Names Must Be camelCase

All schema properties must use camelCase for consistency across definitions.

✅ **Good**:
```yaml
type: object
properties:
  userName:
    type: string
```

❌ **Bad**:
```yaml
type: object
properties:
  user_name:   # ❌ uses snake_case
    type: string
```

## Enforce UPPERCASE for `enum` or `x-extensible-enum` values

- Convert every enum-like value to **UPPER_CASE**.
- Normalization rules:
  - Replace spaces and hyphens with `_`.
  - Remove accents/diacritics (e.g., `visión` → `VISION`).
  - If a value is numeric or mixed (e.g., `3d`, `v2`), convert to a **string** and upper-case letters only: `3D`, `V2`.
  - Keep punctuation **only if** it’s integral to the value and widely standardized; otherwise remove it
  - Validate enum value using regular expression: `^[A-ZÁÉÍÓÚÜÑ0-9_]+$`

### Decide: Closed Enum vs. Variable Values

**MUST**: Before choosing `enum` or `x-extensible-enum`, determine if the set of values is **closed** (final) or **variable** (may grow/change):

#### Treat as **Closed** (use `enum`) when ALL are true:
- The set is defined by a stable standard/spec (e.g., ISO-3166 country codes subset, PCI-defined constants).
- Product/business has committed that **new values will not be added** without a version bump.
- Clients can safely hard-code exhaustive handling.

#### Treat as **Variable** (use `x-extensible-enum`) if ANY are true:
- New values may appear without a version bump (e.g., partners, backoffice config, feature flags).
- The list is “open-ended examples” rather than a definitive catalog.
- It depends on external catalogs (e.g., DB rows, CMS-configurable tags).
- Values may be region/tenant specific.
- The spec text says “such as…”, “e.g.”, “includes but not limited to”.

> **ALWAYS**: When in doubt, **assume closed** and use `enum`.

### Closed set → `enum` (UPPER_CASE)
✅ **Good**:
```yaml
type: string
enum: [ACTIVE, INACTIVE, PENDING]
```

❌ **Bad**:
```yaml
type: string
enum: [active, inactive, pending]   # ❌ uses lowercase
```

### Variable set → `x-extensible-enum` (UPPER_CASE)
✅ **Good**:
```yaml
type: string
x-extensible-enum: [NEW, IN_PROGRESS, COMPLETED]
```

❌ **Bad**:
```yaml
type: string
x-extensible-enum: [new, in_progress, completed]   # ❌ uses lowercase
```

## 🚫 DTO Suffix Not Allowed in Schema Names

Avoid using `dto`, `DTO`, or `Dto` as suffixes in schema names or titles.

✅ **Good**:
```yaml
components:
  schemas:
    UserProfile:
      type: object
```

❌ **Bad**:
```yaml
components:
  schemas:
    UserDTO:     # ❌ ends in DTO
      type: object
```

## 📄 Request Body Must Have Schema

Each request body content type must define a valid `schema` field.

✅ **Good**:
```yaml
requestBody:
  content:
    application/json:
      schema:
        $ref: '#/components/schemas/UserInput'
```

❌ **Bad**:
```yaml
requestBody:
  content:
    application/json:
      # ❌ missing schema definition
```

## 🧪 Boolean Parameters Should Use `is` Prefix

Boolean parameters should begin with `is` for readability.

✅ **Good**:
```yaml
parameters:
  - name: isActive
    in: query
    schema:
      type: boolean
```

❌ **Bad**:
```yaml
parameters:
  - name: active   # ❌ lacks is-prefix
    in: query
    schema:
      type: boolean
```

## 🧬 Boolean Properties Should Use `is` Prefix

Boolean properties in schemas must also begin with `is`.

✅ **Good**:
```yaml
type: object
properties:
  isEnabled:
    type: boolean
```

❌ **Bad**:
```yaml
type: object
properties:
  enabled:   # ❌ should be isEnabled
    type: boolean
```

## 📅 Date Properties Must End with `Date`

All properties of `format: date` should end with `Date`.

✅ **Good**:
```yaml
type: object
properties:
  birthDate:
    type: string
    format: date
```

❌ **Bad**:
```yaml
type: object
properties:
  birth:
    type: string
    format: date
```

## 🕒 Datetime Properties Should End in `DateTime`

Properties using `format: date-time` should have a suffix like `Date` or `DateTime`.

✅ **Good**:
```yaml
type: object
properties:
  updatedDateTime:
    type: string
    format: date-time
```

❌ **Bad**:
```yaml
type: object
properties:
  updated:    # ❌ lacks suffix
    type: string
    format: date-time
```

## 📝 Design Tip

Validate naming and schema structure by asking:
> "Check if schema properties follow camelCase and date-time suffix conventions"

## 📝 Design tip

Use human-readable naming for properties and never use technical namings.
You should not use pure technical attributes without meaning because they are hard to debug and memorize, and consumers don’t know their meaning.

Ask:
>Are the properties' names human words?

## 📝 Design tip

Avoid using acronyms or abbreviations in properties' names.
Acronyms are not familiar to everyone, and you should not use abbreviations.

Exceptions:

- `en`, `en-us`, since there is an established convention for language codes for these.
- `itx`, `http`, etc, when an acronym or abbreviation is commonly used, rather in the IT industry or in the company's context.
- `id`, since it has widespread usage.

Check properties' names don't contain acronyms or abbreviations asking:
> Are all the properties' names easy to understand by themselves?

## 📝 Design tip

Use English in all cases.
Its usage is widespread along industry. It eases the knowledge transfer, enhances readability and lets the majority of people to use the API.

---

# Inheritance and polymorphism (discriminator)

1. Use a discriminator when:

  - A schema represents a base entity with multiple subtypes
  - Each subtype contains different properties
  - The subtype can be determined from a specific field value

  **Do not** use discriminator if the schema variants differ only slightly or can be represented with optional fields.

2. Base schema requirements

The base schema must contain the discriminator property and enum definition.

**Mandatory rules**
The base schema must:

- Define the discriminator property in `properties`
- Mark the discriminator property as `required`
- Define an `enum` with all allowed subtype values
- Define the `discriminator` object with `propertyName` and `mapping`

**Mandatory constraints**
The base schema must NOT contain:

- oneOf
- anyOf
- subtype-specific properties

The discriminator property must follow this structure:

```yaml
BaseEntity:
  required:
    - type
  type: object
  description: Base type with discriminator for subtypes.
  properties:
    type:
      type: string
      description: Identifies the subtype of the entity.
      enum:
        - VALUE_A
        - VALUE_B
      example: VALUE_A
  discriminator:
    propertyName: type
    mapping:
      VALUE_A: '#/components/schemas/SubtypeA'
      VALUE_B: '#/components/schemas/SubtypeB'
```

3. Subtype schema requirements

Each subtype schema must be defined using `allOf` composition.

**Mandatory structure**
Each subtype must contain:

```yaml
SubtypeA:
  type: object
  allOf:
    - $ref: '#/components/schemas/BaseEntity'
    - type: object
      properties:
        specificProperty:
          type: string
```

**Subtype rules**
Subtype schemas must:

- include the base schema using $ref
- define only subtype-specific properties
- not redefine the discriminator property differently
- include descriptions and examples for properties

---

# OpenAPI Security & Schema Rules

These rules guide secure and robust API design by enforcing structure and consistency across schema and security definitions.

## 🔐 Global Security Must Be Defined

Every API spec must define a `security` field at the global level to enforce authentication consistently.

✅ **Good**:
```yaml
security:
  - bearerAuth: []
```

❌ **Bad**:
```yaml
# security field missing entirely
```

## 🚫 No Operation-Level `servers`

Do not define `servers` within operations. Use global `servers` unless the API is logically a different service.

✅ **Good**:
```yaml
servers:
  - url: https://api.example.com
```

❌ **Bad**:
```yaml
paths:
  /users:
    get:
      servers:                    # Not allowed here
        - url: https://api.dev.com
```

## 🔑 HTTPS Required for All Servers

All server URLs must use `https` or `localhost`.

✅ **Good**:
```yaml
servers:
  - url: https://api.example.com
```

❌ **Bad**:
```yaml
servers:
  - url: http://insecure.example.com
```

## 🧪 String Parameters (`except enum`) ALWAYS Must Define `maxLength`

`All string parameters ALWAYS` (`except enum`) must specify `maxLength`.

✅ **Good**:
```yaml
parameters:
  - name: filter
    in: query
    schema:
      type: string
      maxLength: 32
```

❌ **Bad**:
```yaml
parameters:
  - name: filter
    in: query
    schema:
      type: string
      # missing maxLength
```

## 🧪 `ALL String Properties` in request body (`except enum`) ALWAYS Must Define `maxLength`

`All string properties` in request bodies (`except enum`) `ALWAYS` must specify `maxLength`.

✅ **Good**:
```yaml
requestBody:
  content:
    application/json:
      schema:
        type: object
        properties:
          name:
            type: string
            maxLength: 50
```

❌ **Bad**:
```yaml
requestBody:
  content:
    application/json:
      schema:
        type: object
        properties:
          name:
            type: string
            # missing maxLength
```

## Header objects MUST define a schema

Define schemas for all header objects to restrict what input or output is allowed.

✅ **Good**:
```yaml
parameters:
  - name: custom-header
    in: header
    schema:
      type: string
      maxLength: 50
```

❌ **Bad**:
```yaml
parameters:
  - name: custom-header
    in: header
    # missing schema
```

## 🔁 Array Parameters Always Must Define `maxItems`

`ALWAYS limit array size` to prevent resource exhaustion.

✅ **Good**:
```yaml
parameters:
  - name: ids
    in: query
    schema:
      type: array
      items: { type: string }
      maxItems: 50
```

❌ **Bad**:
```yaml
schema:
  type: array
  items: { type: string }
  # missing maxItems
```

## 🧮 Numeric Fields Always Must Have `minimum` and `maximum`

All `integer or number` types `ALWAYS` must define bounds unless readOnly.

✅ **Good**:

```yaml
schema:
  type: integer
  minimum: 1
  maximum: 100
```

❌ **Bad**:

```yaml
schema:
  type: number
  # missing min/max
```

❌ **Bad**:

```yaml
schema:
  type: number
  minimum: 0
  # missing maximum
```

## 🧾 String Fields Must Include a Pattern or enum if No maxLength

To ensure format validation, provide a `pattern` if `maxLength` is not specified.

✅ **Good**:

```yaml
schema:
  type: string
  pattern: '^[a-z]+$'
```

❌ **Bad**:

```yaml
schema:
  type: string
  # missing pattern and maxLength
```

## 🧱 Avoid Empty Schemas

Avoid using empty `schema` definitions as they accept any input.
Take special care with input parameters, request bodies and schemas referenced by any of them.

✅ **Good**:

```yaml
schema:
  type: object
  properties:
    name: { type: string }
```

❌ **Bad**:

```yaml
schema: {}
```

## 💼 No Implicit, password or OAuth 1.0 Grant

Do not use:

- `implicit` OAuth2 flow
- `password` OAuth2 flow
- `OAuth1` protocol

✅ **Good**:

```yaml
type: oauth2
flows:
  authorizationCode:
    ...
```

❌ **Bad**:

```yaml
type: oauth2
flows:
  implicit: {}              # ❌ Not allowed

type: oauth2
flows:
  password: {}              # ❌ Not allowed
```

## 🔑 Auth Methods included in OAS only

API security schemes should be included in [OpenAPI specification](https://swagger.io/docs/specification/v3_0/authentication/).

## 🔑 Approved Auth Methods Only

Only use IANA-approved auth schemes:

- bearer
- apiKey
- basic
- oauth2
- openIdConnect
- cookieAuth

✅ **Good**:

```yaml
scheme: bearer
```

❌ **Bad**:

```yaml
scheme: customHmacToken
```

## 🛂 Global or operation level security Must be on the Security Schemes list

Only authentication methods specified in `securitySchemes` field can be used in the `security` field, both globally or at operation level.

✅ **Good**:

```yaml
security:
  - itxBearerAuth

securitySchemes:
  itxBearerAuth:
    type: http
    scheme: bearer
    bearerFormat: JWT
```

❌ **Bad**:

```yaml
security:
  - oauth2: # Not defined in securitySchemes
    - read:data

securitySchemes:
  itxBearerAuth:
    type: http
    scheme: bearer
    bearerFormat: JWT
```

## 🛂 All Security Schemes Must Define Scopes

If using OAuth2 with scopes, all required scopes must be defined in the corresponding security scheme.

✅ **Good**:

```yaml
security:
  - oauth2:
      - read:data
```

❌ **Bad**:

```yaml
security:
  - oauth2: []
# But scopes are required by scheme
```

## 🧼 Prevent Empty Security Arrays

Security arrays must contain at least one requirement.

✅ **Good**:

```yaml
security:
  - apiKey: []
```

❌ **Bad**:

```yaml
security: []
```

## 🧼 Prevent Empty Security at endpoint level to override global security

Global security should not be overridden at endpoint. If security is not required for certain endpoints, those endpoints should be exposed in a different API.

❌ **Bad**::

```yaml
security:
  - apiKey: []
paths:
  /resources:
    get:
      security: []
```

## 📝 Design Tip

Ask:
> "Check if all security schemes in this spec follow best practices."

---

# HTTP Status Code Rules for OpenAPI

These rules enforce consistency in how HTTP status codes are defined for each operation type in the API spec.

## 📥 POST Endpoints

- Must return at least one of: `200`, `201`, `202`, `204`, or `206`.
- Must define a `400` error:
  - only if path parameters are defined
  - only if query parameters are defined
  - only if request body is defined.
- Include `401` and `403`:
  - only if security schema is defined.
- Include `404`:
  - only if there are path parameters.
- Do not use `default` as the sole success response.

✅ **good**:
```yml
post:
  summary: Create a user
  requestBody: ...         # parameters present
  responses:
    '201':
      description: Created
    '400':
      description: Invalid input
```

❌ **bad**:
```yaml
post:
  summary: Create a user
  requestBody: ...
  responses:
    'default':                  # ❌ should be 200, 201, 202, 204, or 206
      description: Success
```

## 📤 PUT Endpoints

- Must return at least one of: `200`, `201`, `202`, `204`, or `206`.
- Must define a `400` error:
  - only if path parameters are defined
  - only if query parameters are defined
  - only if request body is defined.
- Include `401` and `403`:
  - only if security schema is defined.
- Include `404`:
  - only if there are path parameters.
- Do not use `default` as the sole success response.

✅ **good**:
```yaml
put:
  summary: Update user
  parameters:
    - name: userId          # path parameter
      in: path
      required: true
      schema: { type: string }
  security:
    - bearerAuth: []
  responses:
    '200': { description: OK }
    '400': { description: Invalid data }
    '404': { description: Not found }
    '401': { description: Unauthorized }
    '403': { description: Forbidden }
```

❌ **bad**:
```yaml
put:
  summary: Update user
  parameters:
    - name: userId
      in: path
      required: true
      schema: { type: string }
  responses:
    '200': { description: OK }
    # ❌ missing 400, 404, 401, 403
```

## ✏️ PATCH Endpoints

- Must return at least one of: `200`, `201`, `202`, `204`, or `206`.
- Must define a `400` error:
  - only if path parameters are defined
  - only if query parameters are defined
  - only if request body is defined.
- Include `401` and `403`:
  - only if security schema is defined.
- Include `404`:
  - only if there are path parameters.
- Do not use `default` as the sole success response.

✅ **good**:
```yaml
patch:
  summary: Update user email
  requestBody: ...
  parameters:
    - name: userId
      in: path
      required: true
      schema: { type: string }
  security:
    - bearerAuth: []
  responses:
    '202': { description: Accepted }
    '400': { description: Invalid data }
    '404': { description: Not found }
    '401': { description: Unauthorized }
    '403': { description: Forbidden }
```

❌ **bad**:
```yaml
patch:
  summary: Partial update
  responses:
    '200': { description: OK }
    # ❌ missing all conditional responses
```

## 🗑 DELETE Endpoints

- Must return at least one of: `204`, `202` or `206`.
- Must **not** return: `201` or `206`.
- Must define a `400` error:
  - only if path parameters are defined
  - only if query parameters are defined
  - only if request body is defined.
- Include `401` and `403`:
  - only if security schema is defined.
- Include `404`:
  - only if there are path parameters.
- Include `409`:
  - only if conflict scenarios are expected (e.g., deletion blocked by dependencies).
- Do not use `default` as the sole success response.

✅ **good**:
```yaml
delete:
  summary: Delete product
  parameters:
    - name: productId
      in: path
      required: true
      schema: { type: string }
  responses:
    '204': { description: Deleted }
    '404': { description: Not found }
    '409': { description: Product is associated with open orders }
```

❌ **bad**:
```yaml
delete:
  summary: Delete product
  responses:
    '200': { description: Deleted }  # ❌ should be 204
    '201': { description: Created }  # ❌ makes no sense
```

## 📖 GET Endpoints

- Must return at least one of: `200`, `202` or `206`.
- Should **not** return: `201` or `204`.
- Must define a `400` error:
  - only if path parameters are defined
  - only if query parameters are defined
  - only if request body is defined.
- Include `401` and `403`:
  - only if security schema is defined.
- Include `404`:
  - only if there are path parameters.
- Do not use `default` as the sole success response.

✅ **good**:
```yaml
get:
  summary: Retrieve user
  parameters:
    - name: userId
      in: path
      required: true
      schema: { type: string }
  security:
    - bearerAuth: []
  responses:
    '200': { description: OK }
    '400': { description: Bad request }
    '404': { description: Not found }
    '401': { description: Unauthorized }
    '403': { description: Forbidden }
```

❌ **bad**:
```yaml
get:
  summary: Retrieve user
  responses:
    '201': { description: Created }  # ❌ incorrect for GET
    '204': { description: No content }  # ❌ unclear intent
```

## 🧱 General Status Code Conventions

- Only standard HTTP status codes are allowed. Avoid arbitrary codes.
- All `4xx` and `5xx` responses must return a structured `Error` object:
  - Required fields: `type`, `status`, `title`, `detail`, `timestamp`.
  - Must use Content-Type: `application/problem+json`.

## 🔍 Conditional Status Code Rules

- **400 Bad Request**: Required only if any parameters (query, path, or request body) are defined.
- **404 Not Found**: Required only when a **path parameter** exists.
- **401 Unauthorized** and **403 Forbidden**: Required only when a **security schema** is defined.
- **409 Conflict**: Required only for `DELETE` endpoints when business rules may block resource removal.

## Error Response Format

✅ **Error responses should include at minimum**:

- `status`: HTTP status code as an integer
- `title`: A short, human-readable summary of the problem
- `detail`: A human-readable explanation specific to this occurrence of the problem

## ✅ Design Tip

To verify conformance, ask:
> "Do all endpoints return required status codes based on parameter and security context?"
> “Check if my endpoints return proper status codes and RFC9457 errors”

---

# Shared Error Definitions

✅ **Always Use jfrog shared error definitions for consistent error responses**

```yaml
responses:
  '400':
    description: Bad Request
    content:
      application/json:
        schema:
          $ref: "https://inditex.jfrog.io/artifactory/apischemas-public/apidsg/rest/default-error-utils/0.1.1/schemas/errors.yml#/BadRequest400"
```

✅ **Available shared error definitions**:

- `BadRequest400`: Use for invalid request format or data
- `Unauthorized401`: Use for authentication issues
- `Forbidden403`: Use for authorization issues
- `NotFound404`: Use when a resource is not found
- `Conflict409`: Use for conflicts (e.g., when a resource cannot be deleted)
- `InternalServerError500`: Use for general system errors
- `ServiceUnavailable503`: Use for specific server errors
- `GatewayTimeout504`: Use for timeout errors
- `UnexpectedStatusCode`: Use for general system errors

✅ **Example of using shared error definitions**:

```yaml
paths:
  /books/{bookId}:
    get:
      responses:
        '200':
          description: Successfully retrieved book
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/Book'
        '400':
          $ref: '#/components/responses/BadRequest'
        '401':
          $ref: '#/components/responses/Unauthorized'
        '403':
          $ref: '#/components/responses/Forbidden'
        '404':
          $ref: '#/components/responses/NotFound'
        '409':
          $ref: '#/components/responses/Conflict'
        '500':
          $ref: '#/components/responses/InternalServerError'

# components/responses
components:
  responses:
    BadRequest:
      description: Bad Request
      content:
        application/json:
          schema:
            $ref: "https://inditex.jfrog.io/artifactory/apischemas-public/apidsg/rest/default-error-utils/0.1.1/schemas/errors.yml#/BadRequest400"
    Unauthorized:
      description: Unauthorized
      content:
        application/json:
          schema:
            $ref: "https://inditex.jfrog.io/artifactory/apischemas-public/apidsg/rest/default-error-utils/0.1.1/schemas/errors.yml#/Unauthorized401"
    Forbidden:
      description: Forbidden
      content:
        application/json:
          schema:
            $ref: "https://inditex.jfrog.io/artifactory/apischemas-public/apidsg/rest/default-error-utils/0.1.1/schemas/errors.yml#/Forbidden403"
    NotFound:
      description: Not Found
      content:
        application/json:
          schema:
            $ref: "https://inditex.jfrog.io/artifactory/apischemas-public/apidsg/rest/default-error-utils/0.1.1/schemas/errors.yml#/NotFound404"
    Conflict:
      description: Conflict
      content:
        application/json:
          schema:
            $ref: "https://inditex.jfrog.io/artifactory/apischemas-public/apidsg/rest/default-error-utils/0.1.1/schemas/errors.yml#/Conflict409"
    InternalServerError:
      description: Internal Server Error
      content:
        application/json:
          schema:
            $ref: "https://inditex.jfrog.io/artifactory/apischemas-public/apidsg/rest/default-error-utils/0.1.1/schemas/errors.yml#/InternalServerError500"

```

## ✅ Design Tip

To verify conformance, ask:
> "Ensure that all error responses use the appropriate globally defined models corresponding to each use case."
> “Have all error responses been reviewed to ensure they use the appropriate globally defined models for each use case?”
