
# README and SUMMARY Documentation Rules

## Mandatory Sections (Pre-generation Checklist)

The following sections are **always required** and **must be present in every README.md generated in Step 1**, regardless of certification feedback. Do not wait for certification to detect missing sections — enforce them upfront before writing any file.

| Certification rule | Required heading |
|--------------------|-----------------|

| EX_MD050 | `## About` |
| EX_MD055 | `### Main Goal` (nested under `## About`) |
| EX_MD056 | `### Specifics` (nested under `## About`) |
| EX_MD057 | `## Usage` |
| EX_MD051 | `### Configuration` (nested under `## Usage`) |
| EX_MD054 | `### Example` (nested under `## Usage`) |
| EX_MD052 | `## Documentation` |

### Additional formatting rules

- Wrap all email addresses with angle brackets: `<email@domain.com>` — never leave them as bare text.
- Every fenced code block must declare a language (e.g. ` ```json `, ` ```yaml `, ` ```bash `).

## Live Documentation Source

**MANDATORY**: Call `mcp_api-designer_search_tool` with the query below to fetch the content and guidelines for each section from the API Portal documentation:

> **Query**: `"API Portal README mandatory sections About Main Goal Specifics Usage Configuration Example Documentation content guidelines Inditex"`

Use the content returned by api-designer to determine what to write inside each required section. The api-designer response is the authoritative source for section content. Do not apply personal judgment on what to include — follow api-designer guidance exactly.

## Examples

See [../assets/readme.md](../assets/readme.md) for structured examples of README and SUMMARY documentation.
