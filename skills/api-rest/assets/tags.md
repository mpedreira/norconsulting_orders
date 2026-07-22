# Tags — Good & Bad Examples

## ✅ Good — Global tags defined, PascalCase

```yaml
tags:
  - name: Users
    description: Operations related to user management
  - name: OrdersManagement
    description: Manage customer orders
```

## ✅ Good — Operation tagged and tag matches global list

```yaml
tags:
  - name: Users
    description: Operations related to user management

paths:
  /users:
    get:
      tags: [Users]
      summary: Retrieve user list
```

## ❌ Bad — Missing global tags

```yaml
# tags: (missing entirely)

paths:
  /users:
    get:
      summary: Retrieve user list
```

## ❌ Bad — Empty tags array on operation

```yaml
paths:
  /users:
    get:
      tags: []   # empty array not allowed
```

## ❌ Bad — Incorrect tag casing

```yaml
tags:
  - name: users            # lowercase
  - name: orders_management  # snake_case
  - name: users-management   # kebab-case
```

## ❌ Bad — Operation tag not declared globally

```yaml
tags:
  - name: Orders

paths:
  /products:
    get:
      tags: [Products]   # not declared globally
```
