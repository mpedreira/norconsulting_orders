# Example Enforcement — Good & Bad Examples

## ✅ Good — Parameter with example

```yaml
parameters:
  - name: userId
    in: path
    required: true
    schema:
      type: string
      example: "abc123"
```

## ✅ Good — Component parameter with example

```yaml
components:
  parameters:
    storeId:
      name: storeId
      in: path
      required: true
      schema:
        type: string
        example: "10701"
```

## ✅ Good — Schema properties with examples

```yaml
type: object
properties:
  name:
    type: string
    example: "Zara"
  age:
    type: integer
    example: 30
```

## ❌ Bad — Missing example

```yaml
parameters:
  - name: userId
    in: path
    required: true
    schema:
      type: string
      # missing example
```

## ❌ Bad — Null example

```yaml
parameters:
  - name: userId
    in: path
    required: true
    schema:
      type: string
      example: null   # null not allowed
```

## ❌ Bad — Empty string example

```yaml
parameters:
  - name: userId
    in: path
    required: true
    schema:
      type: string
      example: ""   # empty string not allowed
```
