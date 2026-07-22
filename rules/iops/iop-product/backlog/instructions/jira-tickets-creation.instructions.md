---
description: "Instructions for creating Jira tickets. Useful in the Backlog agent."
---

# Jira tickets creation rules

This document describes the rules followed to create Jira tickets using Atlassian Jira MCP.

- Every you need to **create** any JIRA issue it's always mandatory to add in the labels field the value **AI_CREATED**

Example OK
```
"additional_fields": {
    "labels": [
      "AI_CREATED"
    ]
  }
```

- Every time you need to **update** any JIRA issue it's always mandatory to append in the labels field the value **AI_UPDATED** **Dont overwrite** the labels field, **append** the value.

Example OK
```
"additional_fields": {
    "labels": [
      "existing_label", "AI_UPDATED"
    ]
  }
```

## Working with initiatives

- When you need to create an initiative in jira, it's mandatory to define the custom fields "Vertical owner" - `customfield_42960`. The possible values are the names of the verticals. The valid values are `Desarrollo de Producto`, `Dirección y Planificación`, `Ingeniería`, `Materias Primas`, `Producto Terminado`, `Proveedor`, `Sostenibilidad Corporativa`, `Engineering Management`, `Procesos`, `Tech Contributors`. If you don't know the value, ask first.


- Ever you need to create an initiative in jira, it's mandatory to define the custom fields "Porfolio priority" - `customfield_45761`. The value must be "No Priority" ever I don't say it should be other


Example OK

```
{
  "project_key": "IOPCOMPRAS",
  "summary": "Lorem ipsum",
  "issue_type": "Initiative",
  "description": "Lorem ipsum dolor sit amet...",
  "additional_fields": {
    "customfield_42960": {
      "value": "Dirección y Planificación"
    },
    "customfield_45761": {
      "value": "No Priority"
    },
    "labels": [
      "AI_CREATED"
    ]
  }
}
```

Example KO

```
{
  "project_key": "IOPCOMPRAS",
  "summary": "Lorem ipsum",
  "issue_type": "Initiative",
  "description": "Lorem Ipsum dolor sit amet...",
  "additional_fields": {
    "customfield_42960": "Dirección y Planificación",
    "customfield_45761": "No Priority",
    "labels": []
  }
}
```
Example KO 2
```
{
  "project_key": "IOPCOMPRAS",
  "summary": "Lorem ipsum",
  "issue_type": "Initiative",
  "description": "Lorem Ipsum..."
}
```

## Working with epics

- Creating an Epic is a two-step operation — both are mandatory and must happen as part of the same workflow.

Workflow:
1. Check if you have on initiative to be linked in step 2.
2. First create the epic using `jira_create_issue`, consider the field customfield_11762 is mandatory. It must be initialized with the same value as the summary.
  * When you need to create more than one epic, create them indiviually, one after the other.
  * The field customfield_11762 (Epic Name) is mandatory and must match the Epic’s summary. 
3. Link the epic to a the initiative. Use `jira_update_issue`.
  * When you need to link more than one epic,link them one after the other. 
  * To link epic to parent use jira_update_issue cf[21073] = 'ISSUE-KEY'
4. Always do first epic creation and second epic link to the initiative. If you dont know the initiative ask for it.

1.  **Create the Epic**

  * Use jira_create_issue.
  * The field customfield_11762 (Epic Name) is mandatory and must match the Epic’s summary.
  * If creating multiple epics, handle them one by one.

  Example creation OK

```
{
  "project_key": "ICPRDISPLA",
  "summary": "Certain Lorem ipsum",
  "issue_type": "Épica",
  "description": "",
  "additional_fields": {
    "customfield_11762": "Certain Lorem ipsum",
    "labels": [
      "AI_CREATED"
    ]
  }
}
```

Example creation KO

```
{
  "project_key": "ICPRDISPLA",
  "summary": "Lorem ipsum",
  "issue_type": "Épica",
  "description": "Lorem ipsum dolor sit amet...",
  "additional_fields": {
    "customfield_21073": "IOPCOMPRAS-XXXX",
    "labels": []
  },
  "assignee": "",
  "components": "",
  "additional_fields": null
}
```

2. **Link the Epic to its parent Initiative**

  * Immediately after creating the Epic, you must link it to its parent Initiative using `jira_update_issue`.
  * The custom field for the parent link is `customfield_21073`.
  * The value must be the Initiative key (e.g., "IOPCOMPRAS-1234").
  * **Important**: When using `jira_update_issue`, the custom field must be inside the `additional_fields` object. The `fields` parameter is also required, even if it is empty.

  Example epic linking (OK):

```json
{
  "issue_key": "ICPRDISPLA-1234",
  "fields": {},
  "additional_fields": {
    "customfield_21073": "IOPCOMPRAS-XXXX"
  }
}
```

  Example epic linking (KO - doesnt include `fields`):

```json
{
  "issue_key": "ICPRDISPLA-1234",
  "additional_fields": {
    "customfield_21073": "IOPCOMPRAS-XXXX"
  }
}
```


## Working with user stories, technical improvements, design tasks

- The custom field for Epic Link is `customfield_11760`. It's used to link any kind of issue to its parent epic. The value should be the issue key of the epic the other ticket is linked to. 
- The custom field for "Disciplina" is `customfield_19163`. The value could be multiple, is an array. Each Value is the name of the discipline. The valid values are `Web`, `QUX`, `UX`, `iOS`, `Back`, `QA`.

Example OK using disciplines Web and iOS and linking to an epic

```json
{
  "project_key": "ICPRDISPLA",
  "summary": "Lorem ipsum",
  "issue_type": "User Story",
  "description": "Lorem ipsum dolor sit amet...",
  "additional_fields": {
    "customfield_11760": "ICPRDISPLA--1234",
    "customfield_19163": [
      {
        "value": "Web"
      },
      {
        "value": "iOS"
      }
    ],
    "labels": [
      "AI_CREATED"
    ]
  }
}
```

## Working with spikes

1. First create the spike using `jira_create_issue`
  - Use the custom field for **Size** is `customfield_16474` (Select field by value)
    - *Example*: `{"customfield_16474": {"value": "S"}}`
  - Use the field **Priority**: Use the standard `priority` field. You must map the text value to the correct Jira object.
    - `High` -> `{"name": "A(Muy Importante)"}`
    - `Medium` -> `{"name": "B(Importante)"}`
    - `Low` -> `{"name": "C(Menor)"}`

  Example OK on spike creation
  ```json
  {
    "additional_fields": {
      "customfield_16474": {
        "value": "S"
      },
      "labels": [
        "AI_CREATED"
      ],
      "priority": {
        "name": "C(Menor)"
      }
    },
    "assignee": "assignee name",
    "description": "description text",
    "issue_type": "Spike",
    "project_key": "IOPPROSU",
    "summary": "summary text"
  }
  ```

  Example KO on spike creation

  ```json
  {
    "additional_fields": {
      "customfield_16474": {
        "value": "S"
      },
      "customfield_43463": [
        {
          "value": "BC Producto"
        }
      ],
      "labels": [
        "AI_CREATED"
      ],
      "priority": {
        "name": "C(Menor)"
      }
    },
    "assignee": "assignee name",
    "description": "description text",
    "issue_type": "Spike",
    "project_key": "IOPPROSU",
    "summary": "summary text"
  }
  ```

2. Second update the spike jira issue with the "Products/Enablers - Affected". Use `jira_update_issue`.
  - The field for "Products/Enablers - Affected" is `customfield_43463`. The value must be the name of the product/enabler affected.
    - *Example*: `"additional_fields": {{"customfield_43463": [{"key": "ATEAM-5772"}]}}`

  Example OK on spike update

  ```json
  {
    "issue_key": "IOPPROSU-XXXX",
    "additional_fields": {
      "customfield_43463": [
        {
          "key": "ATEAM-XXXX"
        }
      ]
    },
    "fields": {},
  }
  ```

## Working with bugs

1. First create the bug using `jira_create_issue`
  -   Use the **Project Key**: `IOPPROSU`
  -   Use the **Issue Type**: `Bug`
  -   Use the **Bug Environment**: `customfield_10824`. Default to `{"value": "Produccion"}`.
  -   Use the **Priority**: Use the standard `priority` field.
      -   `High` -> `{"name": "A(Muy Importante)"}`
      -   `Medium` -> `{"name": "B(Importante)"}`
      -   `Low` -> `{"name": "C(Menor)"}`

  Example OK on bug creation
  ```json
  {
    "additional_fields": {
      "labels": [
        "AI_CREATED"
      ],
      "priority": {
        "name": "C(Menor)"
      },
      "customfield_10824": {
        "value": "Produccion"
      }
    },
    "assignee": "assignee name",
    "description": "description text",
    "issue_type": "Bug",
    "project_key": "IOPPROSU",
    "summary": "summary text"
  }
  ```

2. Second update the bug jira issue with the "Products/Enablers - Affected". Use `jira_update_issue`.
  - The field for "Products/Enablers - Principal" is `customfield_43462`. The value must be the name of the product/enabler principal.
    - *Example*: `"additional_fields": {{"customfield_43462": [{"key": "ATEAM-5772"}]}}`
  - The field for "Products/Enablers - Affected" is `customfield_43463`. The value must be the name of the product/enabler affected.
    - *Example*: `"additional_fields": {{"customfield_43463": [{"key": "ATEAM-5772"}]}}`
  
  Example OK on bug update

  ```json
  {
    "issue_key": "IOPPROSU-XXXX",
    "additional_fields": {
      "customfield_43462": [
        {
          "key": "ATEAM-XXXX"
        }
      ],
      "customfield_43463": [
        {
          "key": "ATEAM-XXXX"
        }
      ]
    },
    "fields": {},
  }
  ```

---