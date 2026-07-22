# operationId — Good & Bad Examples

## Canonical verb table

| Intent | Canonical verb |
|---|---|
| Retrieve a single resource | `get` |
| Retrieve a collection | `list` (or `search` if filtering params are defined) |
| Create | `create` |
| Replace (PUT) | `replace` (or `upsert`) |
| Partial update (PATCH) | `update` (or `patch`) |
| Delete | `delete` |
| Search with body/POST | `search` |
| State change / action | domain verb: `confirm`, `cancel`, `reserve`, `exchange` |

## ✅ Good — camelCase verbNoun, correct verbs

```yaml
paths:
  /users:
    get:
      operationId: listUsers
    post:
      operationId: createUser
  /users/{userId}:
    get:
      operationId: getUser
    put:
      operationId: replaceUser
    patch:
      operationId: updateUser
    delete:
      operationId: deleteUser
  /orders/search:
    post:
      operationId: searchOrders
```

## ❌ Bad — Wrong naming patterns

```yaml
operationId: list-users       # hyphen not allowed

operationId: createUserPost   # redundant HTTP verb suffix

operationId: replaceUserRest  # vendor term suffix

operationId: modifyUser       # non-canonical verb; use 'updateUser'

operationId: DeleteUser       # PascalCase not allowed; must be camelCase

operationId: getUserV1        # path fragment in id; use versioned channel instead

operationId: getUserApi       # transport term; avoid 'Api' suffix
```
