---
name: api-rest
description: >
  Comprehensive guide for designing REST APIs (OpenAPI 3.0.x only, never 3.1)
  following Inditex standards. Supports four modes: scaffold (structure only),
  create from prompt, create from Jira/GitHub issue, and review existing API.
  Certifies all generated/reviewed APIs to A+ rating (except scaffold).
---

# REST API Skill - Inditex OpenAPI Rules

## Intent Detection — Choose a Workflow

Analyse the user's request and route to **exactly one** workflow:

| User intent | Workflow |
|---|---|
| "scaffold", "create structure", "create empty API", "initialise API" | **Workflow A — Scaffold** |
| "create API", "design API", "generate API" + description text | **Workflow B — Create from Prompt** |
| Jira issue ID (e.g. `PROJECT-123`) or GitHub issue reference provided | **Workflow C — Create from Issue** |
| "review API", "check API", "audit API", "analyse API" | **Workflow D — Review API** |

If intent is ambiguous, ask the user **one** clarifying question before proceeding.

## Execution Contract

- Detect intent and route to the correct workflow before doing anything else.
- Before generating content, read this file and load only relevant `references/` files.
- Source of truth: user inputs + current API files + this skill + selected references.
- Never copy or adapt repository APIs/specs as template baseline.
- Complete all required questions in a single structured ask-questions call before writing files.
- If required input is missing, stop and ask; do not infer.
- Workflows B, C, and D must reach A+ certification before closing; Workflow A does not certify.
- For any edit on an existing API, re-evaluate applicable steps and re-certify.
- After certification, NEVER apply fixes or start an improvement loop without explicit user confirmation. Always stop and ask first.

## Global Compliance Rules

- **NEVER read an `assets/` file before calling `mcp_api-designer_search_tool`** for the corresponding reference topic.
- `assets/` files contain static examples for illustration only. They do NOT replace live Inditex documentation.
- The authoritative source for every rule is the api-designer response. Asset examples are only valid as a supplement *after* api-designer has returned results for that topic.
- If `mcp_api-designer_search_tool` is unavailable, stop and tell the user before proceeding.
- OpenAPI must be `3.0.3` (never `3.1.x`).
- Main spec file must be `openapi-rest.yml`; `api-spec-type` must be `rest`.
- Semver format is `MAJOR.MINOR.PATCH` (no `v`) and must match spec + metadata.
- Remove unused/unreferenced components before closing.

---

## Workflow A — Scaffold Only

Creates the API package structure (files and metadata) **without any paths or endpoints**. No certification is run.

### A.1 — Gather Inputs

1. Read mandatory references:
    - [general-principles.md](references/general-principles.md)
    - [structure-and-organization.md](references/structure-and-organization.md)
    - [domain-mapping-table.md](references/domain-mapping-table.md)
    - [readme-documentation.md](references/readme-documentation.md)
2. Resolve `locations[].domain` using the algorithm in Workflow B, Step 1.
3. Ask all required questions in a **single** structured interaction:
    - API domain name — single word that best describes the domain (e.g., `payments`, `catalog`). Normalize to lowercase slug `[a-z0-9-]`.
    - `api.version` (format: `1.0.0`).
    - `api.type`: `kernel`, `application`, or `shell` (default: `application`).
    - `api.visibility`: `PUBLIC` or `TEAM` (default: `PUBLIC`).
    - `contact.name`, `contact.email`.
    - `locations[].domain` only if unresolved; restrict to allowed values only.
4. Wait for explicit user confirmation before writing any files.

### A.2 — Create Scaffold Files

1. Ensure `apis/` folder exists (create if missing).
2. Create `apis/<domain>/` folder.
3. Generate `apis/<domain>/openapi-rest.yml` — **structure only, no paths or endpoints**:
    - OpenAPI version: `3.0.3`.
    - `info`: title, version, description, contact.
    - `servers`: one example entry + TODO placeholder for additional environments.
    - `tags`: empty array with a TODO comment indicating future feature tags.
    - `paths`: empty object with a TODO comment for future endpoints.
    - `components`: only global shared error response schemas + `securitySchemes`. No endpoint-specific schemas.
4. Generate `apis/<domain>/metadata.yml`:
    - Fields: `name` (must NOT include the word "API"), `version`, `definition`, `type`, `visibility`, `description`, `contact.name`, `contact.email`, `tags`.
    - Ensure `name` and `version` match `openapi-rest.yml`.
5. Generate `apis/<domain>/README.md`:
    - Sections: purpose, configuration, main goal, REST specifics (auth, rate limits, pagination), curl example.
6. Create or update `apis/metadata.yml` — add/update entry: `name`, `api-spec-type: rest`, `definition-path: <domain>`.
7. Create or validate `apis/api-portal.yml`:
    - **If exists**: validate `service`, `contact.name`, `contact.email`, `locations` are present, non-empty, and not commented out. Report any missing required values as errors.
    - **If missing**: create with `service: <domain>`, `contact.name`, `contact.email`, `locations[].domain`.
8. Report completion. **Do NOT run certification.**

---

## Workflow B — Create API from Prompt

Full end-to-end API design and delivery from a user-provided description. Runs in strict order: Step B.1 → B.2 → B.3.

### Ordered Execution Rule

- Do not start a step before the previous one is fully complete.
- Do not write files before Step B.1 Q&A is complete and user confirms.
- When editing an existing API, re-check B.1 and B.2; execute whichever updates are needed.
- Endpoint-level edits always require Step B.3 re-certification.

### Step B.1 — Define API Structure

1. Read mandatory references:
    - [general-principles.md](references/general-principles.md)
    - [structure-and-organization.md](references/structure-and-organization.md)
    - [domain-mapping-table.md](references/domain-mapping-table.md)
    - [readme-documentation.md](references/readme-documentation.md)
2. Resolve `locations[].domain` with this algorithm:
    1. Inspect root `application.yml`; read `domain` (trim + lowercase + non-empty).
    2. Map value with [domain-mapping-table.md](references/domain-mapping-table.md):
        - If matches key, use that key.
        - If matches value inside a key list, use parent key.
        - If multiple matches, stop for ambiguity.
    3. If unresolved, ask user in same Q&A interaction (allowed list only).
    4. Strict rules: exact match only, no free text, no fuzzy match, no silent defaults.
3. Ask required questions in a single structured interaction:
    - `api.name` (single-word domain name).
    - `api.version` (label: `Version (format: 1.0.0)`).
    - `api.type` (`kernel`, `shell`, or `application`; default `application`).
    - `api.visibility` (`PUBLIC` or `TEAM`; default `PUBLIC`).
    - `contact.name`, `contact.email`.
    - `locations[].domain` only if unresolved; restrict to allowed values only, no free text.
4. Normalize `api.name` to lowercase slug (`[a-z0-9-]`) and use `apis/<api.name>/rest` as folder.
5. Wait for explicit user confirmation.
6. Ensure `apis/` exists and enforce two README files:
    - **Base README:** `apis/README.md` (global API catalog readme).
    - **API README:** `apis/<api.name>/README.md` (API-specific readme).
7. Create or update API package `apis/<api.name>/` with:
    - `openapi-rest.yml`, `metadata.yml`, `README.md`, `SUMMARY.md`.
8. Create/update `apis/metadata.yml` entry with:
    - `name`, `api-spec-type: rest`, `definition-path: <api.name>`.
9. Create/validate `apis/api-portal.yml` with required non-empty keys:
    - `service`, `contact.name`, `contact.email`, `locations`.
10. Do not continue to Step B.2 until Step B.1 artifacts are complete.

### Step B.2 — Write REST OpenAPI Spec

1. Load only relevant references from the table in the Reference Files section.
2. Build spec from scratch using user inputs + this skill.
3. Write/update `openapi-rest.yml` in `3.0.3`.
4. Validate info/tags/version/operation metadata.
5. Validate paths, verbs, params, schemas, examples, and security.
6. If list responses are paginated, enforce `data` + `pagination` using `pagination-structure.md`.
7. If polymorphism exists, enforce discriminator rules using `inheritance-polymorphism.md`.
8. Validate 4xx/5xx shared errors with `application/problem+json`.
9. Remove unreferenced components.

### Step B.3 — Certify API (A+)

Mandatory trigger: run for all new APIs and after every applied edit on existing APIs.

1. Ensure API `name` equals entry in `apis/metadata.yml`.
2. Read `metadata.project_key` from root `application.yml`.
3. Use `mcp_api-certifica_certify_api` to certify the API with:
    - `repo_path`: absolute path to the repository root.
    - `api_names`: list of API names matching entries in `apis/metadata.yml`.
    - `project_key`: value from `apis/api-portal.yml` (`service` field) or `application.yml` (`metadata.project_key`).
    - `user_agent` *(optional)*: name of the AI model running the call.
    - If the tool is not available or the call fails, stop immediately and tell the user: "Certification cannot run because the `api-certifica` MCP server is not installed. Add it to `.vscode/mcp.json` using server identifier `api-certifica`." End Step B.3 here.
4. Poll status by calling `mcp_api-certifica_get_certification_status` (NOT `get_certification_status`) with the `execution_id` returned by `mcp_api-certifica_certify_api`, repeating until status is `FINISHED` (other states: `ACCEPTED`, `RUNNING`, `FAILED`).
5. Output a concise certification summary including final status, score, and rating.
6. **STOP. MANDATORY CONFIRMATION REQUIRED.** Ask the user whether to start an improvement loop to reach `A+`. Do NOT make any changes, do NOT fix anything, do NOT run any loop until the user explicitly confirms.
7. Only if user explicitly confirms, run iterative loop: review gaps → fix → re-certify until `A+` or user stops.
8. If user does not confirm, end the workflow completely. No fixes, no re-certification.

---

## Workflow C — Create API from Jira or GitHub Issue

Fetches the API description from an issue tracker, then runs Workflow B end-to-end.

### Step C.1 — Fetch Issue Description

1. Ask the user in a single structured interaction:
    - **Source**: `Jira` or `GitHub`.
    - **Issue reference**:
        - Jira: issue key (e.g., `PROJECT-123`).
        - GitHub: repository (`owner/repo`) and issue number.
2. Fetch the issue:
    - **Jira**: call `mcp_atlassian_jira_get_issue` with the issue key. Extract: summary, description, acceptance criteria, labels.
    - **GitHub**: call `mcp_github_issue_read` with owner, repo, issue number. Extract: title, body, labels.
    - If the MCP tool is unavailable or the call fails, stop and tell the user which MCP server is missing and how to install it.
3. Synthesise a clear API description from the extracted content:
    - Identify resource names, operations, data models, and constraints mentioned in the issue.
    - Present the synthesised description to the user and ask for **explicit confirmation or amendments** before proceeding.

### Step C.2 — Run Workflow B

Proceed with Workflow B (Steps B.1 → B.2 → B.3) using the confirmed issue description as the user-provided API prompt. Any information already extracted from the issue (domain name, contact, etc.) can be pre-filled and presented for confirmation rather than asked from scratch.

---

## Workflow D — Review Existing API

Audits an existing `openapi-rest.yml` against Inditex standards, produces a structured review document, and certifies to A+. Runs in strict order: D.1 → D.2 → D.3 → D.4 → D.5.

### Step D.1 — Certify API (Initial Score)

**Mandatory. Always run. Do not skip.**

1. Confirm API `name` exactly matches `apis/metadata.yml`.
2. Read `project_key` from root `application.yml` (`metadata.project_key`).
3. Run `mcp_api-certifica_certify_api` with `repo_path`, `api_names`, `project_key`, and `user_agent`.
4. Poll `mcp_api-certifica_get_certification_status` until status is `FINISHED`. Collect **all** reported gaps, scores, and section breakdowns.
5. If the tool is unavailable: tell the user "Certification cannot run because the `api-certifica` MCP server is not installed. Add it to `.vscode/mcp.json` using server identifier `api-certifica`." Continue to D.2 without certification results.
6. If the tool fails: report the error and continue to D.2 without certification results.

### Step D.2 — Design Review

**For every topic area present in the API, load the matching `references/` file and execute the `mcp_api-designer_search_tool` call defined inside it. Each reference file contains the mandatory query to use. Never skip the api-designer call defined in a reference file.**

**The design review is independent and exhaustive. Do NOT limit it to issues already reported by the certification tool. The certification service may not detect all problems — treat it as one input, not the complete picture.**

1. Identify which topics the API covers (paths, verbs, parameters, schemas, security, pagination, errors, versioning, tags, etc.).
2. For each identified topic, in order:
    a. Load the corresponding `references/` file (see Reference Files section).
    b. Execute the `mcp_api-designer_search_tool` call with the exact query specified in that reference file.
    c. Review **all** selected operation IDs against the authoritative rules returned by api-designer, regardless of whether the certification tool flagged any issues in that area.
3. Cover all relevant areas without exception:
    - Path design and verb usage.
    - Parameter naming and types.
    - Schema properties, data types, and format rules.
    - Examples (presence and correctness).
    - Security constraints.
    - HTTP status codes and shared error models.
    - Versioning alignment.
    - Tag conventions.
    - Pagination (if applicable).
    - Discriminator/polymorphism (if applicable).
4. For each issue found, classify it with a priority:
    - **High**: security violations, missing required fields, breaking Inditex mandatory rules (e.g. missing `securitySchemes`, wrong OpenAPI version, missing shared error models).
    - **Medium**: design quality issues, naming convention violations, missing or incorrect examples, wrong HTTP status codes.
    - **Low**: style improvements, optional documentation gaps, minor recommendations.
5. Compile a complete issue list combining certification gaps (Step D.1) and design review findings. Deduplicate overlapping items. Issues found only by the design review (not by the certification tool) are equally valid and must be included.

### Step D.3 — Present Findings and Confirm

**STOP. Present ALL findings before doing anything else. Do NOT write files or apply fixes yet.**

1. Output a structured findings report to the user:

    ```
    ## Review Findings — <API name>

    ### Certification Score: <score> (<rating>)

    ### High Priority Issues (<count>)
    - [H1] <issue description> — <operation or field>
    ...

    ### Medium Priority Issues (<count>)
    - [M1] <issue description> — <operation or field>
    ...

    ### Low Priority Issues (<count>)
    - [L1] <issue description> — <operation or field>
    ...
    ```

2. Ask the user **two explicit confirmation questions** (single interaction):
    - **Generate review document?** (yes/no) — whether to produce the `.md` and `.html` report files.
    - **Apply fixes and re-certify to A+?** (yes/no) — whether to start an improvement loop.
3. **Do NOT modify any file until the user answers both questions.**

### Step D.4 — Produce Review Document

Execute only if user confirmed "yes" to generating the review document in Step D.3.

1. Load the review template from `api-rest-review/assets/REST_API_Review_Template.md`.
2. Fulfil the template for each reviewed endpoint using certification results and design review findings. Follow markdown format (markdownlint-compliant). Leave the API Portal scoring section blank for the reviewer to fill manually.
3. Create the full output directory path (including any intermediate subdirectories) if it does not already exist.
4. Write the fulfilled document as `<review-file-name>-review.md` in the output folder.
5. Generate an HTML version of the same document (same name, `.html` extension) in the same folder.

### Step D.5 — Fix and Certify to A+

Execute only if user confirmed "yes" to applying fixes in Step D.3.

1. Start with **High** priority issues, then **Medium**, then **Low**.
2. For each fix applied, announce what is being changed and why before writing the file.
3. After all fixes in a batch are applied, re-run `mcp_api-certifica_certify_api` and poll until `FINISHED`.
4. Output the new certification summary (score, rating, remaining gaps).
5. If `A+` is reached, report success and end.
6. If not yet `A+`, present remaining gaps and ask user whether to continue another iteration. **Do NOT continue without explicit confirmation.**
7. Repeat until `A+` or user stops.

---

## Reference Files

Load only files relevant to the current task.

Each reference file contains a **mandatory** `mcp_api-designer_search_tool` call with a pre-defined query. Always execute that call — api-designer is the authoritative source for all rules from the Inditex API white paper.

Reference files that cover topics with concrete YAML patterns link to an `assets/` file. Load the asset when generating or validating YAML for that topic.

- [general-principles.md](references/general-principles.md): base REST design.
- [structure-and-organization.md](references/structure-and-organization.md): structure and metadata.
- [readme-documentation.md](references/readme-documentation.md): README/SUMMARY rules.
- [domain-mapping-table.md](references/domain-mapping-table.md): domain mapping + allowed values.
- [commons-metadata.md](references/commons-metadata.md): operation metadata and contact.
- [example-enforcement.md](references/example-enforcement.md): examples.
- [http-verb-mapping.md](references/http-verb-mapping.md): verb/path mapping.
- [path-parameter-naming.md](references/path-parameter-naming.md): parameter naming.
- [schema-property-naming.md](references/schema-property-naming.md): schema conventions.
- [security-rules.md](references/security-rules.md): security constraints.
- [http-status-codes.md](references/http-status-codes.md): response status usage.
- [shared-error-definitions.md](references/shared-error-definitions.md): JFrog error refs.
- [semantic-versioning.md](references/semantic-versioning.md): semver alignment.
- [tags-usage.md](references/tags-usage.md): tag conventions.
- [pagination-structure.md](references/pagination-structure.md): only for paginated collections.
- [inheritance-polymorphism.md](references/inheritance-polymorphism.md): only for polymorphism.
