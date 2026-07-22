---
description: "Use these rules when interacting with Jira in the context of IOP Product. It contains important information about custom fields for JQL queries."
---

#### Custom Field IDs

The following custom fields are commonly used in JQL queries:


- **Affected Tribes (`cf[44261]`)**:
  - Also referred to as: "Tribus Afectadas", "Tribes", "Platform"
  - Description: Platform tribes that need to develop as part of an initiative
  - Use in JQL: `"Affected Tribes" = 'VALUE'` or `cf[44261] = 'VALUE'`
