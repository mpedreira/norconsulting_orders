# Shared Error Definitions — JFrog References

## Base JFrog URL

```
https://inditex.jfrog.io/artifactory/apischemas-public/apidsg/rest/default-error-utils/0.1.1/schemas/errors.yml
```

## ✅ Good — components/responses using JFrog refs

```yaml
components:
  responses:
    BadRequest:
      description: Bad Request
      content:
        application/json:
          schema:
            $ref: "https://inditex.jfrog.io/artifactory/apischemas-public/apidsg/rest/default-error-utils/0.1.1/schemas/errors.yml#/BadRequest400"
    Unauthorized:
      description: Unauthorized
      content:
        application/json:
          schema:
            $ref: "https://inditex.jfrog.io/artifactory/apischemas-public/apidsg/rest/default-error-utils/0.1.1/schemas/errors.yml#/Unauthorized401"
    Forbidden:
      description: Forbidden
      content:
        application/json:
          schema:
            $ref: "https://inditex.jfrog.io/artifactory/apischemas-public/apidsg/rest/default-error-utils/0.1.1/schemas/errors.yml#/Forbidden403"
    NotFound:
      description: Not Found
      content:
        application/json:
          schema:
            $ref: "https://inditex.jfrog.io/artifactory/apischemas-public/apidsg/rest/default-error-utils/0.1.1/schemas/errors.yml#/NotFound404"
    Conflict:
      description: Conflict
      content:
        application/json:
          schema:
            $ref: "https://inditex.jfrog.io/artifactory/apischemas-public/apidsg/rest/default-error-utils/0.1.1/schemas/errors.yml#/Conflict409"
    InternalServerError:
      description: Internal Server Error
      content:
        application/json:
          schema:
            $ref: "https://inditex.jfrog.io/artifactory/apischemas-public/apidsg/rest/default-error-utils/0.1.1/schemas/errors.yml#/InternalServerError500"
```

## ✅ Good — Using shared refs in path responses

```yaml
paths:
  /books/{bookId}:
    get:
      responses:
        '200':
          description: Successfully retrieved book.
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/Book'
        '400':
          $ref: '#/components/responses/BadRequest'
        '401':
          $ref: '#/components/responses/Unauthorized'
        '403':
          $ref: '#/components/responses/Forbidden'
        '404':
          $ref: '#/components/responses/NotFound'
        '500':
          $ref: '#/components/responses/InternalServerError'
```

## Available error anchors

| Code | Anchor |
|---|---|
| 400 | `#/BadRequest400` |
| 401 | `#/Unauthorized401` |
| 403 | `#/Forbidden403` |
| 404 | `#/NotFound404` |
| 409 | `#/Conflict409` |
| 500 | `#/InternalServerError500` |
| 503 | `#/ServiceUnavailable503` |
| 504 | `#/GatewayTimeout504` |
