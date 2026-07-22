---
name: tempo-rules
description: Mandatory rules and best practices for Tempo integration in agents. Provides guidance for comprehension, configuration and usage to ensure consistency and reliability using Tempo-related tools.
---

# Tempo Rules

This document describes the rules to use Tempo-related tools. Tempo is a distributed tracing backend. It uses TraceQL (Trace Query Language) to find traces.

## TraceQL Basics

TraceQL allows you to search for traces based on span attributes, timing, and structure.

### Selectors
Select traces based on resource and/or span attributes.
- `{ resource.environment="pro" && span.projectkey="PROJECTKEY" && span.http.mtc_path="/my/{parametrized}/path" }`
- `{ resource.environment="pro" && span.projectkey="PROJECTKEY" && span.http.status_code=~"5.*" }`

### Intrinsic Fields
- `duration`: Duration of the span or trace.
- `status`: Status of the span (ok, error).
- `name`: Name of the span.
> IMPORTANT: Currently, the `status` field is not being properly populated in all spans. Use span attributes like `span.status`, `span.result`, `span.http.status_code` or `span.grpcstatus` to filter for errors instead.

### Structural Operators
- `>>`: Parent-child relationship.
- `&&`: Logical AND (both conditions must be true in the trace).
- `||`: Logical OR (at least one condition must be true in the trace).

### Resource vs. Span Attributes
- Resource attributes apply to the entire trace (e.g., `resource.environment`).
- Span attributes apply to individual spans (e.g., `span.http.status_code`).
- Resource-based queries are generally more efficient, but the avaiability of attributes is limited to `resource.environment`.
- It is recommended to use resource-based attributes when possible for better performance, i.e., prefer `resource.environment="pro"` over `span.environment="pro"`.

## Tools

### `tempo_search`
Searches for traces matching a TraceQL query.
- **Use for**: Finding traces that meet specific criteria (e.g., "slow requests", "errors").
- **Input**: `datasource_uid`, `traceql`, `start`, `end`, `limit`.
- **Output**: List of traces matching the query.
- **Default values**:
  - `start`: now-1h
  - `end`: now
  - `limit`: 20

### `tempo_query_trace`
Retrieves a full trace by its ID.
- **Use for**: Inspecting the details of a specific trace found via search or logs.
- **Output**: Full trace data with spans and attributes.
- **Input**: `datasource_uid`, `trace_id`.

## Rules
- The `datasource_uid` parameter is populated by default, so ignore it unless stated otherwise.
- Always include `resource.environment` in your TraceQL queries to limit the search to traces from the given environmet.
- Use span attributes for filtering when resource attributes are insufficient.
- Limit the time range (`start`, `end`) to reduce the amount of data processed and speed up queries.
- Use structural operators to define relationships between spans when necessary.
- Set a reasonable `limit` to avoid overwhelming results and improve performance.

## Examples

**1. Find traces with 5xx errors**
```traceql
{ resource.environment="pro" && span.projectkey="PROJECTKEY" && span.http.status_code=~"5.*" }
```

**2. Find slow HTTP GET requests to the endpoint /foo/bar (> 1s)**
```traceql
{ resource.environment="pro" && span.projectkey="PROJECTKEY" && span.http.method="GET" && span.http.mtc_path="/foo/bar" && duration > 1s }
```

**3. Find traces where 'FRONTEND' calls 'BACKEND'**
```traceql
{ resource.environment="pro" && span.projectkey="FRONTEND" } >> { resource.environment="pro" && span.projectkey="BACKEND"}
```
