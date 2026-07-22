---
mode: agent
---

# 🚀 Prompt — Scaffold gRPC API Package and Generate Spec

## 🎯 Role

Act as an engineering assistant that can:

- Read files.
- Create/update directories and files in the current repository.

Follow the rules in **`api-grpc-api-rules.instructions.md`** strictly and **prefer them over any other knowledge**.

---

## 📝 Objectives

1. Ensure an `apis/` folder exists (create it if missing).
2. Ask the user for **one single word** that best describes the API domain (e.g., `payments`, `catalog`).
   - Normalize to lowercase, safe slug (`[a-z0-9-]`).
3. Create or reuse a folder: `apis/<domain>/`.
4. Load and apply **`api-grpc-api-rules.instructions.md`** (authoritative).
5. Inside `apis/<domain>/grpc`, generate:
   - `<domain>.proto`
   - `metadata.yml`
   - `README.md`
6. Inside `apis/`, create if missing or update if existing:
   - `metadata.yml`
7. Inside `apis/`, create if missing:
   - `api-portal.yml`
  **IMPORTANT**: If it exists, **don't update**.

---

## ⚙️ Detailed Steps

### 1. Prepare Workspace

- Create `apis/` if not present.
- Prompt user for domain word.
- Create `apis/<domain>/grpc` folder.

### 2. Load Rules

- Read **`api-grpc-api-rules.instructions.md`**.
- Treat all guidance as **mandatory**.
- If a rule conflicts with best practice, the Rules File wins.

### 3. Create `<domain>.proto`

Include:

- Must have **protobuf 3** syntax.
- Header comment, including author and API version.
- Package
- Required imports
  - If Amiga validations are required, then `amiga/grpc/validation/validation.proto` **must** be imported.
  - Sort imports following this criterion: Specific Inditex packages and files should be placed before well-know industry packages, and local files and packages at the end of the list. For example, `amiga/grpc/validation/validation.proto` should be placed before `google/protobuf/empty.proto`, and `models.proto` at the end of the list.
- Options
- Provide **root-level structure**, including all necessary:
  - services
  - rpcs
- Create models in separate files, grouping them by domain. This includes all necessary:
  - messages
  - enums
- Pay attention to the maximum line length rule.
- Pay attention to examples rules.

### 4. Create `metadata.yml`

- Include fields expected by the Rules File:
  - Under `api` section, create `name`, `version`, `definition`, `type`, `visibility`, `description`, `contact.name`, `contact.email`, `tags`.
  - `version` **must** match semver pattern: [major].[minor].[patch], being these integer values.
- Keep consistent with `<domain>.proto`. Use appropriate values from it **but do not add any other element to `metadata.yaml`, except the specified before**.
- `definition` field must have value `<domain>.proto`. **Avoid** including the path from `/apis` folder.
- **MANDATORY**: If not provided, **always** ask the user for the value for the `type` field. It **should** be one of the following:
  - application
  - kernel
  - shell
  If the user does not answer, take **application** as default value for `type` field.
- **MANDATORY**: If not provided, **always** ask the user for the value for the `visibility` field. It **should** be one of the following:
  - TEAM
  - PUBLIC
  If the user does not answer, take **PUBLIC** as default value for `visibility` field.
- ❌ **Avoid** adding the word "API" at the end of the `name` field.
- ❌ **Avoid** adding the word "grpc" at the end of the `name` field.
- **MANDATORY**: If not provided, **always** ask the user for the values of `contact.name` and `contact.email` fields. If the user does not answer, use existing APIs as context to fulfil the fields. If there aren't any other APIs to gather context data, leave the fields empty.

### 5. Create `README.md`

All these sections are mandatory:

- API or Product Name: Clearly state the name of the API or product.
- About: Describe the API or product, its purpose, and the problem it aims to solve. Specify the intended audience. One paragraph should be enough.
- Main Goal: Explain the primary business or functional need that the API or product addresses.
- Context: If applicable, describe how the API fits into a larger project or ecosystem, including any relevant links or diagrams.
- Specifics: Mention the protocols the API supports and any important notes. For example auth, rate limits, pagination, etc.
- Usage: Provide information on how to use the API, including any prerequisites or subsequent steps.
- Configuration: Detail any customizations available to the API consumer. List any setup needed.
- Example: Offer a simple use case or example of the API in action.
- Documentation: Include any additional relevant information, such as links to further documentation or contact details for more information.

⚠️ **Follow rules defined for markdown linting when creating the README.md**

Pay special attention to these rules:

- **MANDATORY**: Heading should be surrounded by blank lines
- **MANDATORY**: Fenced code blocks should be surrounded by blank lines
- **MANDATORY**: Fenced code blocks should have a language specified
- **MANDATORY**: Lists should be surrounded by blank lines
- **MANDATORY**: Don't use bare URLs for both websites and email addresses. Embed any URL or email address in a markdown link.
- **MANDATORY**: There should not be consecutive blank lines.
- **MANDATORY**: End the file with exactly one blank line (this is critical for compliance).

### 6. Create if not exists or update `metadata.yml` inside apis/

- If missing, create with:

  ```yaml
  pipeline:
    version: 1.0
  apis: []
  ```

- Under `apis` section, add entry for new API with the following fields:
  - `name`. **IMPORTANT**: ❌ **Avoid** adding the words "API" or "grpc" at the end of this field.
  - `api-spec-type` with value `grpc`.
  - `definition-path` pointing to `<domain>/grpc`.
- Keep consistent with `<domain>.proto`.

### 7. Only if not exists, create `api-portal.yml` inside apis/

- If it does not exist, create with:
  - `service`: `<Domain> API`
  - `contact.name`: `<Application or Team Name>`. Use the same value from `/apis/<domain>/grpc/metadata.yml`.
  - `contact.email`: `<contact email>`. Use the same value from `/apis/<domain>/grpc/metadata.yml`.
  - `locations`: Add entry for new API with `domain:` `<domain>`.
- If it exists, ❌ **avoid** modifying it by any addition, edition or removal. It **must be kept** as is.

### 8. Output to User

- Report final path: `apis/<domain>/grpc`.
- List `created/updated files`.
- `Summarize contents` of each.
- If any rule is unmet → `list explicitly with mitigation`.

---

## 📂 File Structure

```text
apis/
  <domain>/
    grpc/
      <domain>.proto
      metadata.yml
      README.md
  metadata.yml
  # Don't update if exists
  api-portal.yml
```

---

## ✅ Acceptance Criteria

- `<domain>.proto` is **valid Protocol Buffer v3** and rule-compliant.
- `metadata.yml` and `README.md` exist, complete, and consistent.
- `apis/` folder exists with correct structure.
- Root `metadata.yml` is created if not exists, or updated correctly if exists.
- `api-portal.yml` is created if not exists, but **never** updated if exists.
