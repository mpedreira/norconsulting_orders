# Path & Parameter Design — Good & Bad Examples

## ✅ Good — Lowercase kebab-case paths, camelCase params, defaults

```yaml
paths:
  /user-preferences:
    get:
      parameters:
        - name: userId
          in: path
          required: true
          schema:
            type: string
            example: "u-123"
        - name: sortBy
          in: query
          required: false
          schema:
            type: string
            default: "name"
            maxLength: 32
            example: "name"
        - name: limit
          in: query
          required: false
          schema:
            type: integer
            default: 20
            minimum: 1
            maximum: 100
            example: 20
```

## ✅ Good — Path segments within depth limit

```yaml
/users/{userId}/orders/{orderId}/items:
```

## ❌ Bad — Uppercase or snake_case paths

```yaml
/UserPreferences:      # uppercase not allowed
/user_preferences:     # underscores not allowed; use hyphens
```

## ❌ Bad — snake_case parameters

```yaml
parameters:
  - name: user_id     # snake_case; use camelCase
    in: path
  - name: sort_by     # snake_case; use sortBy
    in: query
```

## ❌ Bad — Required query parameter

```yaml
parameters:
  - name: filter
    in: query
    required: true    # must not be required; use required: false + default
    schema:
      type: string
```

## ❌ Bad — Optional query param without default

```yaml
parameters:
  - name: limit
    in: query
    required: false
    schema:
      type: integer
      # missing default
```

## ❌ Bad — Hyphen used as wildcard

```yaml
/users/{userId}/orders/-/items:    # hyphen as wildcard; use {orderId}
```

## ❌ Bad — Nullable enum default without nullable: true

```yaml
parameters:
  - name: status
    in: query
    schema:
      type: string
      enum: [ACTIVE, INACTIVE]
      default: null    # null default requires nullable: true and null in enum
```

## ✅ Good — Nullable enum default

```yaml
parameters:
  - name: status
    in: query
    required: false
    schema:
      type: string
      enum: [ACTIVE, INACTIVE, null]
      nullable: true
      default: null
      example: "ACTIVE"
```
