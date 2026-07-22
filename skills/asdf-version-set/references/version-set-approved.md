# Version Set — Approved

Use this template when pinning a version that passes all allow-list checks.

## Steps

1. Use the `asdf-allowlist` skill — confirm both plugin and version are approved.
2. Determine the appropriate scope (global or local).
3. Pin the version:

```bash
# Global
asdf set --home <plugin-name> <version>

# Local (project directory)
asdf set <plugin-name> <version>
```

4. Verify the pin took effect:

```bash
asdf current <plugin-name>
```

## Expected Output

```
<plugin-name>    <version>    /path/to/.tool-versions
```
