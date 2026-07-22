# Security Rules — Good & Bad Examples

## ✅ Good — Global security defined

```yaml
security:
  - bearerAuth: []

components:
  securitySchemes:
    bearerAuth:
      type: http
      scheme: bearer
      bearerFormat: JWT
```

## ❌ Bad — Missing global security

```yaml
# security: (missing entirely)
```

## ❌ Bad — Empty security array

```yaml
security: []   # must contain at least one requirement
```

## ✅ Good — HTTPS server

```yaml
servers:
  - url: https://api.example.com
```

## ❌ Bad — HTTP server

```yaml
servers:
  - url: http://insecure.example.com   # https required
```

## ✅ Good — maxLength on string parameters

```yaml
parameters:
  - name: filter
    in: query
    schema:
      type: string
      maxLength: 32
      example: "active"
```

## ❌ Bad — String parameter without maxLength

```yaml
parameters:
  - name: filter
    in: query
    schema:
      type: string
      # missing maxLength
```

## ✅ Good — maxItems on array parameters

```yaml
parameters:
  - name: ids
    in: query
    schema:
      type: array
      items:
        type: string
      maxItems: 50
```

## ❌ Bad — Array without maxItems

```yaml
schema:
  type: array
  items:
    type: string
  # missing maxItems
```

## ✅ Good — Numeric bounds

```yaml
schema:
  type: integer
  minimum: 1
  maximum: 100
  example: 20
```

## ❌ Bad — Numeric without bounds

```yaml
schema:
  type: number
  # missing minimum and maximum
```

## ❌ Bad — Forbidden OAuth flows

```yaml
components:
  securitySchemes:
    oauth2:
      type: oauth2
      flows:
        implicit: {}    # not allowed
        password: {}    # not allowed
```

## ❌ Bad — Overriding global security at endpoint level

```yaml
security:
  - apiKey: []
paths:
  /resources:
    get:
      security: []   # overriding global security not allowed
```
