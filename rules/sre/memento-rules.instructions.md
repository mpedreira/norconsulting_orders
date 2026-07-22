---
name: memento-rules
description: Mandatory rules and best practices for Memento integration in agents. Provides guidance for comprehension, configuration and usage to ensure consistency and reliability using Memento-related tools.
---

# Memento Rules

This document describes the rules to use Memento-related tools. Memento is a backend for collecting infrastructure events such as deployments and rollouts, config changes, pod restarts, etc.

## Tools

### `memento_get_events`
Lists Memento events for the given filtering criteria and time range.
- **Use for**: Retrieving infrastructure events to correlate with metrics or logs.
- **Input**: `supraenvironment`, `environments`, `projectkeys`, `platformids`, `tenants`, `slots`, `from_time`, `to_time`.
- **Output**: List of events with details such as timestamp, type, description, and associated metadata.
- **Default values**:
  - `supraenvironment`: pro
  - `from_time`: now-1h
  - `to_time`: now

## Rules
- Always specify the `supraenvironment` parameter to ensure events are fetched from the correct environment.
- Use appropriate filters (e.g., `projectkeys`, `platformids`) to narrow down the event search to relevant contexts.
- If not provided, you may extract `projectkey` from the root-level `application.yml` file.
- If not provided, you may find the deployment configuration (e.g., `supraenvironment`, `environment`, `platformid`) for the application in the `deployments.yml` file inside the `paas` folder.
- When analyzing incidents, correlate Memento events with metric anomalies or log spikes to identify potential causes.
- For time-sensitive investigations, adjust the `from_time` and `to_time` parameters to focus on the relevant time window.

## Examples

**1. Has the app been deployed in 'des' environment in the last 30 minutes?**
- `memento_get_events` to list the events for the project with:
  - `supraenvironment`: des
  - `environments`: des
  - `projectkeys`: PROJECTKEY (extracted from `application.yml`)
  - `from_time`: now-30m
  - `to_time`: now

**2. Analyze infrastructure events in the plaform in the last hour**
- `memento_get_events` to list the events for the project with:
  - `supraenvironment`: pro (default)
  - `platformids`: platformid (extracted from `deployments.yml`)
  - `from_time`: now-1h
  - `to_time`: now
