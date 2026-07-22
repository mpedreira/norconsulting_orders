# Versioning — Good & Bad Examples

## ✅ Good — Semantic versioning MAJOR.MINOR.PATCH

```yaml
info:
  version: "1.0.0"

info:
  version: "2.1.3"
```

## ❌ Bad — Prefixed or incomplete version

```yaml
info:
  version: "v1"    # v-prefix not allowed

info:
  version: "1.0"   # missing PATCH segment

info:
  version: "1"     # only MAJOR segment
```
