# Pagination Structure — Good & Bad Examples

## ✅ Good — Wrapped object with data + pagination

```yaml
paths:
  /users:
    get:
      responses:
        '200':
          content:
            application/json:
              schema:
                type: object
                required: [data, pagination]
                properties:
                  data:
                    type: array
                    items:
                      $ref: '#/components/schemas/User'
                  pagination:
                    type: object
                    required: [limit, offset]
                    properties:
                      limit:
                        type: integer
                        example: 20
                      offset:
                        type: integer
                        example: 0
                      links:
                        type: array
                        items:
                          type: object
                          required: [rel, href]
                          properties:
                            rel:
                              type: string
                              enum: [SELF, PREV, NEXT, FIRST]
                              example: "SELF"
                            href:
                              type: string
                              example: "https://api.example.com/users?limit=20&offset=0"
```

## ❌ Bad — Root-level array (never allowed for GET 2xx)

```yaml
responses:
  '200':
    content:
      application/json:
        schema:
          type: array         # root array not allowed
          items:
            $ref: '#/components/schemas/User'
```

## ❌ Bad — Wrong property name for items array

```yaml
properties:
  users:           # must be named 'data'
    type: array
```

## ❌ Bad — Pagination without required limit/offset

```yaml
properties:
  pagination:
    type: object
    properties:
      page: { type: integer }  # page-based; use limit/offset instead
      # limit and offset missing
```

## ❌ Bad — Links using object instead of array

```yaml
pagination:
  properties:
    links:
      type: object
      properties:
        next: { type: string }    # use array of {rel, href} objects
```
