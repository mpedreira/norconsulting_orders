---
name: loki-rules
description: Mandatory rules and best practices for Grafana Loki integration in agents. Provides guidance for comprehension, configuration and usage to ensure consistency and reliability using Loki-related tools.
---

# Loki Rules

This document describes the rules to use Grafana Loki-related tools.

## Querying logs with LogQL

LogQL queries consist of two parts: the **log stream selector** and the **log pipeline**.

### Log Stream Selector
Selects the log streams to query. It looks like a PromQL selector.
- `{app="mysql", name="mysql-backup"}`
- `{job="varlogs"}`

> IMPORTANT: Only indexed labels work in the stream selector (see `loki_label_names` tool). In order to filter by non-indexed labels, they must be specified after parsing the stream (tipically JSON) with log pipelines.

#### Required labels
There are two labels which are **mandatory** in log stream selectors here at Inditex:
- `projectkey` (in favor of deprecated `jirakey`, `stream_filter`)
- `environment`

### Log Pipeline
Parses and filters the log lines.
- **Line Filter**:
    - `|= "error"`: Log line contains "error".
    - `!= "info"`: Log line does not contain "info".
    - `|~ "error|critical"`: Regex match.
- **Parsers**:
    - `| json`: Extracts labels from JSON logs.
    - `| logfmt`: Extracts labels from logfmt logs.
    - `| regexp "..."`: Extracts labels using regex.
> If not explicitly stated otherwise, always use `| json` when querying Loki as it improves parsing and legibility.

### Metric Queries
You can generate metrics from logs.
- **Count over time**: `count_over_time({job="mysql"}[5m])`
- **Rate of errors**: `rate({app="foo"} |= "error" [1m])`

## Tools

### `loki_query`
Executes a LogQL expression against a given Loki datasource. It can perform both instant and range queries based on the `kind` parameter.
- **Use for**: Fetching log data over a specified time range (both log entries and log-based metrics) or at a specific instant (log-based metrics only).
- **Input**: `datasource_uid`, `logql`, `start`, `end`, `step`, `limit` `direction`, `kind`.
- **Output**: Time series or log lines depending on the LogQL query.
- **Default values**:
    - `start`: now-1h (omitted for instant queries)
    - `end`: now
    - `step`: 1m (omitted for instant queries)
    - `limit`: 10
    - `direction`: backward

### `loki_label_names`
Lists indexed labels for log streams matching the LogQL selector.
- **Use for**: Identifying which labels can be used in the log stream selector versus those that need to be parsed in the log pipeline.
- **Input**: `datasource_uid`, `logql` (selector only), `start`, `end`.
- **Output**: List of indexed label names.
- **Default values**:
    - `start`: now-1h
    - `end`: now

### `loki_label_values`
Lists values for a specific label name in log streams matching the LogQL selector.
- **Use for**: Discovering possible values for a given label.
- **Input**: `datasource_uid`, `logql` (selector only), `label_name`, `start`, `end`.
- **Output**: List of label values for the specified label name.
- **Default values**:
    - `start`: now-1h
    - `end`: now

## Rules

- The `datasource_uid` parameter is populated by default, so ignore it unless stated otherwise.
- Always include `projectkey` and `environment` labels in the log stream selector, as they are mandatory for filtering logs.
- If not provided, try to extract `projectkey` from the root-level `application.yml` file. If not found, require the user to provide it.
- If not provided, default the `environment` label to `pro`.
- Use `loki_label_names` to verify which labels are indexed before including them in the log stream selector or, if not indexed, ensure they are parsed in the log pipeline.
- Always use `| json` in the log pipeline to parse JSON logs.
- When filtering by non-indexed labels, ensure they are specified in the log pipeline after parsing the logs.
- For metric queries, prefer using `rate()` over `count_over_time()` for better performance and accuracy.
- Limit the number of log lines returned by using the `limit` parameter in `loki_query_range` and `loki_query_instant` tools to avoid excessive data retrieval.
- When querying logs for error analysis, always include a filter for log level (e.g., `level="ERROR"`) in the log stream selector.
- For performance optimization, avoid using complex regex filters in the log stream selector; instead, apply them in the log pipeline.

## Examples

**1. Find error logs for 'PROJECTKEY'**
```logql
{projectkey="PROJECTKEY", environment="pro", level="ERROR"} | json
```

**2. Find error logs for 'PROJECTKEY' in 'pre' environment**
```logql
{projectkey="PROJECTKEY", environment="pre", level="ERROR"} | json
```

**3. Find error logs for 'PROJECTKEY' with build 20240416**
```logql
{projectkey="PROJECTKEY", environment="pro", level="ERROR"} | json | build="20240416"
```

**4. Rate of error logs per minute for 'PROJECTKEY'**
```logql
rate({projectkey="PROJECTKEY", environment="pro", level="ERROR"}[1m])
```
