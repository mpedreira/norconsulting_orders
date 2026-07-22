# Jira Rules

This document describes the rules to use Atlassian Jira via the MCP Atlassian server.

Use always this [Jira URL](https://jira.inditex.com/jira) to access to the INDITEX Jira.

## Token Optimization

ALWAYS set `output_format=toon` on every Jira **read** tool that supports it. This yields ~31% average token savings (up to 52% on flat lists).

**Read tools that support `output_format=toon`:**

`jira_search`, `jira_get_issue`, `jira_get_issue_comments`, `jira_get_transitions`, `jira_get_all_projects`, `jira_get_project_issues`, `jira_get_current_user`, `jira_search_users`, `jira_get_agile_boards`, `jira_get_sprints_from_board`, `jira_get_sprint_issues`, `jira_get_board_issues`, `jira_get_worklog`, `jira_get_issue_links`, `jira_get_link_types`, `jira_get_user_profile`, `jira_search_fields`.

## Creating Issues

Always prefer **type-specific creation tools** over the generic `jira_create_issue`. They automatically handle custom field mappings (e.g., Epic Name, Bug Environment).

### Issue Type Selection Guide

| Issue Type | Tool | When to use |
|---|---|---|
| Epic | `jira_create_epic` | Large body of work spanning multiple sprints, broken into stories. Auto-maps `summary` to Epic Name field. |
| User Story | `jira_create_story` | Feature/functionality from the end user's perspective, completable in a sprint |
| Initiative | `jira_create_initiative` | Collection of epics driving a common goal, spanning quarters/releases |
| Spike | `jira_create_spike` | Research, investigation, or proof-of-concept work |
| Strategic Theme | `jira_create_strategic_theme` | High-level business strategies guiding multiple initiatives |
| Task | `jira_create_task` | Technical/administrative work that doesn't deliver direct user value |
| Bug | `jira_create_bug` | Defect in existing functionality. Use `environment` param (e.g., `"Produccion"`, `"Pre-Produccion"`, `"Testing"`) |
| Sub-task | `jira_create_subtask` | Smaller unit of work within a story/task/bug. Requires `parent` |
| KPI | `jira_create_kpi` | Track metrics/performance indicators. Sub-task type, requires `parent` |
| Design | `jira_create_design` | UX/UI design tasks: mockups, wireframes, prototypes |
| Petición de Negocio | `jira_create_business_request` | Business stakeholder requests (specific to projects like `PGCOMERC`). Requires `business_domain` and `request_type` |

Use `jira_create_issue` as generic fallback only when no type-specific tool fits.

## Workflow Tips

- **Transitioning**: First call `jira_get_transitions` to get available transition IDs, then use `jira_transition_issue` with the desired `transition_id`.
- **Parent linking**: To link a child issue to a parent (e.g., Story to Epic), use `jira_update_issue` with `fields: "{\"parent\": {\"key\": \"PARENT-KEY\"}}"`.
- **Link types**: Use `jira_get_link_types` (with `output_format=toon`) to discover available link types before creating issue links.
- **User lookup**: Use `jira_search_users` to find usernames before assigning issues.
- **Field discovery**: Use `jira_search_fields` with `output_format=toon` to discover available fields per project.

## Field Reference

### Field Values

- **Status**: `Open`, `Analyzing`, `Backlog`, `Ready to Start`, `Prioritized`, `In Progress`, `Ready to Verify`, `Deployed`, `Closed`, `Epic Refinement`, `Discarded`, `To deploy`, `Delayed`.
- **Priority**: `A++ (Bloqueo)`, `A+ (Crítico)`, `A (Muy Importante)`, `B (Importante)`, `C (Menor)`, `D (Trivial)`.

### Custom Fields for JQL

| Field | `cf[id]` | Also known as | JQL example |
|---|---|---|---|
| Vertical Owner | `cf[42960]` | Owner, Dueños | `"Vertical Owner" = 'VALUE'` |
| Affected Product Verticals | `cf[44260]` | Verticales Afectadas | `"Affected Product Verticals" = 'VALUE'` |
| Parent Link | `cf[21073]` | — | `"Parent Link" = 'ISSUE-KEY'` |
| Jira Product Discovery Link | `cf[51460]` | — | `"Jira Product Discovery Link" IS NOT EMPTY` |
| Product/Enabler - Principal | `cf[43462]` | Producto Principal | `"Product/Enabler - Principal" = 'VALUE'` |
| Products/Enablers - Affected | `cf[43463]` | Productos Afectados | `"Products/Enablers - Affected" = 'VALUE'` |
| Portfolio Priority | `cf[45761]` | Priority | `"Portfolio Priority" = 'VALUE'` |

### Other Custom Fields

| `customfield_id` | Name | Notes |
|---|---|---|
| `customfield_10824` | Bug Environment | Auto-handled by `jira_create_bug` |
| `customfield_11762` | Epic Name | Auto-handled by `jira_create_epic` |
| `customfield_16362` | Business Domain | Auto-handled by `jira_create_business_request` |
| `customfield_14464` | Business Request Type | Auto-handled by `jira_create_business_request` |
| `customfield_10100` | Epic Link | Legacy projects |
| `customfield_10008` | Story Points | Agile estimation |
| `customfield_10009` | Sprint | Assigned sprint |
| `customfield_10010` | Flagged | Blocked issue marker |
| `customfield_10011` | Rank | Backlog order |
| `customfield_10012` | Parent | Parent issue (sub-tasks) |

## Tools to Avoid

- `jira_get_all_projects`: Can return too many projects, causing context overflow. Use the `recent` parameter to limit results.
- `jira_get_project_issues`: Can return too many issues. Use `jira_search` with specific JQL instead.
