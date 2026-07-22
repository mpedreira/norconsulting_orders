# API Structure & Organization — Good & Bad Examples

## ✅ Good — Recommended folder structure

```text
/apis/
  README.md            ← global API catalog readme
  metadata.yml         ← registry of all APIs
  api-portal.yml       ← portal registration
  /books/
    books.yml          ← resource-specific paths
  /users/
    users.yml
  /libraries/
    libraries.yml
  openapi-rest.yml     ← main spec (imports above via $ref)
  metadata.yml
  README.md
  SUMMARY.md
```

## ✅ Good — metadata.yml

```yaml
api:
  name: "Books API"
  version: "1.0.0"
  definition: openapi-rest.yml
  type: application
  visibility: PUBLIC
  description: REST API for managing the books catalog.
  contact:
    name: API Team
    email: lddapifirst@inditex.com
  tags:
    - Books
```

## ✅ Good — api-portal.yml

```yaml
service: my-service-key
contact:
  name: API Team
  email: team@inditex.com
locations:
  - domain: commercial
```

## ✅ Good — $ref for path imports

```yaml
paths:
  # Books
  /books:
    $ref: 'books/books.yml#/paths/~1books'
  /books/{bookId}:
    $ref: 'books/books.yml#/paths/~1books~1{bookId}'

  # Users
  /users:
    $ref: 'users/users.yml#/paths/~1users'
```

## ✅ Good — Unique schema names (no collisions)

```yaml
components:
  schemas:
    User:
      type: object
    UserDetails:      # clearly different from User
      type: object
```

## ✅ Good — File naming (lowercase, no suffix)

```text
books.yml
users.yml
libraries.yml
```

## ❌ Bad — One large monolithic file

```text
openapi-rest.yml   ← contains all paths, schemas, everything
# No sub-files; no imports
```

## ❌ Bad — Schema name collision

```yaml
components:
  schemas:
    user:
      type: object
    User:             # too similar to 'user'; causes code-gen collisions
      type: object
```

## ❌ Bad — File naming with casing or suffix

```text
BooksAPI.yml       # uppercase + suffix
users_api.yml      # underscore + suffix
Library-API.yml    # kebab + suffix
```
