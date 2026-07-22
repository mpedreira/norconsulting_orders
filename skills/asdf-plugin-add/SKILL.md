---
name: asdf-plugin-add
description: Add asdf plugins using the asdf CLI. Use when installing a new language or tool plugin into asdf. ONLY plugins approved by the asdf-allowlist skill may be added. Rejects any plugin not in the approved list. Called automatically by the asdf-command-not-found skill during error recovery, and by asdf-version-install when the plugin is missing.
---

# asdf Plugin Add

Add asdf plugins using `asdf plugin add`. Only plugins explicitly listed in the shared allow-list are permitted.

## Validation

The script performs allow-list validation automatically by calling the `asdf-allowlist` script. You do not need to load the allowlist skill separately.

## Usage

**Run the `scripts/asdf-plugin-add.sh` script** located in this skill's directory:

```bash
bash "$(dirname "$SKILL_PATH")/scripts/asdf-plugin-add.sh" \
  "$(dirname "$SKILL_PATH")/../asdf-allowlist/references/allowed-plugins.md" "<plugin-name>"
```

### Output Format

The script outputs JSON to stdout:

**Success (exit 0):**
```json
{"status":"ok","action":"added","plugin":"ivm-node","repo_url":"https://github.com/inditex/cac-asdftooling"}
```
```json
{"status":"ok","action":"already_added","plugin":"ivm-node"}
```

**Rejected (exit 1):**
```json
{"status":"rejected","reason":"plugin_not_found","message":"Plugin \"terraform\" is not listed in the approved allow-list."}
```

**Error (exit 1):**
```json
{"status":"error","message":"Failed to add plugin \"ivm-node\"."}
```

## What the Script Does

1. Validates the plugin name against the allow-list (calls `../asdf-allowlist/scripts/asdf-check-allowlist.sh`)
2. Checks if the plugin is already added (`asdf plugin list`)
3. Runs `asdf plugin add <name> <approved-url>` using the URL from the allow-list
4. Verifies the plugin was added successfully

## Error Handling

| Error | Cause | Solution |
|---|---|---|
| Plugin not in allow-list | Unapproved or unknown plugin | Stop. Script returns rejection message for the user |
| "already added" | Plugin is installed | Script returns `already_added` — no action needed |
| "repository not found" | Wrong or unreachable URL | Verify URL in allow-list is correct |
| Network/auth error | No access to plugin repository | Check network and credentials for the registry/host |

## Allow-List Reference

The allow-list is managed by the `asdf-allowlist` skill and stored at `references/allowed-plugins.md` in the `asdf-allowlist` skill directory.

## Reference Templates

For common scenarios, see:
- `references/plugin-add-approved.md` - Adding an approved plugin
- `references/plugin-not-allowed.md` - Response when plugin is not in the allow-list
