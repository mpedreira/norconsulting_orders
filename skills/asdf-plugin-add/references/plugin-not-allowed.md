# Plugin Add — Not Allowed

Use this response template when the requested plugin is not in the allow-list.

## Response to User

```
The plugin "<plugin-name>" is not listed in the approved plugin allow-list.

No plugin was added.

To use this plugin, open a review to add it to the allow-list:
1. Identify the plugin's official or internal repository URL.
2. Add a new row to the table in references/allowed-plugins.md:
   | <plugin-name> | <repository-url> | * | <brief notes> |
3. Commit the change through the normal review/approval process.
4. Once merged, retry this request.
```

## Do Not

- Do not fall back to `asdf plugin add <name>` without a URL (relies on the public asdf plugin index).
- Do not use a user-supplied URL that is not in the allow-list.
- Do not proceed with installation even if the user insists.
