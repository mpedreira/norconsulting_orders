---
name: version-catalog-upgrade
description: >
  Updates the version of any technology (Python, Node.js, Java, Go, .NET, etc.)
  to the latest version available in the corporate catalog cac-techversioncatalog.
  Automatically detects the repository's technology, queries the catalog via gh CLI,
  and updates all relevant files: .tool-versions, image.yml, platform.yml and
  project metadata (pyproject.toml, package.json, etc.).
  Use it with "update version", "upgrade technology", "latest version of python/node/java",
  "version-catalog-upgrade", or when you want to keep the repository aligned with the corporate catalog.
---

# version-catalog-upgrade — Version Upgrades from the Corporate Catalog

This skill automates the upgrade of any technology version from the Inditex
`cac-techversioncatalog` catalog in any repository. It can receive the target
technology explicitly or auto-detect it from the repository.

## Workflow

### Step 1 — Receive or auto-detect the target technology

If the user specifies the target technology (e.g. "upgrade to python 3.12" or "upgrade to node 22"):
- Determine the catalog `class` to use (e.g. `python-3.12`, `node-22`).

If the user does not specify a target version, auto-detect from the repository:

```bash
# Read .tool-versions to detect the current technology
cat code/.tool-versions
# Example output:
#   ivm-python 3.11.5
#   ivm-uv 0.10.6
```

Map the `ivm-*` name to the catalog class family:

| Entry in `.tool-versions` | Catalog class | Example |
|---------------------------|---------------|---------|
| `ivm-python X.Y.Z`        | `python-X.Y`  | `python-3.11` → `python-3.12` |
| `ivm-node X.Y.Z`          | `node-X`      | `node-20.x` → `node-22` |
| `ivm-java X.Y.Z`          | `java-X`      | `java-17.x` → `java-21` |
| `ivm-golang X.Y.Z`        | `golang-X`    | `golang-1.x` → `golang-1` |

### Step 2 — Query the corporate catalog

Download the full catalog using the `gh` CLI:

```bash
gh api repos/inditex/cac-techversioncatalog/contents/flattened_catalog.yml?ref=flatten \
  --jq '.download_url' | xargs curl -s > /tmp/catalog.yml
```

### Step 3 — Determine the deployment type (service vs job)

Inspect `platform.yml` to know which OpenShift template the repository uses:

```bash
grep "openshift_template" paas/config_paas/platform.yml
```

| Pattern in `openshift_template` | tid type to use   |
|---------------------------------|-------------------|
| `senttapp-*`                    | `paas-service-*`  |
| `sentijobs-*`                   | `paas-job-*`      |

This determines which catalog entry to use. For example, for Python 3.12:
- `senttapp-python` → use `tid: paas-service-python-3.12`
- `sentijobs-python` → use `tid: paas-job-python-3.12`

### Step 4 — Extract the latest version and its alignments

From the downloaded catalog, locate the entry with the corresponding `tid` and extract:
- `ref_vid`: the latest version (upgrade target)
- All `alignments` from the first `vid` (which matches `ref_vid`)

#### Catalog structure

```yaml
- tid: paas-service-python-3.12
  class: python-3.12
  os: rhel-9
  ref_vid: "3.12.12"
  versions:
    - vid: "3.12.12"           # ← first version = ref_vid = the most recent
      alignments:
        - aid: ivm
          feature: code
          name: ivm-python
          version: 3.12.12
        - aid: paas-dockerfile-from
          feature: paas
          name: itxbase/python312-base
          version: 3.12.12-1
        - aid: paas-dockerfile-template
          feature: paas
          name: com.inditex.otec.dockerfile:dockerfile-python
          version: 3.3.0
        - aid: paas-openshift-template
          feature: paas
          name: com.inditex.sentinel:senttapp-python
          version: 2.40.0
```

#### Alignment-to-repository-file mapping

| `aid`                     | `feature` | Repo file                       | Field to update                         |
|---------------------------|-----------|---------------------------------|-----------------------------------------|
| `ivm`                     | `code`    | `code/.tool-versions`           | line `{name} {version}`                |
| `paas-dockerfile-from`    | `paas`    | `code/image.yml`                | `dockerfile_from: {name}:{version}`    |
| `paas-dockerfile-template`| `paas`    | `code/image.yml`                | `dockerfile_template: {name}:{version}`|
| `paas-openshift-template` | `paas`    | `paas/config_paas/platform.yml` | `openshift_template: {name}:{version}` |

### Step 5 — Update repository files

Apply the changes in each file according to the mapping from the previous step.

#### `code/.tool-versions`

Update the `ivm-{tech}` line with the new version:

```
# Before:
ivm-python 3.11.5

# After:
ivm-python 3.12.12
```

> **Note:** After updating `.tool-versions`, instruct the user to run `asdf install`
> in the repository root to install the new version locally using the version manager:
>
> ```bash
> asdf install
> ```

#### `code/image.yml`

Update `dockerfile_from` and `dockerfile_template`:

```yaml
# Before:
app:
  dockerfile_template: com.inditex.otec.dockerfile:dockerfile-python:3.2.0
  dockerfile_from: itxbase/python311-base:3.11.9-rhel9

# After:
app:
  dockerfile_template: com.inditex.otec.dockerfile:dockerfile-python:3.3.0
  dockerfile_from: itxbase/python312-base:3.12.12-1
```

#### `paas/config_paas/platform.yml`

Update `openshift_template`:

```yaml
# Before:
  openshift_template: com.inditex.sentinel:senttapp-python:2.27.0

# After:
  openshift_template: com.inditex.sentinel:senttapp-python:2.40.0
```

### Step 6 — Update project metadata (if applicable)

Depending on the technology, also update the project metadata files:

#### Python — `pyproject.toml`

```toml
# Before:
requires-python = "~=3.11.0"
classifiers = [
    "Programming Language :: Python :: 3.11",
    ...
]

# After:
requires-python = "~=3.12.0"
classifiers = [
    "Programming Language :: Python :: 3.12",
    ...
]
```

#### Node.js — `package.json`

```json
// Before:
{ "engines": { "node": ">=20.0.0 <21" } }

// After:
{ "engines": { "node": ">=22.0.0 <23" } }
```

#### Java — `pom.xml` or `build.gradle`

Update the Java version in `maven.compiler.source/target` or `java.toolchain.languageVersion`.

### Step 7 — Verify consistency

After applying the changes, verify that no references to the old version remain:

```bash
# Search for residual references to the old version (e.g. 3.11)
grep -r "3\.11\|python311" code/ paas/ --include="*.yml" --include="*.toml" \
  --exclude-dir=".venv" --exclude-dir="node_modules"
```

If residual references appear in project files (not in `.venv` dependencies), update them as well.

---

## Technologies supported in the catalog

Available classes observed in the catalog (query the catalog for the complete and up-to-date list):

| Family  | Available classes                                                               |
|---------|---------------------------------------------------------------------------------|
| Python  | `python-3.11`, `python-3.12`                                                   |
| Node.js | `node-12`, `node-14`, `node-16`, `node-18`, `node-20`, `node-22`, `node-24`   |
| Java    | `java-8`, `java-17`, `java-21`, `java-25`                                      |
| Go      | `golang-1`                                                                      |
| .NET    | `netcore-8`                                                                     |
| uv      | `uv-0`                                                                          |
| Others  | `gradle-8`, `poetry-1`, `cargo-workspaces-0`, `androidsdk`, etc.              |

---

## Usage example

**User:** "Upgrade Python to the latest 3.12 version"

**Skill actions:**
1. Detects `ivm-python 3.11.5` in `.tool-versions` → current class `python-3.11`
2. Request indicates `python-3.12` as target
3. Queries the catalog → `paas-service-python-3.12`, `ref_vid: 3.12.12`
4. Extracts alignments from `vid: 3.12.12`
5. Updates `.tool-versions`, `image.yml`, `platform.yml` and `pyproject.toml`
6. Reminds the user to run `asdf install` to install the new version locally
7. Verifies no residual references remain

---

## Important notes

- Always use the `ref_vid` from the catalog as the reference version — it is the version validated and recommended by the platform.
- The `vid` field of the first element in `versions[]` always matches `ref_vid`.
- If there are multiple entries with the same `class` (e.g. `paas-service-python-3.12` and `paas-job-python-3.12`), determine which one to use by inspecting the current `openshift_template` in `platform.yml`.
- Do not update business dependencies (e.g. libraries in `pyproject.toml`) — only the runtime/interpreter version.
- If the repository has multiple environments (e.g. `paas/config_paas/<env>/platform.yml`), update all of them that contain the `openshift_template`.
