---
name: prometheus-rules
description: Mandatory rules and best practices for Prometheus integration in agents. Provides guidance for comprehension, configuration and usage to ensure consistency and reliability using Prometheus-related tools.
---

# Prometheus Rules

This document describes the rules to use Prometheus-related tools.

## PromQL Basics

PromQL allows you to filter, aggregate, and manipulate metric data.

### Selectors
Select time series by metric name and labels:
- `amiga_http_requests_total`: Select all time series with this metric name.
- `amiga_http_requests_total{job="api-server", endpoint="/api/v1/users"}`: Select series with specific values for labels.

### Range Vectors
Select a range of samples back from the current instant:
- `amiga_http_requests_total[5m]`: Select the last 5 minutes of data for each series.

### Functions
- **`sum(v instant-vector)`**: Sums the values of all time series in the vector.
    - Example: `sum(amiga_http_requests_total{job="api-server"})`
- **`avg(v instant-vector)`**: Averages the values of all time series in the vector.
- **`max(v instant-vector)`**: Finds the maximum value among all time series in the vector.
- **`min(v instant-vector)`**: Finds the minimum value among all time series in the vector.
- **`count(v instant-vector)`**: Counts the number of time series in the vector.
- **`increase(v range-vector)`**: Calculates the increase in the value of a counter over the specified time range.
    - Example: `increase(amiga_http_requests_total[1m:1m])`
- **`rate(v range-vector)`**: Calculates the per-second average rate of increase of the time series in the range vector.
    - Example: `rate(amiga_http_requests_total[5m])`
- **`irate(v range-vector)`**: Calculates the instant rate of increase (better for volatile counters).
- **`sum_over_time(v range-vector)`**: Sums the values over the specified time range.
    - Example: `sum_over_time(amiga_http_requests_total[1m:1m])`
- **`avg_over_time(v range-vector)`**: Averages the values over the specified time range.
- **`max_over_time(v range-vector)`**: Finds the maximum value over the specified time range.
- **`min_over_time(v range-vector)`**: Finds the minimum value over the specified time range.
- **`count_over_time(v range-vector)`**: Counts the number of samples over the specified time range.
- **`histogram_quantile(φ float, b instant-vector)`**: Calculates the φ-quantile (0 ≤ φ ≤ 1) from a histogram.
    - Example: `histogram_quantile(0.95, sum(rate(http_request_duration_seconds_bucket[5m])) by (le))`

> IMPORTANT: The above functions can be combined not only with filtering and grouping by labels to perform complex analyses, but also nested to achieve advanced computations.
For example, you can compute the average increase of a given counter across multiple time series grouped by a specific label using:
> `avg(increase(amiga_http_requests_total{projectkey="PROJECTKEY"}[1m:1m])) by (endpoint, status)`
> On the other hand, for gauges, you can compute the maximum value over time across multiple time series grouped by a specific label using:
> `max(max_over_time(amiga_cpu_usage{projectkey="PROJECTKEY"}[1m:1m])) by (instance)`

## Tools

### `prometheus_query`
Executes a PromQL expression against a given Prometheus datasource. It can perform both instant and range queries based on the `kind` parameter.
- **Use for**: Getting metrics data either over a specified time range or at a single point in time.
- **Input**: `datasource_uid`, `promql`, `start`, `end`, `step`, `limit`, `kind`.
- **Output**: Time series data points or instant vector data depending on the query type.
- **Default values**:
    - `start`: now-1h (ommitted for instant queries)
    - `end`: now
    - `step`: 1m (ommitted for instant queries)
    - `limit`: 0 (disabled)
    - `kind`: range

### `prometheus_metric_names`
Lists available metrics matching the PromQL selector.
- **Use for**: Discovering what metrics are available in the Prometheus datasource.
- **Input**: `datasource_uid`, `promql`, `start`, `end`, `limit`.
- **Output**: List of metric names.
- **Default values**:
    - `start`: now-1h
    - `end`: now
    - `limit`: 0 (disabled)

### `prometheus_label_names`
Lists available labels in series matching the PromQL selector.
- **Use for**: Understanding the dimensions available for filtering and grouping metrics.
- **Input**: `datasource_uid`, `promql`, `start`, `end`, `limit`.
- **Output**: List of label names.
- **Default values**:
    - `start`: now-1h
    - `end`: now
    - `limit`: 0 (disabled)

### `prometheus_label_values`
Lists values for a specific label name in series matching the PromQL selector.
- **Use for**: Finding possible values for a label to use in queries.
- **Input**: `datasource_uid`, `label_name`, `promql`, `start`, `end`, `limit`.
- **Output**: List of label values for the specified label name.
- **Default values**:
    - `start`: now-1h
    - `end`: now
    - `limit`: 0 (disabled)

## Rules
- The `datasource_uid` parameter is populated by default, so ignore it unless stated otherwise.
- If the user does not provide the specific metric names to query, always list available metrics for the project using `prometheus_metric_names` matching the current `projectkey` and let the user choose from them. If the user does not provide it, try to extract `projectkey` from the root-level `application.yml` file. If not found, require the user to provide it.
- As done with metric names, if the user does not provide specific label names or values to filter/group by, always list available labels and their values using `prometheus_label_names` and, if needed, `prometheus_label_values` for the selected metric(s) and let the user choose from them.
- Always treat metrics with names ending in `_total`, `_count`, or `_sum` as counters. Other metrics are typically gauges or at least can be treated as such.
- Always use appropriate aggregation functions (e.g., `sum`, `avg`, `max`) when querying multiple time series.
- For counters, always use rate functions (`rate`, `irate`, `increase`) over a range vector to compute rates of change.
- For gauges, use instant vectors directly or apply functions like `sum_over_time`, `avg_over_time`, `max_over_time`, etc., as needed.
- Ensure time ranges and steps are appropriate for the data resolution and analysis needs.
- For range vectors, always use the subquery syntax approach (e.g., `[1m:1m]`). Make sure to align the interval with the step size to avoid data gaps (e.g., use `[1m:1m]` for a 1m step).
- Never query raw metrics without applying filtering, aggregation, or rate functions, as this can lead to severe impact in performance in the Prometheus backend.

## Examples

**1. Analyze the HTTP error rate in the last 30 minutes**
- `prometheus_metric_names` to list HTTP-related metrics for the project with:
    - `promql`: {__name__=~".*http.*", projectkey="PROJECTKEY"}
- Ask the user to select the relevant metric(s) (e.g., `amiga_http_requests_total`).
- `prometheus_label_names` to list labels for the selected metric with:
    - `promql`: amiga_http_requests_total{projectkey="PROJECTKEY"}
- Ask the user to select relevant labels (e.g., `environment`, `endpoint`, `status`).
- `prometheus_query_range` with:
    - `promql`: sum(increase(amiga_http_requests_total{status=~"5.*", projectkey="PROJECTKEY", environment="pro"}[1m:1m])) by (endpoint, status)
    - `start`: now-30m
    - `end`: now
    - `step`: 1m
