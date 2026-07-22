# Version Set — Not Allowed

Use this response template when the requested version (or plugin) fails the allow-list check.

## Response: Plugin Not in Allow-List

```
The plugin "<plugin-name>" is not listed in the approved plugin allow-list.

No version was pinned.

Add the plugin to the allow-list via the normal review process before retrying.
```

## Response: Version Outside Allowed Constraints

```
Version "<version>" does not match the allowed version constraints for "<plugin-name>".

Allowed: <value from Allowed Versions column>

No version was pinned.

To use this version, open a review to update the constraints in the allow-list.
```

## Do Not

- Do not pin the version even if it is already installed locally.
- Do not widen the constraint locally — the allow-list change must go through review.
- Do not suggest workarounds that bypass the allow-list (e.g. direct edits to `.tool-versions`).
