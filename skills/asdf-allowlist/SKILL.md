---
name: asdf-allowlist
description: Check whether an asdf plugin or version is approved before installing or pinning it. Use this skill whenever any other asdf skill (asdf-plugin-add, asdf-version-install, asdf-version-set) needs to validate a plugin name or version against the approved allow-list. Returns approved/rejected status and the correct repository URL for approved plugins.
---

# asdf Allow-List Checker

Validate a plugin name and/or version against the approved allow-list before any asdf operation proceeds.

## Allow-List Location

The allow-list file is at `references/allowed-plugins.md` within this skill's directory. This is the single source of truth for all permitted plugins, their repository URLs, and allowed version constraints.

## Validation

**Run the `scripts/asdf-check-allowlist.sh` script** located in this skill's directory:

```bash
# Plugin-only validation
bash "$(dirname "$SKILL_PATH")/scripts/asdf-check-allowlist.sh" \
  "$(dirname "$SKILL_PATH")/references/allowed-plugins.md" "<plugin-name>"

# Plugin + version validation
bash "$(dirname "$SKILL_PATH")/scripts/asdf-check-allowlist.sh" \
  "$(dirname "$SKILL_PATH")/references/allowed-plugins.md" "<plugin-name>" "<version>"
```

### Output Format

The script outputs JSON to stdout:

**Approved (exit 0):**
```json
{"status":"approved","plugin":"ivm-node","repo_url":"https://github.com/inditex/cac-asdftooling","allowed_versions":"*"}
```

**Rejected (exit 1):**
```json
{"status":"rejected","reason":"plugin_not_found","message":"Plugin \"terraform\" is not listed in the approved allow-list."}
```
```json
{"status":"rejected","reason":"version_not_allowed","message":"Version \"18.20.0\" does not match the allowed constraints for \"ivm-node\". Allowed: 20., 22."}
```

### Version Matching Rules

The script implements these matching rules:

| Allowed Versions value | Rule |
|------------------------|------|
| `*` | Any version is permitted |
| `20., 22.` | Only versions whose string starts with one of the prefixes (trailing `.` is the prefix separator — `20.` matches `20.11.0` but not `200.0.0`) |
| `temurin-21.0.2+13` | Only that exact version string |

### Wildcard Plugin Names

The allow-list supports wildcard patterns (e.g., `ivm-*`). A row with `ivm-*` approves any plugin whose name starts with `ivm-`.

## Return Values (for calling skills)

After running the script, continue in the calling skill based on the JSON output:

- **`status: "approved"`** — plugin name + repository URL confirmed. Proceed with the operation.
- **`status: "rejected"`, `reason: "plugin_not_found"`** — stop. Do not proceed. Surface the `message` field to the user.
- **`status: "rejected"`, `reason: "version_not_allowed"`** — stop. Do not proceed. Surface the `message` field to the user.
