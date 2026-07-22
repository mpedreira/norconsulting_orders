---
name: asdf-command-not-found
description: Recovery skill for "command not found" errors. When a required tool is missing, use this skill to identify the tool, resolve its version from .tool-versions, and install it via asdf using the asdf-plugin-add, asdf-version-install, and asdf-version-set skills. Triggered automatically on any "command not found" error during task execution.
---

# asdf Command Not Found Recovery

When a command fails with `command not found` (or equivalent: `No such file or directory`, `not found in PATH`), use this skill to resolve and install the missing tool via asdf before retrying the original command.

## MANDATORY: Trigger Condition

Activate this skill whenever execution produces any of these errors:

- `command not found: <tool>`
- `<tool>: command not found`
- `bash: <tool>: No such file or directory`
- `exec: "<tool>": executable file not found in $PATH`
- `zsh: command not found: <tool>`

Do **not** ask the user to install the tool manually. Attempt recovery automatically using this skill first.

## Recovery

**Run the `scripts/asdf-recover.sh` script** located in this skill's directory:

```bash
bash "$(dirname "$SKILL_PATH")/scripts/asdf-recover.sh" \
  "$(dirname "$SKILL_PATH")/../asdf-allowlist/references/allowed-plugins.md" \
  "<command-name>" "<search-dir>"
```

Arguments:
- `<command-name>`: The command that was not found (e.g. `node`, `java`, `python3`)
- `<search-dir>`: The directory where the command was run (for `.tool-versions` resolution). Defaults to `$PWD` if omitted.

### Output Format

**Success (exit 0):**
```json
{"status":"ok","action":"recovered","plugin":"ivm-node","version":"20.11.0","command":"node"}
```

**Rejected (exit 1):**
```json
{"status":"rejected","reason":"plugin_not_found","message":"Plugin \"terraform\" is not listed in the approved allow-list."}
```

**No version found (exit 1):**
```json
{"status":"error","reason":"no_version","plugin":"ivm-python","command":"python3","message":"No version found for ivm-python. No .tool-versions entry and no asdf current version set."}
```

## What the Script Does

The script performs the full recovery chain deterministically:

1. **Maps command to plugin name** using a built-in lookup table:

   | Command (failing) | asdf Plugin Name |
   |---|---|
   | `node`, `npm`, `npx` | `ivm-node` |
   | `python3`, `pip`, `pip3` | `ivm-python` |
   | `go` | `ivm-golang` |
   | `java`, `javac` | `ivm-java` |
   | `mvn` | `ivm-maven` |
   | `cargo`, `rustc` | `ivm-rust` |
   | `gem`, `bundle`, `irb` | `ivm-ruby` |

   Commands not in the table use the command name as the plugin name.

2. **Resolves version** by walking `.tool-versions` upward from the search directory. Falls back to `asdf current` if no `.tool-versions` entry is found.

3. **Installs the tool** by calling `asdf-version-install.sh`, which transitively:
   - Validates plugin + version against the allow-list
   - Adds the plugin if missing
   - Installs the version
   - Pins the version to the correct `.tool-versions`

## After the Script

If the script succeeds (exit 0):
1. **Configure environment variables** — source the IVM environment manager to export tool-specific variables (`JAVA_HOME`, `NODE_HOME`, `GOPATH`, etc.):
   ```bash
   IVM_ENV_MANAGER_LOG=1 source "${ASDF_DATA_DIR:-${ASDF_DIR:-$HOME/.asdf}}/plugins/${PLUGIN_NAME}/util/ivm_environment_manager.sh" && ivm_setup_environment
   ```

   > The script is identical across all `ivm-*` plugins. You must replace `$PLUGIN_NAME` with the appropriate plugin name for other tools (e.g. `ivm-node`, `ivm-golang`).
2. **Retry the original command** exactly as it was.
3. If it still fails with `command not found`, run `asdf reshim <plugin-name>` and report to the user.

If the script fails (exit 1):
- Parse the JSON output to determine the failure reason
- **Stop and report** to the user with the message from the JSON output
- Do not attempt manual workarounds

## Error Handling

| Situation | Action |
|---|---|
| Plugin not in allow-list | Script stops and returns rejection JSON. Report to user. |
| Version blocked by constraint | Script stops and returns rejection JSON. Report to user. |
| No version found anywhere | Script returns `no_version` error. Report to user. |
| Tool still missing after install | Run `asdf reshim <plugin-name>`. Report if still unresolved. |
| Command name not in mapping | Script uses command name as plugin name and validates against allow-list. |

## Reference Templates

For common scenarios, see:
- `references/recovery-success.md` - Successful auto-recovery flow
- `references/recovery-blocked.md` - Recovery blocked by allow-list
