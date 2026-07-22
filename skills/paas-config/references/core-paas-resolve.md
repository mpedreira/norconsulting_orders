# PaaS Resolve

Use this reference when the goal is to inspect the effective merged value of `configmap`, `platform`, or `secret` from local PaaS YAML.

This mode is intentionally local and bounded:

- it reads `paas/deployments.yml` and `paas/config_paas/*.yml` directly;
- it applies filename precedence rules locally;
- it can resolve one permutation or many permutations;
- it can group identical results and show only variants;
- it does not execute `paas-cli prepare`;
- it does not resolve CyberArk secrets;
- it does not apply Sentinel validations or generate prepare-time fields.

## Assets

- `scripts/resolve-paas`
- `scripts/resolve-paas-local.py`

## Runtime

- `python3`
- `PyYAML` available as `import yaml`

## When to use

Trigger this mode when the user asks for any of the following:

- the effective `configmap`, `platform`, or `secret` for one permutation;
- the merged value for one supraenvironment, environment, platform, tenant, or slot;
- all matching permutations from `deployments.yml` with grouped identical results;
- only the keys that differ between permutations;
- which files were actually applied to resolve one result;
- a filtered subtree such as `studio.database` or `app.replicas`.

Typical keywords:

- `effective configmap`
- `effective platform`
- `effective secret`
- `merged yaml`
- `permutations`
- `slot diff`
- `tenant diff`
- `path base`
- `pre all`

## Entrypoint

Run the wrapper in this skill directory:

```bash
"$(dirname "$SKILL_PATH")/scripts/resolve-paas" --help
```

The script accepts either:

- a repository root containing `paas/`; or
- the `paas/` directory itself.

## Core workflow

### 1. Choose the source kind

Pick exactly one of:

- `configmap`
- `platform`
- `secret`

Use `--kind configmap|platform|secret`.

### 2. Choose the scope

Use one of these patterns:

- one target: pass coordinates directly;
- many targets: pass `--all-matching` plus the filters you know.

Available coordinate filters:

- `--supraenv`
- `--env`
- `--platform`
- `--tenant`
- `--slot`

### 3. Shrink the output

If the user only cares about one subtree, always use `--path-base`.

Examples:

- `--path-base studio.database`
- `--path-base app`
- `--path-base studio.userKeyManagement`

### 4. Prefer matrix mode for comparisons

When the user asks what changes across slots, tenants, or environments, prefer:

```bash
--all-matching --supraenv pre
```

and add `--path-base` whenever possible.

If the user explicitly wants to inspect the baseline group too, add:

```bash
--include-baseline
```

### 5. Choose verbosity deliberately

Use these defaults:

- `compact`: default and preferred for AI summaries;
- `normal`: when full grouped provenance matters;
- `debug`: only when debugging precedence behavior.

## Recommended commands

Single permutation:

```bash
"$(dirname "$SKILL_PATH")/scripts/resolve-paas" \
  --repo-root <repo-root-or-paas-dir> \
  --kind configmap \
  --supraenv pre \
  --env pre \
  --platform iop \
  --tenant global \
  --slot default
```

Matrix mode focused on one subtree:

```bash
"$(dirname "$SKILL_PATH")/scripts/resolve-paas" \
  --repo-root <repo-root-or-paas-dir> \
  --kind configmap \
  --all-matching \
  --supraenv pre \
  --path-base studio.database \
  --verbosity compact
```

## Output expectations

Single mode returns:

- selected coordinates;
- a compact label;
- resolved files in order;
- whether the requested path exists;
- the effective resolved value.

Matrix mode returns:

- matching filters;
- total permutations and total groups;
- a baseline summary;
- only variants by default;
- grouped provenance when verbosity requires it.

## Interpretation rules

- Treat the result as a local merge of repository YAML only.
- Use this mode to explain precedence and likely effective file-owned values.
- Do not present this result as the deployed runtime truth when Sentinel or platform-side transformations may still apply.
- If the user needs official property constraints or evolving platform behavior, combine this mode with the appropriate Geppetto lookup.
