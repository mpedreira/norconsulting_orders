# Plugin Add — Approved

Use this template when adding a plugin that is confirmed in the allow-list.

## Steps

1. Use the `asdf-allowlist` skill — confirm the plugin is approved and get the repository URL.
2. Copy the exact repository URL from the allow-list.
3. Run:

```bash
asdf plugin add <plugin-name> <approved-url>
```

4. Confirm:

```bash
asdf plugin list
```

## Expected Output

```
<plugin-name>
```

The plugin name appears in the list. No further action needed unless a version should also be installed — if so, continue with the `asdf-version-install` skill.
