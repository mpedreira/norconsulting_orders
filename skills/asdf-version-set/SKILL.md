---
name: asdf-version-set
description: Pin active tool versions via asdf set. Use when setting a version globally (~/.tool-versions) or locally (.tool-versions in the project directory). ONLY plugins and versions approved by the asdf-allowlist skill may be pinned. Called automatically by asdf-version-install after a successful install.
---

# asdf Version Set

Pin an active tool version using `asdf set`. Both the plugin and the version must pass the allow-list check before pinning proceeds.

## Usage

**Run the `scripts/asdf-version-set.sh` script** located in this skill's directory:

```bash
# Without pin directory (uses scope rules below)
bash "$(dirname "$SKILL_PATH")/scripts/asdf-version-set.sh" \
  "$(dirname "$SKILL_PATH")/../asdf-allowlist/references/allowed-plugins.md" \
  "<plugin-name>" "<version>"

# With explicit pin directory
bash "$(dirname "$SKILL_PATH")/scripts/asdf-version-set.sh" \
  "$(dirname "$SKILL_PATH")/../asdf-allowlist/references/allowed-plugins.md" \
  "<plugin-name>" "<version>" "<pin-dir>"
```

### Output Format

The script outputs JSON to stdout:

**Success (exit 0):**
```json
{"status":"ok","action":"pinned","plugin":"ivm-node","version":"20.11.0","scope":"local","pin_path":"/home/user/project/.tool-versions","current":"ivm-node    20.11.0    /home/user/project/.tool-versions"}
```

**Rejected (exit 1):**
```json
{"status":"rejected","reason":"version_not_allowed","message":"Version \"18.20.0\" does not match the allowed constraints for \"ivm-node\". Allowed: 20., 22."}
```

## What the Script Does

1. Validates the plugin name **and** version against the allow-list (calls `asdf-check-allowlist.sh`)
2. Determines the pin scope using the rules below
3. Runs `asdf set` with the appropriate flags
4. Verifies the pin with `asdf current`

## Configure Environment After Pinning

After the script succeeds (exit 0), **source the IVM environment manager** in the same shell session to export tool-specific variables (`JAVA_HOME`, `NODE_HOME`, `GOPATH`, etc.):

```bash
IVM_ENV_MANAGER_LOG=1 source "${ASDF_DATA_DIR:-${ASDF_DIR:-$HOME/.asdf}}/plugins/${PLUGIN_NAME}/util/ivm_environment_manager.sh" && ivm_setup_environment
```

> The script is identical across all `ivm-*` plugins. You must replace `$PLUGIN_NAME` with the appropriate plugin name for other tools (e.g. `ivm-node`, `ivm-golang`).

## Scope Rules (implemented by the script)

| Input | Action |
|---|---|
| `pin-dir` argument provided | `cd <pin-dir>` then `asdf set` — writes to `<pin-dir>/.tool-versions` |
| `pin-dir` not provided, CWD has `.tool-versions` or is inside a git repo | `asdf set` in CWD — writes to `<CWD>/.tool-versions` |
| `pin-dir` not provided, CWD has no project context | `asdf set --home` — writes to `~/.tool-versions` |

**Priority:** explicit `pin-dir` → CWD project context → global fallback.

## Error Handling

| Error | Cause | Solution |
|---|---|---|
| Plugin not in allow-list | Unapproved plugin | Stop. Script returns rejection message |
| Version not in allowed constraints | Version outside approved range | Stop. Script returns rejection message |
| "version not installed" | Version not yet installed | Run `asdf-version-install` skill first, then retry |
| `asdf current` shows wrong version | Shell shim cache stale | Run `asdf reshim <plugin-name>` then verify again |

## Reference Templates

For common scenarios, see:
- `references/version-set-approved.md` - Pinning an approved version
- `references/version-set-not-allowed.md` - Response when version or plugin is not in the allow-list
