# Schema Property Naming — Good & Bad Examples

## ✅ Good — camelCase properties

```yaml
type: object
properties:
  userName:
    type: string
    example: "jane.doe"
```

## ❌ Bad — snake_case properties

```yaml
type: object
properties:
  user_name:    # snake_case; use userName
    type: string
```

## ✅ Good — Boolean with is-prefix

```yaml
properties:
  isEnabled:
    type: boolean
    example: true
  isActive:
    type: boolean
    example: false
```

## ❌ Bad — Boolean without is-prefix

```yaml
properties:
  enabled:    # missing is-prefix; use isEnabled
    type: boolean
  active:     # missing is-prefix; use isActive
    type: boolean
```

## ✅ Good — Date and datetime suffixes

```yaml
properties:
  birthDate:
    type: string
    format: date
    example: "1990-06-15"
  updatedDateTime:
    type: string
    format: date-time
    example: "2024-01-15T10:30:00Z"
```

## ❌ Bad — Date without suffix

```yaml
properties:
  birth:         # missing Date suffix; use birthDate
    type: string
    format: date
  updated:       # missing DateTime suffix; use updatedDateTime
    type: string
    format: date-time
```

## ✅ Good — UPPER_CASE enum values

```yaml
properties:
  status:
    type: string
    enum: [ACTIVE, INACTIVE, PENDING]
    example: "ACTIVE"
```

## ❌ Bad — Lowercase enum values

```yaml
properties:
  status:
    type: string
    enum: [active, inactive, pending]    # must be UPPER_CASE
```

## ✅ Good — No DTO suffix in schema names

```yaml
components:
  schemas:
    UserProfile:
      type: object
```

## ❌ Bad — DTO suffix in schema names

```yaml
components:
  schemas:
    UserDTO:     # DTO suffix not allowed; use UserProfile or User
      type: object
```

## ✅ Good — x-extensible-enum for variable sets

```yaml
properties:
  orderStatus:
    type: string
    x-extensible-enum: [NEW, IN_PROGRESS, COMPLETED]
    example: "NEW"
```
