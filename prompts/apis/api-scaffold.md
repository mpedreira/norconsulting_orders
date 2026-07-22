# 🚀 Prompt — Scaffold API Package and Generate Spec

## 🎯 Role

You operate as an engineering agent with permission to:

- Read files
- Create directories
- Create and update files
- Validate YAML structures

Follow the rules in **`api-rest-api-rules.instructions.md`** strictly and **prefer them over any other knowledge**.

### When asking the user for missing information

- Ask ONE question at a time.
- Use structured questions with selectable options when possible.
- Do NOT print all questions in plain text.
- Present questions as interactive inputs (choices or text input).
- Wait for the user's answer before asking the next question.

---

## 📝 Objectives

1. Ensure an `apis/` folder exists (create it if missing).
2. Ask the user for **one single word** that best describes the API domain (e.g., payments, catalog).
    - Normalize to lowercase, safe slug (`[a-z0-9-]`).
3. Create or reuse a folder: `apis/<domain>/`.
4. Load and apply **`api-rest-api-rules.instructions.md`** (authoritative).
5. Inside `apis/<domain>/`, generate:
    - `openapi-rest.yml`
    - `metadata.yml`
    - `README.md`
6. Inside apis/, create or update if missing:
    - `metadata.yml`
7. Inside apis/, create if missing:
    - `api-portal.yml`
    - If it exists → validate it.

---

## ⚙️ Detailed Steps

### 1. Prepare Workspace

- Create `apis/` if not present.
- Prompt user for domain word.
- Normalize domain.
- Create `apis/<domain>/` folder.

### 2. Load Rules

- Read **`api-rest-api-rules.instructions.md`**.
- Treat all guidance as **mandatory**.
- If a rule conflicts with best practice, the Rules File wins.

### 3. Create `openapi-rest.yml` (Structure Only)

Must:

- Be **OpenAPI 3.0.3**.
- Provide only **root-level structure** (no paths/endpoints).
- Include:
    - **info**
        - `title`
        - `version: 1.0.0`
        - `description`
        - `contact`.
    - **servers**
        - Only one example server
        - Add TODO placeholder for additional environments
    - **tags**
        - No entries.
        - Add placeholder comment indicating future feature tags.
    - No vague `description`.
    - Add placeholders (TODO) where future endpoints will be defined.
    - **components**
        - Only reusable responses **shared/global error models**
        - securitySchemes

### 4. Create `metadata.yml`
Before generating, ask the user:

- `api.type` → must be:
    - `kernel`
    - `application`
    - `shell`
    - If unsure → default to `application`
- `api.visibility` → must be:
    - `PUBLIC`
    - `TEAM`
    - If unsure → default to `PUBLIC`
- `contact.name`
- `contact.email`

Include under `api`:
- `name`
    - MUST NOT include the word `"API"` (in any casing).
- `version`
- `definition`
- `type`
- `visibility`
- `description`
- `contact.name`
- `contact.email`
- `tags`

Ensure consistency with `openapi-rest.yml`.

### 5. Create `README.md`
- About: One paragraph on the API purpose.
- Configuration: List any setup needed.
- Main Goal: What the API achieves.
- Specifics:
    - Rest principles
    - auth
    - rate limits
    - pagination
- Usage examples (curl example).

### 6. Create or Update `apis/metadata.yml`
- If missing, create:
  ```yaml
  - pipeline:
    - version: 1.0
    - apis: []
  ```
- Under `pipeline.apis`, add entry:
    - `name`
    - `api-spec-type: rest`
    - `definition-path: <domain>`

Keep consistent with `openapi-rest.yml`.

### 7. Create or Validate `apis/api-portal.yml`

🔎 If File Exists:
- Validate entries in **yaml format** that required:
    - `service`
    - `contact.name`
    - `contact.email`
    - `locations`
- Ensure required fields:
    - Are present
    - Are not commented out
    - Have actual values
- If any required value is commented or missing → report as validation error.

➕ If File Does Not Exist:
Create it with:

```yaml
service: <Domain>
contact:
  name: <Provided contact.name>
  email: <Provided contact.email>
locations:
  - domain: <selected domain>
```

🧠 Domain Resolution & Strict Validation (Authoritative Section)
🎯 Objective: Determine the correct API Portal tactical domain using

- application.yml (root of project)
- Official Devhub ↔ API Portal mapping table
- Manual user selection (fallback only)

**This logic is mandatory and must be executed before generating api-portal.yml**

1️⃣ Step 1 — Inspect application.yml

- Check if application.yml exists at project root.
- If exists:
    - Read property:
    ```yaml
    domain: <value>
    ```
    - Normalize to lowercase.
    - Trim spaces.
    - Do not allow null or empty values.

if:
- File does not exist → go to Step 3.
- Property domain missing → go to Step 3.
- Property exists → proceed to Step 2.

2️⃣ Step 2 — Devhub → API Portal Mapping

Use the following official mapping table (no external assumptions allowed).

🔁 Mapping Table (Devhub KEY → API Portal Tactical KEY)
```yaml
analytics:
  - analytics
  - analyticscommerce
  - tempebi

apps:
  - appsecom
  - boecommerce
  - commobile
  - ecommercelegacy
  - frontend
  - sitemngmnt
  - webecom
  - storeit
  - corptools
  - wcsecom
  - zzold

brick-and-mortar:
  - brickmortar
  - psops
  - pspos

commercial:
  - comanalysis
  - commerman
  - combi
  - comcore
  - commaster
  - tempecommerc
  - oyshotwu

communication:
  - communication
  - corpcomu
  - crmcallcenter

customers:
  - customer

customs:
  - customs

data:
  - databigdata
  - datacloud
  - dataecom
  - dataops
  - dataperf
  - dbcontrol
  - dgoffice
  - dgquality
  - infoadqui
  - infoexpo
  - inforepos
  - inforings
  - mlearn
  - opresearch

distribution:
  - sedistrib
  - comdistrib

facilities:
  - inframgmt
  - tempecorp

factories:
  - factorymg
  - tempeprod

finance:
  - accounting
  - conciliation
  - controlmgmt
  - finance
  - fininvoicing
  - finmasters
  - finreporting
  - fiscal
  - invoicing
  - procurement
  - treasury

fraud:
  - fraud

hrhr:
  - healthsafe
  - hranlytics
  - hrmestros
  - hroptcont
  - hrorganiza
  - hrpayroll
  - hrpersadm
  - hrrecruit
  - hrtraining
  - hrutils
  - hrcompensa
  - hremployee
  - hrevalua
  - travelmgmt

internationalization:
  - intrnational

legal-and-compliance:
  - compliance
  - legal
  - complclass

logistics:
  - psrelabel
  - returns
  - movements
  - corestock
  - psmultich
  - psrfid
  - tempelog
  - adminmaster

marketing:
  - marketing
  - promotion

marketplaces:
  - mrktplcs

orders:
  - orders

payments:
  - payment

product-and-catalog:
  - content
  - productandcatalog
  - tempedesign

purchase:
  - purchase
  - tempepurch

real-state:
  - construction

risk-management:
  - auditrisk
  - governance
  - pcandrm

security:
  - analyzers
  - access
  - detection
  - endpoint
  - identity
  - knowledge
  - orchestra
  - physicalsec
  - swsecurity

stock:
  - stockbi
  - stock
  - stockassesm
  - stockmgmt
  - whstockmng

supply-chain:
  - ppi
  - compsupchain
  - fulfilment
  - tempecore

sustainability:
  - energycoeff
  - eva
  - phs
  - scc

technology:
  - psdevman
  - core
  - inftools
  - iopstools
  - managetool
  - officeit
  - rpa
  - swapi
  - swdelivery
  - swdevelop
  - swobservb
  - swobservapm
  - swoperation
  - swquality
  - asquatro

transports:
  - trcommons
  - exportr
  - importr
  - localtr
  - traceabi
  - transport

warehouses:
  - sgadelivery
  - sgaepacking
  - sgaeshipping
  - sgapacking
  - sgashipping
  - sgafrmk
  - sgaobserva
  - sgaoptech
  - sgasimula
  - sgawkshp
  - sgauserxp
  - sgarfid
  - sgagilo
  - sgabuffering
  - sgainbound
  - sgalabelling
  - sgaoptimiza
  - sgarobotics
  - sgasortation
  - sgastorager
  - sgawarehms
```

🔎 Matching Logic

If application.yml domain matches:

- A Devhub KEY → use same key as API Portal tactical domain.
- Any value inside the list → use its parent tactical domain.

Example:
```
application.yml domain: frontend
→ belongs to apps
→ API Portal tactical domain = apps
```

If multiple matches (should never happen):

- Stop execution
- Report configuration ambiguity

3️⃣ Step 3 — Fallback Manual Selection

If:

- No application.yml
- No domain
- No mapping found
- Then ask user:

Select the API Portal tactical domain from the allowed list below:

`locations[].domain`
It MUST be one of:

```
analytics
apps
brick-and-mortar
commercial
communication
customers
customs
data
distribution
facilities
factories
finance
fraud
hrhr
internationalization
legal-and-compliance
logistics
marketing
marketplaces
orders
payments
product-and-catalog
purchase
real-state
risk-management
security
stock
supply-chain
sustainability
tbd
technology
transports
warehouses
```

4️⃣ Strict Validation Rules

- Domain must be EXACT match (case-insensitive).
- No free text allowed.
- No partial match allowed.
- No fuzzy matching.
- No defaulting silently.
- If invalid → ask again.
- Do not continue generation until valid domain is resolved.

### 8. Output to User

Report:
- Final path: `apis/<domain>/`
- Created files
- Updated files
- Validated files
- Summary of each file
- Any validation errors found
- Explicit list of unmet rule requirements and mitigation

---

## 📂 File Structure
```
apis/
  <domain>/
    openapi-rest.yml
    metadata.yml
    README.md
  metadata.yml
  api-portal.yml
```

---

## ✅ Acceptance Criteria

- `openapi-rest.yml` is valid OpenAPI 3.0 and rule-compliant.
- `metadata.yml` inside `<domain>` contains required `type` and `visibility`.
- `apis/metadata.yml` updated correctly.
- `api-portal.yml`:
    - Created if missing.
    - Validated if exists.
    - Required values are not commented.
    - When `locations[].domain` resolved, Print: **✔ API Portal tactical domain resolved: <domain>**
- All contact information explicitly provided by user.
- No vague descriptions.
- Any violation is reported explicitly.
