# HTTP Verb Mapping — Good & Bad Examples

## ✅ Good — Verb expresses the action, noun in path

```yaml
paths:
  /users:
    post:
      summary: Create a new user

  /orders:
    get:
      summary: Get list of orders

  /users/{userId}:
    put:
      summary: Create or update user profile

  /products/{productId}:
    patch:
      summary: Update partial product info

  /carts/{cartId}:
    delete:
      summary: Remove cart
```

## ❌ Bad — Action verb embedded in path

```yaml
paths:
  /users/create:               # action in path; use POST /users
    post:

  /orders/find:                # action keyword; use GET /orders
    get:

  /users/{userId}/createOrUpdate:  # action in path; use PUT /users/{userId}
    put:

  /products/updatePartial:     # use PATCH /products/{productId}
    patch:

  /carts/{cartId}/remove:      # use DELETE /carts/{cartId}
    post:                      # also wrong verb
```
