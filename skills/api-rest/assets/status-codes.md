# HTTP Status Codes — Good & Bad Examples per Verb

## Status code quick-reference

| Verb | Success | Conditional 400 | 404 | 401+403 | 409 |
|---|---|---|---|---|---|
| GET | 200, 202, 206 | if params/body | if path param | if security | — |
| POST | 200, 201, 202, 204, 206 | if params/body | if path param | if security | — |
| PUT | 200, 201, 202, 204, 206 | if params/body | if path param | if security | — |
| PATCH | 200, 201, 202, 204, 206 | if params/body | if path param | if security | — |
| DELETE | 204, 202 | if params/body | if path param | if security | if conflict |

## ✅ Good — GET with path param and security

```yaml
get:
  parameters:
    - name: userId
      in: path
      required: true
      schema:
        type: string
        example: "u-123"
  security:
    - bearerAuth: []
  responses:
    '200':
      description: User retrieved successfully.
    '400':
      $ref: '#/components/responses/BadRequest'
    '401':
      $ref: '#/components/responses/Unauthorized'
    '403':
      $ref: '#/components/responses/Forbidden'
    '404':
      $ref: '#/components/responses/NotFound'
```

## ✅ Good — POST with body and security

```yaml
post:
  security:
    - bearerAuth: []
  requestBody:
    required: true
    content:
      application/json:
        schema:
          $ref: '#/components/schemas/CreateUserRequest'
  responses:
    '201':
      description: User created successfully.
    '400':
      $ref: '#/components/responses/BadRequest'
    '401':
      $ref: '#/components/responses/Unauthorized'
    '403':
      $ref: '#/components/responses/Forbidden'
```

## ✅ Good — DELETE with path param, security, and conflict

```yaml
delete:
  parameters:
    - name: productId
      in: path
      required: true
      schema:
        type: string
        example: "prod-99"
  security:
    - bearerAuth: []
  responses:
    '204':
      description: Product deleted.
    '400':
      $ref: '#/components/responses/BadRequest'
    '401':
      $ref: '#/components/responses/Unauthorized'
    '403':
      $ref: '#/components/responses/Forbidden'
    '404':
      $ref: '#/components/responses/NotFound'
    '409':
      $ref: '#/components/responses/Conflict'
```

## ❌ Bad — GET returning 201 or 204

```yaml
get:
  responses:
    '201': { description: Created }   # 201 not valid for GET
    '204': { description: No content } # 204 not valid for GET
```

## ❌ Bad — DELETE returning 201 or 200

```yaml
delete:
  responses:
    '200': { description: Deleted }  # use 204
    '201': { description: Created }  # never for DELETE
```

## ❌ Bad — Only default response

```yaml
post:
  responses:
    default:
      description: Success   # must use explicit 2xx code, not 'default'
```

## ❌ Bad — Missing 400/404/401/403 when required

```yaml
put:
  parameters:
    - name: userId
      in: path
      required: true
      schema: { type: string }
  security:
    - bearerAuth: []
  responses:
    '200': { description: OK }
    # missing 400, 404, 401, 403
```
