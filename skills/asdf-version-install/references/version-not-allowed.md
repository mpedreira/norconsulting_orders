# Version Install — Not Allowed

Use this response template when the requested version (or plugin) fails the allow-list check.

## Response: Plugin Not in Allow-List

```
The plugin "<plugin-name>" is not listed in the approved plugin allow-list.

No version was installed.

Add the plugin to the allow-list via the normal review process before retrying.
```

## Response: Version Outside Allowed Constraints

```
Version "<version>" does not match the allowed version constraints for "<plugin-name>".

Allowed: <value from Allowed Versions column>

No version was installed.

To use this version, open a review to update the constraints in the allow-list.
```

## Do Not

- Do not install the version even if `asdf list all` shows it as available upstream.
- Do not widen the constraint locally — the allow-list change must go through review.
- Do not suggest workarounds that bypass the allow-list (e.g. `ASDF_INSTALL_VERSION` env vars).
