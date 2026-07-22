# Version Install — Approved

Use this template when installing a version that passes all allow-list checks.

## Steps

1. Use the `asdf-allowlist` skill — confirm both plugin and version are approved.
2. Ensure the plugin is already added. If missing, use the `asdf-plugin-add` skill first.

3. Install the version:

```bash
asdf install <plugin-name> <version>
```

4. Pin the active version using the `asdf-version-set` skill (globally or locally as appropriate).

## Expected Output (after pinning)

```
<plugin-name>    <version>    /path/to/.tool-versions
```
