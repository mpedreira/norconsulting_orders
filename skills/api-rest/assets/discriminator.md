# Inheritance & Polymorphism (Discriminator) — Good & Bad Examples

## ✅ Good — Base schema with discriminator

```yaml
components:
  schemas:
    BaseEntity:
      required:
        - type
      type: object
      description: Base type with discriminator for subtypes.
      properties:
        type:
          type: string
          description: Identifies the subtype of the entity.
          enum:
            - VALUE_A
            - VALUE_B
          example: VALUE_A
      discriminator:
        propertyName: type
        mapping:
          VALUE_A: '#/components/schemas/SubtypeA'
          VALUE_B: '#/components/schemas/SubtypeB'
```

## ✅ Good — Subtype using allOf

```yaml
components:
  schemas:
    SubtypeA:
      type: object
      description: Entity variant A with specific properties.
      allOf:
        - $ref: '#/components/schemas/BaseEntity'
        - type: object
          properties:
            specificProperty:
              type: string
              description: Property unique to SubtypeA.
              example: "valueA"
```

## ❌ Bad — Base schema with oneOf or anyOf (not allowed on base)

```yaml
components:
  schemas:
    BaseEntity:
      oneOf:                    # oneOf/anyOf must not be on the base schema
        - $ref: '#/components/schemas/SubtypeA'
        - $ref: '#/components/schemas/SubtypeB'
```

## ❌ Bad — Subtype without allOf (redefines discriminator property)

```yaml
components:
  schemas:
    SubtypeA:
      type: object
      properties:
        type:                   # redefining discriminator; use allOf instead
          type: string
        specificProperty:
          type: string
```

## ❌ Bad — discriminator without mapping

```yaml
discriminator:
  propertyName: type
  # missing mapping
```
