---
name: asdf-version-install
description: Install specific versions of tools via asdf install. Use when downloading and building a runtime or tool version. ONLY plugins and versions approved by the asdf-allowlist skill may be installed. After a successful install, delegates to asdf-version-set to pin the active version. Called automatically by the asdf-command-not-found skill during error recovery.
---

# asdf Version Install

Install tool versions using `asdf install`. Both the plugin and the version must pass the allow-list check before installation proceeds. Version pinning (`asdf set`) is handled automatically by the script.

## Usage

**Run the `scripts/asdf-version-install.sh` script** located in this skill's directory:

```bash
# Without pin directory (uses CWD-based scope rules)
bash "$(dirname "$SKILL_PATH")/scripts/asdf-version-install.sh" \
  "$(dirname "$SKILL_PATH")/../asdf-allowlist/references/allowed-plugins.md" \
  "<plugin-name>" "<version>"

# With explicit pin directory
bash "$(dirname "$SKILL_PATH")/scripts/asdf-version-install.sh" \
  "$(dirname "$SKILL_PATH")/../asdf-allowlist/references/allowed-plugins.md" \
  "<plugin-name>" "<version>" "<pin-dir>"
```

### Output Format

The script outputs JSON to stdout:

**Success (exit 0):**
```json
{"status":"ok","action":"installed_and_pinned","plugin":"ivm-node","version":"20.11.0"}
```

**Rejected (exit 1):**
```json
{"status":"rejected","reason":"version_not_allowed","message":"Version \"18.20.0\" does not match the allowed constraints for \"ivm-node\". Allowed: 20., 22."}
```

**Error (exit 1):**
```json
{"status":"error","message":"Failed to install ivm-node 20.11.0."}
```

## Configure Environment After Install

After the script succeeds (exit 0), **source the IVM environment manager** in the same shell session to export tool-specific variables (`JAVA_HOME`, `NODE_HOME`, `GOPATH`, etc.):

```bash
IVM_ENV_MANAGER_LOG=1 source "${ASDF_DATA_DIR:-${ASDF_DIR:-$HOME/.asdf}}/plugins/${PLUGIN_NAME}/util/ivm_environment_manager.sh" && ivm_setup_environment
```

> The script is identical across all `ivm-*` plugins. You must replace `$PLUGIN_NAME` with the appropriate plugin name for other tools (e.g. `ivm-node`, `ivm-golang`).

## What the Script Does

1. Validates the plugin name **and** version against the allow-list (calls `asdf-check-allowlist.sh`)
2. Ensures the plugin is added (calls `asdf-plugin-add.sh` — adds if missing, skips if present)
3. Runs `asdf install <plugin> <version>`
4. Pins the installed version (calls `asdf-version-set.sh` with optional `pin-dir`)

> All allow-list validation, plugin management, and version pinning happen inside the script chain. No manual skill invocation needed.

## Version Resolution

If no version is provided by the caller, the **agent** must determine the version before calling the script:
- Check the `asdf-allowlist` output for the `allowed_versions` field
- `*` → resolve with `asdf latest <plugin-name>`; warn that no version was pinned
- prefix/exact → reject — a pinned version is required

The script itself requires an explicit version argument.

## Error Handling

| Error | Cause | Solution |
|---|---|---|
| Plugin not in allow-list | Unapproved plugin | Stop. Script returns rejection message |
| Version not in allowed constraints | Version outside approved range | Stop. Script returns rejection message |
| "plugin not installed" | Plugin missing from asdf | Script handles this automatically via `asdf-plugin-add.sh` |
| "version not found" | Version doesn't exist upstream | Run `asdf list all <plugin>` to check available versions |
| "No compatible toolchain found" | Build dependency missing | Install missing system dependencies (e.g. `build-essential`) |

## Reference Templates

For common scenarios, see:
- `references/version-install-approved.md` - Installing an approved version
- `references/version-not-allowed.md` - Response when version or plugin is not in the allow-list
