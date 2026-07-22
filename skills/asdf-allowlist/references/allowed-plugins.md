# Allowed asdf Plugins

This file is the **source of truth** for permitted asdf plugins and their allowed version sources.
Edit this file to add, remove, or update approved plugins for your environment.

> Skills `asdf-plugin-add`, `asdf-version-install`, and `asdf-version-set` **must** reject any plugin or version not listed here.

## Format

Each entry defines:
- **Plugin name** — the name used with `asdf plugin add <name>` (all internal plugins are prefixed `ivm-`)
- **Repository URL** — the validated plugin repository (internal or trusted source)
- **Allowed versions** — allowed version patterns/constraints (wildcards `*`, prefixes, or exact versions)

---

## Approved Plugins

| Plugin Name | Repository URL                             | Allowed Versions | Notes            |
|-------------|--------------------------------------------|------------------|------------------|
| ivm-*       | https://github.com/inditex/cac-asdftooling | *                | Internal catalog |

---

## Restricting Versions

All plugins currently use `*` (any version). To restrict a plugin to specific versions, replace `*` with a comma-separated list of allowed version patterns (exact or prefix).

Prefix patterns use a trailing `.` as a word-boundary separator: `20.` matches `20.11.0` but not `200.0.0`.

```
| ivm-node | https://github.com/inditex/cac-asdftooling | 20., 22. | LTS lines only |
```

---

## Adding a New Plugin or Version

To add a new approved plugin or version:
1. Verify it has been published to the internal catalog at https://github.com/inditex/cac-asdftooling.
2. Add a new row (or extend the `Allowed Versions` cell of an existing row).
3. This file is the single source of truth at `references/allowed-plugins.md`.
   Consumer skills (`asdf-plugin-add`, `asdf-version-install`, `asdf-version-set`) delegate to the `asdf-allowlist` skill — no copies to update.
4. Commit the change through the normal review process.
