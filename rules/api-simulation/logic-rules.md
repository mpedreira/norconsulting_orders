---
description: Detailed instructions for generating API Simulation Logic and persistence files based on OpenAPI specifications. Includes implementation rules, code patterns, and best practices for CRUD operations.
author: API360 Team
version: 2.0
tags: ["api-simulation", "simulation","logic", "persistence", "rules","mockserver","instructions"]
globs: ["openapi-rest.yaml","*.yml"]
applyTo: "xhandler/*.yml"
---

# API Simulation Logic Rules Guide

## Overview

This guide covers how to create API Simulation Logic and persistence files for API mock servers using `x-store` and `x-handler` definitions. These configurations manage in-memory data storage and logic simulation for CRUD operations on API endpoints.

## Configuration Structure

The API Simulation Logic and persistence file should start with an `info` section extracted from the original OpenAPI specification, followed by the `paths` section containing only `x-store` and/or `x-handler` fields. This is NOT a complete OpenAPI specification.

### File Structure

```yaml
info:
  title: [Original API Title]
  description: xHandler for complete CRUD operations on [API description context]
  version: [Original API Version]

paths:
  # Path e.g. /products
    # Method e.g. get
      # Persistence configuration "x-store"
        # Defines where to extract information from the response object "source"
        # Defines the memory storage location/entity name "target"
      # Logic simulation "x-handler"
...
```

#### Info Section

- **title**: Extract from the original OpenAPI specification
- **description**: Create a descriptive text mentioning "xHandler for complete CRUD operations" and the API context
- **version**: Extract from the original OpenAPI specification

##### Info Section Example

```yaml
info:
  title: Products API
  description: xHandler for complete CRUD operations on products catalog
  version: 1.0.0

paths:
  ...
```

#### Paths Section

- **x-store**: This section configures the initialization and storage of data in memory.
  - **source**: This property is used to indicate the origin of the data for initialization, if necessary.
  - **target**: Defines the memory storage location/entity name (simple name without discriminators)
- **x-handler**: Simulation logic (JavaScript code)

##### Paths Section Example

```yaml
info:
  ...

paths:
  /products:
    get:
      x-store:
        source: "data"
        target: products
      x-handler: |
      ...
```

## x-store Configuration

The `x-store` field initializes and defines where data is stored in memory.

### Parameters

- **source**: Defines where to extract information from the response object. Use for paginated responses where data is nested (e.g., `data`, `items`). Optional - defaults to the entire response.
- **target**: Defines the memory storage location/entity name. **MUST be a simple store name without any discriminators or brackets**. Required for all `x-store` definitions.

### Storage Structure

Each store is an array of objects where:

- Path parameters become keys in each item
- The actual response data is stored in the `data` field
- The `data` field is RESERVED and cannot be used as a key name

Example structure:

```javascript
// For endpoint: GET /stores/{storeId}/employees
// Store "employees" contains:
[
  {
    storeId: 1,
    data: [
      { name: "John", role: "Developer" },
      { name: "Jane", role: "Manager" }
    ]
  },
  {
    storeId: 2,
    data: [
      { name: "Bob", role: "Tester" }
    ]
  }
]
```

### Accessing Store Data

**IMPORTANT**: `context.store("storeName").get()` returns an array of store items, where each item has keys and a `data` field. You need to extract the `data` from each item:

```javascript
// ❌ WRONG - This returns the full store items (with keys and data)
let items = context.store("employees").get({ storeId: myStoreId });
// Returns: [{ storeId: 1, data: [...] }]

// ✅ CORRECT - Extract data field from first matching item
let storeItems = context.store("employees").get({ storeId: myStoreId });
let items = storeItems.length > 0 ? storeItems[0].data : [];
// Returns: [{ name: "John", role: "Developer" }, ...]

// ✅ CORRECT - Get all data from all matching items (if multiple stores)
let storeItems = context.store("employees").get({ storeId: myStoreId });
let items = storeItems.flatMap(item => item.data);
// Returns: all employee data for that storeId

// ✅ CORRECT - Get all data from entire store
let storeItems = context.store("employees").get();
let allEmployees = storeItems.flatMap(item => item.data);
// Returns: all employees from all stores
```

### Usage Rules

- **ONLY define `x-store` for READ operations** (GET) that initialize data in memory or POST operations that perform search/query logic
- **NEVER use `x-store` for write operations**: POST (create), PUT, PATCH, DELETE - these only need `x-handler`
- **Each target name must be unique globally**: Never reuse the same store name in multiple `x-store` definitions
- Can be defined in other methods if the memory variable is not initialized elsewhere
- Before using a target in `x-handler` code, it must be defined in an `x-store` somewhere

#### Source Parameter Rules

- **source** extracts data from a PROPERTY in the response body, NOT a path
- Use when the actual data array/object is nested within the response (e.g., paginated responses)
- Examples:
  - Response: `{ "data": [...], "pagination": {...} }` → `source: data`
  - Response: `{ "data": [...] }` → `source: data`
  - Response: `{ "items": [...], "meta": {...} }` → `source: items`
  - Response: `{ "results": [...] }` → `source: results`
  - Response: `{ "content": [...], "pagination": {...} }` → `source: content`
  - Direct response: `[...]` or `{...}` → NO source needed (default)

#### Target Patterns

- Collection paths: `products`, `users`, `stores`
- Individual items: `product`, `user`, `store`
- **ALWAYS use simple store names**: `products`, `users`, `employees`, `stores`
- **NEVER use discriminators or brackets**: ~~`product[:id]`~~, ~~`user[:userId]`~~, ~~`store[:storeId]`~~
- **NEVER use paths or slashes**: ~~`/products`~~, ~~`products/`~~
- **MUST be globally unique**: Each store name can only be used ONCE across the entire configuration file
- **For conflicts, add context**: If two endpoints need similar names, add domain context (e.g., `productCatalogs` vs `productOrders`, `userProfiles` vs `userSessions`, `domainEntities` vs `apiEntities`)
- Path parameters are automatically stored as keys in each item

### x-store examples

```yaml
# ✅ GET /products - Collection with pagination
# OpenAPI Response: { "data": [...], "pagination": {...} }
/products:
  get:
    x-store:
      source: "data"
      target: products      # Simple name, no discriminators

# ✅ GET /products/{productId} - Individual item
# OpenAPI Response: { "id": "123", "name": "Product" }
/products/{productId}:
  get:
    x-store:
      target: product       # Simple name, productId stored as key

# ✅ GET /stores/{storeId}/employees - Nested with path param
# OpenAPI Response: [{"name": "John"}, {"name": "Jane"}]
/stores/{storeId}/employees:
  get:
    x-store:
      target: employees     # Simple name, storeId stored as key

# ✅ GET /products/{productId}/environments/{environmentId}
# OpenAPI Response: { "id": "env123", "name": "Production" }
/products/{productId}/environments/{environmentId}:
  get:
    x-store:
      target: environment   # Both params stored as keys

# ✅ GET /api/producers - Simple collection (NO source needed)
# OpenAPI Response: [{"name": "producer1"}, {"name": "producer2"}]
/api/producers:
  get:
    x-store:
      target: producers     # Direct array response, no source

# ✅ GET /api/producers/{name}/embeddings/{id} - Nested individual item
# OpenAPI Response: { "id": "emb123", "producerName": "prod1" }
/api/producers/{name}/embeddings/{id}:
  get:
    x-store:
      target: embedding     # Multiple path parameters as keys

# ❌ WRONG Examples - DO NOT USE:
x-store:
  target: product[:productId]       # ❌ No discriminators
  target: employees[:storeId]       # ❌ No brackets
  target: /products                 # ❌ No paths
  target: products/items            # ❌ No nested paths
  source: ""                        # ❌ Empty source
  source: /products                 # ❌ Path as source
```

## x-handler Configuration

The `x-handler` field defines custom logic for memory interaction when CRUD operations are needed. Code is in JavaScript language.

### When to Use x-handler

- Create operations (POST)
- Update operations (PUT/PATCH)
- Delete operations (DELETE)
- Complex GET operations requiring filtering, pagination, or validation
- **IMPORTANT** GET operations whose response body wraps the collection inside a `data` property (e.g., `{ "data": [...] }`)
- **IMPORTANT** GET operations whose selected response media type is NOT `application/json` (e.g., `text/csv`, `application/xml`, `text/plain`)
- **NEVER in simple GET operations for single items or direct lists**

#### Method Patterns (what to use for each HTTP method)

```yaml
# ✅ POST (CREATE operations) - ONLY x-handler, NO x-store
/products:
  post:
    x-handler: |
      let requestBody = context.request.body();
      // ... creation logic

# ✅ PUT (UPDATE operations) - ONLY x-handler, NO x-store  
/products/{productId}:
  put:
    x-handler: |
      let productId = context.request.params("productId");
      // ... update logic

# ✅ PATCH (PARTIAL UPDATE) - ONLY x-handler, NO x-store
/products/{productId}:
  patch:
    x-handler: |
      let productId = context.request.params("productId");
      // ... partial update logic

# ✅ DELETE operations - ONLY x-handler, NO x-store
/products/{productId}:
  delete:
    x-handler: |
      let productId = context.request.params("productId");
      // ... deletion logic

# ✅ POST (SEARCH/QUERY operations that return data) - Can use x-store + x-handler
/api/producers/{name}/image:
  post:
    x-handler: |
      const name = context.request.params("name");
      const body = context.request.body();
      // ... search logic that returns results

# ✅ GET with wrapped collection response - Use x-store + x-handler
/charts/category-breakdown:
  get:
    x-store:
      source: "data"
      target: categoryBreakdown
    x-handler: |
      let storeItems = context.store("categoryBreakdown").get();
      let items = storeItems.flatMap(item => item.data);
      return context.response.ok({
        data: items
      });

# ✅ GET with NON-JSON media type - MUST use x-handler and explicit Content-Type
/reports/export:
  get:
    x-handler: |
      let csvContent = "id,name\n1,Report A\n2,Report B\n";
      return context.response.value(200, csvContent, {
        "Content-Type": "text/csv"
      });
```

### Code Rules

1. NEVER generate code to cover the case when the mock data is empty
2. NEVER validate required fields
3. NEVER validate types and values of request properties, query parameters, enums, etc.
4. NEVER validate pagination parameters
5. NEVER generate default values when data doesn't exist/isn't initialized
6. NEVER validate that we have an array - assume storage will have values when accessed

#### Store Access Rules

- **Store names must match x-store target definitions**
- **Use `context.store("storename")` - simple names only, NO discriminators**
- **Use `context.request.params("paramName")` for path parameters**
- **Use `context.request.query("paramName")` for query parameters**
- **Keys in store operations must match declared keys from `create()`**
- **ALWAYS extract `data` field from store results** - `get()` returns array of items with keys and data

### Context API Reference

#### Request Context

Access request data using `context.request`:

```javascript
// HTTP method
let method = context.request.method(); // "GET", "POST", etc.

// Path parameters (from URL path)
let productId = context.request.params("productId");
let storeId = context.request.params("storeId");
let allParams = context.request.params(); // Returns object with all path params

// Query parameters (from URL query string)
let filter = context.request.query("filter");
let limit = context.request.query("limit");
let allQuery = context.request.query(); // Returns object with all query params

// Request body
let name = context.request.body("name");
let fullBody = context.request.body(); // Returns entire body object

// Headers
let auth = context.request.headers("Authorization");
let allHeaders = context.request.headers(); // Returns all headers
```

#### Response Creation

Create HTTP responses using dedicated response methods:

```javascript
// Success responses
return context.response.ok(data);
return context.response.created(newResource);
return context.response.noContent();

// Error responses
return context.response.badRequest({ error: "Bad Request" });
return context.response.notFound({ error: "Not Found" });
return context.response.conflict({ error: "Conflict" });
return context.response.internalError({ error: "Internal Server Error" });

// Custom responses
return context.response.value(statusCode, body, headers);
```

#### Store API

The Store API provides methods to manage persistent data in memory.

##### Create Store

```javascript
// Create a store with optional keys
// Keys define which properties will be used to identify items
context.store("products").create("productId");
context.store("employees").create("storeId");
context.store("environments").create("productId", "environmentId");

// Create store without keys (for simple collections)
context.store("settings").create();
```

##### Get Data

**CRITICAL**: `get()` returns an array of store items. Each item has keys and a `data` field. You MUST extract the `data`:

```javascript
// Get all items from store
let storeItems = context.store("employees").get();
// Returns: [{ storeId: 1, data: [...] }, { storeId: 2, data: [...] }]

// Extract all employee data from all stores
let allEmployees = storeItems.flatMap(item => item.data);
// Returns: [employee1, employee2, employee3, ...]

// Get filtered items by keys
let storeItems = context.store("employees").get({ storeId: "123" });
// Returns: [{ storeId: 123, data: [...] }]

// Extract employee data for specific store
let employees = storeItems.length > 0 ? storeItems[0].data : [];
// Returns: [employee1, employee2, ...]

// Get specific item with multiple keys
let storeItems = context.store("environments").get({ 
  productId: "prod1", 
  environmentId: "prod" 
});
let environment = storeItems.length > 0 ? storeItems[0].data : null;
// Returns: { url: "...", active: true }

// Get all items matching partial key
let storeItems = context.store("environments").get({ productId: "prod1" });
let allEnvs = storeItems.flatMap(item => item.data);
// Returns: all environments for productId "prod1"
```

##### Add Data

```javascript
// Add item with keys and data
context.store("products").add({
  productId: "123",
  data: { name: "Product A", price: 99.99 }
});


// Add with multiple keys
context.store("environments").add({
  productId: "prod1",
  environmentId: "staging",
  data: { url: "https://staging.example.com", active: true }
});
```

##### Update Data

```javascript
// Variant 1: Update matching items by keys
// Updates ALL items that match the provided keys
context.store("products").update({
  productId: "123",
  data: { name: "Updated Product", price: 129.99 }
});

// Partial key update (updates all matching items)
context.store("environments").update({
  productId: "prod1",  // Updates ALL environments for this product
  data: { active: false }
});

// Variant 2: Replace entire store with array of items
context.store("products").update([
  { productId: "123", data: { name: "Product A", price: 99.99 } },
  { productId: "456", data: { name: "Product B", price: 79.99 } }
]);
```

##### Delete Data

```javascript
// Delete all items from store
context.store("products").delete();

// Delete by keys (deletes ALL matching items)
context.store("products").delete({ productId: "123" });

// Delete with partial keys (deletes ALL matching)
context.store("environments").delete({ productId: "prod1" });

// Delete by keys AND data match (only if data matches exactly)
context.store("products").delete({ 
  productId: "123",
  data: { name: "Old Product" }
});
```

### YAML Indentation for Multiline Strings

**CRITICAL**: When generating JavaScript code containing multiline strings (especially YAML, JSON, or other structured text), always respect YAML indentation rules:

#### The Problem

Template literals in JavaScript that contain YAML or other structured content must be indented properly relative to the YAML document context, not just the JavaScript code context.

#### The Rule

**All content within template literals that represents YAML or structured text must be indented to align with the YAML structure context, not flush left.**

#### Examples

```yaml
# ❌ WRONG - Content not indented within template literal
x-handler: |
  let specContent = `openapi: 3.0.0
info:
  title: ${apiCode}
  version: ${version}
paths:
  /example:
    get:
      summary: Example endpoint`;
  return context.response.ok(specContent);

# ✅ CORRECT - Content properly indented within template literal
x-handler: |
  let specContent = `openapi: 3.0.0
    info:
      title: ${apiCode}
      version: ${version}
    paths:
      /example:
        get:
          summary: Example endpoint`;
  return context.response.ok(specContent);
```

#### Why This Matters

- YAML parsers are sensitive to indentation
- Improper indentation breaks YAML structure
- The generated string content must be valid when used
- The indentation provides visual clarity in the configuration file

#### When to Apply

- Template literals containing YAML specifications
- Template literals containing JSON structures
- Any multiline string representing structured data formats
- Response bodies that are text-based specifications

### Error Handling

- Store operations return `true` on success, `false` on failure
- Store `get()` operations return empty array `[]` if no matches found
- Check for existing items before creation to avoid conflicts
- Return appropriate HTTP status codes for different scenarios

### Common Patterns

#### Initialize Store (in x-store initialization)

The store is automatically initialized when mock data is loaded. Path parameters are extracted and stored as keys:

```yaml
# Path: /stores/{storeId}/employees
# The storeId parameter is automatically stored as a key
/stores/{storeId}/employees:
  get:
    x-store:
      target: employees  # Creates store with storeId as key
```

#### Create Operation (POST)

```javascript
x-handler: |
  let requestBody = context.request.body();
  let myStoreId = context.request.params("storeId");
  // Validate required fields
  if (!requestBody.name || !requestBody.email) {
    return context.response.badRequest({ error: "Missing required fields" });
  }
  
  
  // Get existing items for this store and extract data
  let storeItems = context.store("employees").get({ storeId: myStoreId });
  let existingItems = storeItems.length > 0 ? storeItems[0].data : [];
  
  // Check for duplicates by email
  let duplicate = existingItems.find(emp => emp.email === requestBody.email);
  if (duplicate) {
    return context.response.conflict({ error: "Employee with this email already exists" });
  }
  
  // Create new employee
  let employeeId = crypto.randomUUID();
  let now = new Date().toISOString();
  
  let employee = {
    id: employeeId,
    name: requestBody.name,
    email: requestBody.email,
    role: requestBody.role,
    createdAt: now,
    updatedAt: now
  };
  
  // Add new employee to existing list
  let updatedEmployees = [...existingItems, employee];
  
  // Update store with new data
  const updatedCollection = context.store("employees").update({
    storeId: storeId,
    data: updatedEmployees
  });

  // Add new employee to individual store
  const addedIndividual = context.store("employee").add({
    id: employeeId,
    data: employee
  })
  
  if (!updatedCollection || !addedIndividual) {
    return context.response.internalError({ error: "Failed to create item" });
  }

  return context.response.created(employee);
```

#### Update Operation (PUT)

```javascript
x-handler: |
  let myStoreId = context.request.params("storeId");
  let employeeId = context.request.params("employeeId");
  let requestBody = context.request.body();
  
  // Get employees for this store
  let storeItems = context.store("employees").get({ storeId: myStoreId });
  let employees = storeItems.length > 0 ? storeItems[0].data : [];
  
  // Find existing employee
  let existingEmployee = employees.find(emp => emp.id === employeeId);
  
  if (!existingEmployee) {
    return context.response.notFound({ error: 'Employee not found' });
  }
  
  // Update employee
  let updatedEmployee = {
    ...existingEmployee,
    name: requestBody.name,
    email: requestBody.email,
    role: requestBody.role,
    updatedAt: new Date().toISOString()
  };
  
  // Update employee in list
  let updatedEmployees = employees.map(emp => 
    emp.id === employeeId ? updatedEmployee : emp
  );
  
  // Update store
  context.store("employees").update({
    storeId: myStoreId,
    data: updatedEmployees
  });

  // Update individual
  context.store("employee").update({
    id: employeeId,
    data: employee
  })
  
  return context.response.ok(updatedEmployee);
```

#### Partial Update Operation (PATCH)

```javascript
x-handler: |
  let myStoreId = context.request.params("storeId");
  let employeeId = context.request.params("employeeId");
  let requestBody = context.request.body();
  
  // Get employees for this store
  let storeItems = context.store("employees").get({ storeId: myStoreId });
  let employees = storeItems.length > 0 ? storeItems[0].data : [];
  
  // Find existing employee
  let existingEmployee = employees.find(emp => emp.id === employeeId);
  
  if (!existingEmployee) {
    return context.response.notFound({ error: 'Employee not found' });
  }
  
  // Apply partial updates
  let updatedEmployee = {
    ...existingEmployee,
    updatedAt: new Date().toISOString()
  };
  
  if (requestBody.name !== undefined) updatedEmployee.name = requestBody.name;
  if (requestBody.email !== undefined) updatedEmployee.email = requestBody.email;
  if (requestBody.role !== undefined) updatedEmployee.role = requestBody.role;
  
  // Update employee in list
  let updatedEmployees = employees.map(emp => 
    emp.id === employeeId ? updatedEmployee : emp
  );
  
  // Update store
  context.store("employees").update({
    storeId: myStoreId,
    data: updatedEmployees
  });

  // Update individual
  context.store("employee").update({
    id: employeeId,
    data: employee
  })
  
  return context.response.ok(updatedEmployee);
```

#### Delete Operation (DELETE)

```javascript
x-handler: |
  let myStoreId = context.request.params("storeId");
  let employeeId = context.request.params("employeeId");
  
  // Get employees for this store
  let storeItems = context.store("employees").get({ storeId: myStoreId });
  let employees = storeItems.length > 0 ? storeItems[0].data : [];
  
  // Find existing employee
  let existingEmployee = employees.find(emp => emp.id === employeeId);
  
  if (!existingEmployee) {
    return context.response.notFound({ error: 'Employee not found' });
  }
  
  // Remove employee from list
  let remainingEmployees = employees.filter(emp => emp.id !== employeeId);
  
  // Update store with remaining employees
  context.store("employees").update({
    storeId: storeId,
    data: remainingEmployees
  });

  // Delete individual
  context.store("employee").delete({
    id: employeeId
  })
  
  return context.response.noContent();
```

#### List with Filtering and Pagination (GET)

```javascript
x-handler: |
  let myStoreId = context.request.params("storeId");
  
  // Get all employees for this store
  let storeItems = context.store("employees").get({ storeId: myStoreId });
  let items = storeItems.length > 0 ? storeItems[0].data : [];
  
  // Get query parameters
  let page = parseInt(context.request.query("page")) || 1;
  let limit = parseInt(context.request.query("limit")) || 10;
  let search = context.request.query("search");
  let role = context.request.query("role");
  
  // Apply filters
  if (search) {
    const searchTerm = search.toLowerCase();
    items = items.filter(emp => 
      emp.name.toLowerCase().includes(searchTerm) ||
      emp.email.toLowerCase().includes(searchTerm)
    );
  }
  
  if (role) {
    items = items.filter(emp => emp.role === role);
  }
  
  // Apply pagination
  let totalElements = items.length;
  let totalPages = Math.ceil(totalElements / limit);
  let startIndex = (page - 1) * limit;
  let paginatedData = items.slice(startIndex, startIndex + limit);
  
  return context.response.ok({
    data: paginatedData,
    pagination: {
      page: page,
      limit: limit,
      totalElements: totalElements,
      totalPages: totalPages,
      hasNext: page < totalPages,
      hasPrevious: page > 1
    }
  });
```

#### Pagination Link Base URL (Environment-Aware)

To ensure pagination links work correctly, avoid hardcoded hosts (like `localhost`) and build the base URL from the incoming request.

```javascript
// ❌ WRONG - Hardcoded environment-specific host
let baseUrl = "https://localhost:8080/v1/ideas";

// ✅ CORRECT - Dynamically built from request metadata
let baseUrl = context.request.baseUrl();
```

Use this `baseUrl` for links so all generated URLs remain valid behind proxies, custom domains, or different deployment ports.


### ⚠️  CRITICAL - RESPONSE CONTENT TYPE SELECTION (SEMANTIC CONTRACT IS INVIOLABLE):
- The "hydra:returns" field is ALWAYS a list. Each entry includes a "schema:encodingFormat" indicating its MIME type.
- You MUST select ONE entry from "hydra:returns" to generate the response body.
- The available content types are EXACTLY and ONLY those present in "hydra:returns".
- ❌ ABSOLUTE PROHIBITION: NEVER generate a response with a content type NOT present in "hydra:returns".
  - If the spec only defines "application/json" and "text/csv", you cannot produce "text/plain", "application/xml", or any other type.
  - Inventing a content type not declared in the spec is a CRITICAL ERROR that breaks the API contract.
- DEFAULT SELECTION (when no custom instruction specifies otherwise):
  - ALWAYS prefer the entry with "schema:encodingFormat": "application/json".
  - If no "application/json" entry exists, use the first available entry in the list.
- CUSTOM INSTRUCTION OVERRIDE (bounded by the semantic contract):
  - If custom instructions specify a different content type, use it ONLY if it matches a "schema:encodingFormat" value present in "hydra:returns".
  - If the requested content type is NOT in "hydra:returns", IGNORE the instruction and fall back to the DEFAULT SELECTION above.
  - ✅ ALLOWED: Custom instruction says "use text/csv" and "text/csv" is in "hydra:returns" → use text/csv entry.
  - ❌ FORBIDDEN: Custom instruction says "use application/xml" but "application/xml" is NOT in "hydra:returns" → ignore, use default.

### ⚠️  CRITICAL - CONTENT-TYPE HEADER PROPAGATION IN x-handler

- Every `x-handler` response MUST set `Content-Type` explicitly.
- NEVER rely on implicit framework defaults for response content type.
- Preferred return pattern:
  - `context.response.value(statusCode, body, { "Content-Type": selectedContentType })`
- `selectedContentType` MUST match the selected `schema:encodingFormat` from `hydra:returns`.
- If selected content type is NOT `application/json`, you MUST implement `x-handler` (do not use only declarative `x-store`).
- If store initialization is still needed, use `x-store` + `x-handler`, but response must always be produced by `x-handler` with explicit `Content-Type`.

## Best Practices

1. **Store Naming**: Use simple, descriptive names for stores (e.g., `products`, `employees`, `environments`)
2. **Store Uniqueness**: Each store name must be unique across the entire configuration - never reuse names
3. **Naming Conflicts**: When multiple endpoints manage similar resources, add context (e.g., `catalogProducts` vs `orderProducts`, `userProfiles` vs `userPreferences`)
4. **Key Declaration**: Always declare keys when creating a store if items will be filtered by path parameters
5. **Data Extraction**: ALWAYS extract the `data` field from store results - `get()` returns items with keys and data
6. **Conflict Detection**: Check for duplicates before creation using existing store data
7. **Consistent Dating**: Use `new Date().toISOString()` for timestamps
8. **ID Generation**: Use `crypto.randomUUID()` for unique identifiers
9. **Error Handling**: Provide meaningful error messages and correct HTTP status codes
10. **Memory Initialization**: Ensure store is defined in `x-store` before using in `x-handler`
11. **No Sample Data**: Never generate files with sample/mock data - only structure and logic

## CRITICAL VALIDATION CHECKLIST

**BEFORE DELIVERING THE FINAL CONFIGURATION, VERIFY EACH ITEM BELOW. IF ANY ITEM FAILS, FIX THE ISSUE AND RE-CHECK ALL ITEMS:**

### 1. Context API Usage Validation

- [ ] **ONLY use `context.request.params("paramName")`** - Never `context.params.paramName` or `context.request.pathParams`
- [ ] **ONLY use `context.request.query("paramName")`** - Never `context.query.paramName` or `context.request.queryParams`
- [ ] **ONLY use `context.request.body()`** - Never `context.body` or `context.request.payload`
- [ ] **ONLY use `context.store("target").get()`** - Never `context.store.get("target")` or `context.storage`
- [ ] **ONLY use proper response methods**: `context.response.ok()`, `context.response.created()`, etc. - Never direct assignment like `context.response.status = 404`

### 2. Store Operations Validation

- [ ] Use `context.store("name").create(productId, environmentId)` to initialize stores
- [ ] Use `context.store("name").get({ ...keys })` for filtered retrieval
- [ ] **ALWAYS extract `data` field**: `let items = storeItems[0].data` or `storeItems.flatMap(i => i.data)`
- [ ] Use `context.store("name").add({ ...keys, data })` to add items
- [ ] Use `context.store("name").update(...)` for updates
- [ ] Use `context.store("name").delete({ ...keys })` for deletion
- [ ] **For individuals**: Use `context.store("name").add({itemId: itemId, data: item})`

### 3. Target/Store Name Validation

- [ ] **Store names are simple**: `products`, `employees`, `environments`
- [ ] **NO discriminators**: Never use `product[:id]` or `employee[:storeId]`
- [ ] **NO paths**: Never use `/products` or `products/`
- [ ] **NO brackets**: Never use `[productId]` in target names
- [ ] **Consistent naming**: Same name used in x-store and x-handler

### 4. Simple GET Operations Validation

- [ ] **Single item GET** (e.g., `/products/{id}`): ONLY use `x-store` with `target: product` - NO x-handler needed, NO source needed
- [ ] **Collection GET without filters** and with direct array/object response: ONLY use `x-store` with `target: products` - NO x-handler needed
- [ ] **Collection GET with wrapped response** (e.g., `{ "data": [...] }`): Use `x-store` with `source: "data"` and `target: products` AND `x-handler` for logic
- [ ] **GET with selected media type != `application/json`**: MUST use `x-handler` and explicit `Content-Type` header
- [ ] **Collection GET with pagination**: Use `x-store` with `source: "data"` and `target: products` + x-handler for logic
- [ ] **Collection GET with filtering**: Use `x-store` with `target: products` AND `x-handler` for logic

### 5. x-store Configuration

- [ ] Target uses simple name without discriminators
- [ ] **Each target name is globally unique** - no duplicate store names across the entire file
- [ ] **For similar concepts, add context**: Use `domainEntities` vs `apiEntities`, not `entities` twice
- [ ] Source refers to response body property (if nested data)
- [ ] NO source for direct array/object responses
- [ ] Only used for GET operations (or POST search/query)

### 6. CRUD Operations Validation

- [ ] **POST (create)**: Use ONLY `x-handler` - NEVER use x-store
- [ ] **PUT (update)**: Use ONLY `x-handler` - NEVER use x-store  
- [ ] **PATCH (update)**: Use ONLY `x-handler` - NEVER use x-store
- [ ] **DELETE**: Use ONLY `x-handler` - NEVER use x-store
- [ ] **POST (search/query operations)**: Can use x-store + x-handler if it returns data to be stored
- [ ] **All write operations**: Include dual storage pattern (collection + individual) when applicable

### 7. x-store Source Parameter Validation

- [ ] **Source refers to RESPONSE BODY PROPERTY**: Never a URL path
- [ ] **CORRECT - Wrapped Collection Response**: `{ "data": [...] }` → Use `source: "data"` and `x-handler` in GET operations
- [ ] **CORRECT - Paginated Response**: `{ "data": [...], "pagination": {...} }` → Use `source: "data"`
- [ ] **CORRECT - Items Response**: `{ "items": [...] }` → Use `source: "items"`
- [ ] **CORRECT - Direct Array/Object**: `[...]` or `{...}` → NO source parameter
- [ ] **NEVER use empty source**: `source: ""` is WRONG - omit the parameter
- [ ] **NEVER use paths as source**: `/products` is WRONG - source is a property name

### 8. Data Extraction Validation

- [ ] **ALWAYS check store result length**: `storeItems.length > 0`
- [ ] **Extract data for single store**: `storeItems[0].data`
- [ ] **Extract data for multiple stores**: `storeItems.flatMap(item => item.data)`
- [ ] **Handle empty results**: Provide fallback like `[]` or `null`

### 9. JavaScript Quality

- [ ] **Variables declaration**: Use `let` or `const` - Never `var`
- [ ] **No external libraries**: Only use built-in JavaScript functions
- [ ] **ID generation**: Use `crypto.randomUUID()` - Never `Math.random()` or custom functions
- [ ] **Multiline string indentation**: Template literals with YAML/JSON content must be properly indented
- [ ] **Template literal balance**: Every opening backtick `` ` `` must have a matching closing backtick — **NEVER** close a template literal with `"`. Pay special attention when there are mixed `"`
- [ ] **Bracket balance**: **IMPORTANT** Every `{` has a matching `}`, every `[` has a matching `]`, every `(` has a matching `)` — each `x-handler` block must be syntactically valid JavaScript on its own
- [ ] Make sure there are no `}` without their corresponding `{`. Pay special attention at the end of the `x-handler` block
- [ ] **Explicit Content-Type in x-handler**: Every `x-handler` response sets `Content-Type` explicitly and matches selected media type
- [ ] Proper error handling with try-catch where needed
- [ ] **CSV quote escaping**: When building CSV output, use ``` return `"${value.replace(/"/g, '""')}"` ``` — template literal closed with backtick, no backslash escaping of `"` inside the literal

### 10. Structure Validation

- [ ] **File starts with `info` section** with title, description, version
- [ ] **Only `paths` section follows** - No other OpenAPI sections
- [ ] **Each path only contains `x-store` and/or `x-handler`** - No other OpenAPI properties
- [ ] **Proper YAML indentation** (2 spaces per level)

### 11. Logic Validation

- [ ] **Code rules in x-handler** are followed
- [ ] **Existence checks** before update/delete operations
- [ ] **Proper HTTP status codes** for all response scenarios
- [ ] **Consistent error message format**

**CRITICAL: If ANY checkbox above fails, STOP and fix the issue before proceeding. Do not deliver incomplete or incorrect configurations.**

## COMMON MISTAKES TO AVOID

### ❌ Unbalanced Brackets in JavaScript

Every `x-handler` block must be syntactically valid JavaScript on its own. Before delivering any configuration, mentally (or literally) count opening and closing tokens for each block.

```javascript
// ❌ WRONG - Has unbalanced brackets: there's a stray } after context.response.ok(csvContent) that has no matching opener at the same scope
x-handler: |
  let csvContent = selectedHeaders + "\n" + paginatedRows.join("\n") + "\n";

  return context.response.ok(csvContent);}
    // ❌ Unbalanced brackets, has no matching opener

// ✅ CORRECT - Every opener has a matching closer
x-handler: |
  let storeItems = context.store("products").get();
  let items = storeItems.flatMap(item => item.data);
  let result = items.filter(item => {
    if (item.active) {
      return true;
    }
    return false;
  });
  return context.response.ok(result);
```

**Bracket balance rules:**
- Count `{` vs `}`, `[` vs `]`, `(` vs `)` — totals must match within each `x-handler`
- Arrow functions with a block body (`=> {`) need a closing `}`
- Every `if`, `for`, `while` block body in braces needs a closing `}`
- Every function call `someFn(` needs a closing `)`
- Array literals `[` need a closing `]`

### ❌ Wrong Store Names

```yaml
# WRONG
x-store:
  target: product[:productId]       # ❌ No discriminators
  target: /products                 # ❌ No paths
  target: products/items            # ❌ No nested paths

# CORRECT
x-store:
  target: products                  # ✅ Simple name
  target: employees                 # ✅ Simple name
  target: environments              # ✅ Simple name
```

### ❌ Duplicate Store Names

```yaml
# WRONG - Reusing store names
paths:
  /catalog/products:              # ❌ First definition
    get:
      x-store:
        target: products            # Defined here
  
  /orders/products:               # ❌ Duplicate!
    get:
      x-store:
        target: products            # Same name - CONFLICT!

# CORRECT - Unique store names with context
paths:
  /catalog/products:              # ✅ First context
    get:
      x-store:
        target: catalogProducts     # Unique name
  
  /orders/products:               # ✅ Second context
    get:
      x-store:
        target: orderProducts       # Different unique name

# ANOTHER CORRECT EXAMPLE - Domain-specific naming
paths:
  /portal-domains/entities:       # ✅ Domain context
    get:
      x-store:
        target: domainEntities      # Clear context
  
  /api-registry/entities:         # ✅ API context
    get:
      x-store:
        target: apiEntities         # Different context
```

### ❌ Wrong Store API Usage

```javascript
// WRONG
context.store("product[:productId]").get();     // ❌ No discriminators
context.store("products").updateById('id', productId, data);  // ❌ Method removed
context.store("products").deleteById('id', productId);        // ❌ Method removed

// CORRECT
context.store("products").get({ productId: "123" });  // ✅ Filter by keys
context.store("products").update({ productId: "123", data: {...} });  // ✅ Update by keys
context.store("products").delete({ productId: "123" });  // ✅ Delete by keys
```

### ❌ Wrong Data Extraction

```javascript
// WRONG - Not extracting data field
let items = context.store("employees").get({ storeId: myStoreId });
// items = [{ storeId: 1, data: [...] }] - This is WRONG

// CORRECT - Extract data field
let storeItems = context.store("employees").get({ storeId: myStoreId });
let items = storeItems.length > 0 ? storeItems[0].data : [];
// items = [{ name: "John", ... }, { name: "Jane", ... }] - This is CORRECT

// CORRECT - Extract from multiple stores
let storeItems = context.store("employees").get();
let allEmployees = storeItems.flatMap(item => item.data);
```

### ❌ Using x-store for Write Operations

```yaml
# WRONG
/products:
  post:
    x-store:                # ❌ NO x-store for create
      target: products

# CORRECT
/products:
  post:                     # ✅ Only x-handler
    x-handler: |
      let body = context.request.body();
      // creation logic
```

### ❌ Reserved Key Usage

```javascript
// WRONG - "data" is reserved
context.store("products").create("data", "productId");  // ❌ Cannot use "data" as key

// CORRECT
context.store("products").create("productId");          // ✅ Use other names
```

### ❌ Wrong Source Usage

```yaml
# WRONG - Empty or path-like sources
x-store:
  source: ""                          # ❌ Empty source - omit instead
  source: "/api/products"             # ❌ Path as source
  source: "products/data"             # ❌ Nested path

# CORRECT - Property names from response body
x-store:
  source: "data"                      # ✅ Response: { "data": [...] } or { "data": [...], "pagination": {...} }
  source: "items"                     # ✅ Response: { "items": [...] }
  # NO source parameter               # ✅ Response: [...] or {...}
```

### ❌ Missing x-handler in GET responses wrapped in `data`

```yaml
# WRONG - GET collection wrapped in `data` without x-handler
/products:
  get:
    x-store:
      source: "data"
      target: products

# CORRECT - Wrapped collection responses require x-handler
/products:
  get:
    x-store:
      source: "data"
      target: products
    x-handler: |
      let storeItems = context.store("products").get();
      let items = storeItems.flatMap(item => item.data);
      return context.response.ok({
        data: items
      });
```

### ❌ Missing explicit Content-Type in x-handler responses

```yaml
# WRONG - No explicit Content-Type header
/reports/export:
  get:
    x-handler: |
      let csvContent = "id,name\n1,Report A\n";
      return context.response.ok(csvContent);

# CORRECT - Explicit Content-Type aligned with selected media type
/reports/export:
  get:
    x-handler: |
      let csvContent = "id,name\n1,Report A\n";
      return context.response.value(200, csvContent, {
        "Content-Type": "text/csv"
      });
```

### ❌ Wrong Multiline String Indentation

```yaml
# WRONG - Multiline content not indented
/products/{productKey}/spec:
  get:
    x-handler: |
      let productKey = context.request.params("productKey");
      
      // ❌ YAML content not indented - breaks structure
      let specContent = `openapi: 3.0.0
info:
  title: Product API
  version: 1.0.0
paths:
  /products:
    get:
      summary: Get products`;
      
      return context.response.ok(specContent);

# CORRECT - Multiline content properly indented
/products/{productKey}/spec:
  get:
    x-handler: |
      let productKey = context.request.params("productKey");
      
      // ✅ YAML content indented to maintain structure
      let specContent = `openapi: 3.0.0
        info:
          title: Product API
          version: 1.0.0
        paths:
          /products:
            get:
              summary: Get products`;
      
      return context.response.ok(specContent);

# CORRECT - JSON multiline content indented
/config:
  get:
    x-handler: |
      let configJson = `{
        "settings": {
          "enabled": true,
          "timeout": 3000
        },
        "features": ["auth", "logging"]
      }`;
      
      return context.response.ok(JSON.parse(configJson));
```
