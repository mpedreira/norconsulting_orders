# API Documentation Extraction Workflow

This prompt defines the standard process for identifying, verifying, and extracting detailed API documentation using available MCP tools.

## Process Workflow

1.  **Search & Identification**:
    *   Use the `geppetto-api` MCP tool to search for the requested API or endpoint.
    *   Present the findings to the user for verification.

2.  **User Verification**:
    *   Wait for the user to confirm which API from the search results is the correct one.

3.  **Documentation Access & Authentication**:
    *   Once verified, use the `github` MCP tool to navigate and find the official documentation URL.
    *   **Crucial Step**: Use `org:inditex` to find the repo.
        - This is an Example for an API user confirmed in icprcpv (Collaborator Order Vision) product key, search `org:inditex app-icprcpv`and you should find the [repo](https://github.com/inditex/app-icprcpv)
        ```json
        {
         "query": "org:inditex app-icprcp",
        }
        ```

4.  **Data Extraction**:
    *   You need to search `mcp_github_get_file_contents` in the repository inside the `/apis` folder. Your starting point are the `openapi-rest.yaml` or `openapi-rest.json` files. Sometimes the schema is not complete, but you will find the reference to the file or files to find the complete schema.
    
        - This is an Example github MCP server to get file or directory content:

        ```json
        {
         "owner": "inditex",
         "path": "apis/icbfcpv-api",
         "repo": "app-icprcpv"
        }
        ```
        - This is an Example github MCP to find the complete schema in a file called `api.yaml`:

        ```json
        {
         "owner": "inditex",
         "path": "apis/icbfcpv-api/api.yml",
         "repo": "app-icprcpv"
        }
        ```
 
    *   Detect the endpoint and extract all the schema to create a valid json response. 
        - This is an Example reference in one `openaapi-rest.yaml` file:
        
        ```yaml
        #Training feedback
        /v1/trainer:
        $ref: 'trainer/trainer-api.yml#/paths/~1v1~1trainer'
        ```
        
        - In this example, you need to open the `trainer-api.yml` file to extract the complete schema.

        ```yaml
        paths:
            /v1/trainer:
                get:
                summary: Get trainers
                description: This endpoint returns a list of trainers
                tags:
                     - Trainer
                operationId: GetTrainers
                responses:
                    '200':
                    description: OK
                    content:
                    application/json:
                    schema:
                        type: array
                        items:
                        $ref: 'trainer-components.yml#/components/schemas/Trainer'
        ```

        - In this example you have the complete schema for the API endpoint response in `trainer-components.yml` file. Locate a download_url and  use `fetch_webpage` tool with that to bypass the workspace limitations providing token will allow me to retrieve the file's full content. Ej. https://raw.githubusercontent.com/inditex/app-icprcpv/5de2192571b74f95954e8de1d67672f145fcd543/apis/icbfcpv-api/api.yml?token%XXBAGZRWBYZ6ACFDGZZZZZZYYYYXXXX

        - This is a response example you might need to extract:
        
        ```json
        [
            {
             "urn": "urn:TRAINER:70324d05-b6c1-4f42-bfd6-1fcd288bfe35",
             "name": "Jose Ramon",
             "surname": "Jose Ramon",
             "login": "joserm",
             "email": "joserm@inditex.com",
             "prefix": "+34",
             "phoneNumber": "666555444",
             "trainerZoneId": "America/Bogota",
             "trainingTools": [
                "urn:TRAININGTOOL:70324d05-b6c1-4f42-bfd6-1fcd288bfe35",
                "urn:TRAININGTOOL:70324d05-b6c1-4f42-bfd6-1fcd288bfe36"
             ],
             "availableSlots": [
             {
                "urn": "urn:AVAILABLESLOT:70324d05-b6c1-4f42-bfd6-1fcd288bfe35",
                "daysOfWeek": [
                    "L",
                    "V"
                ],
             "maxHours": 10,
             "startTime": "09:20:50.52Z",
             "endTime": "17:40:10.11Z"
             }
             ],
             "excludedSlots": [
             {
                "urn": "urn:EXCLUDEDSLOT:70324d05-b6c1-4f42-bfd6-1fcd288bfe35",
                "startDateTime": "2021-01-30T08:30:00Z",
                "endDateTime": "2021-01-30T08:30:00Z"
             }
             ],
             "languages": [
             {
                "code": "es",
                "description": "Español",
                "priority": false
             }
             ]
            }
        ]
        ```
5.  **Final Output Generation**:
    *   Compile all gathered information into the structured format defined below.

---

## Output Template

After completing the process, generate the documentation using the following structure:

### 1. Información General

| Campo | Valor |
| :--- | :--- |
| **Servicio** | [Nombre del Servicio, ej. Order BFF] |
| **Product Key** | [Key y Nombre, ej. icprcpv (Collaborator Order Vision)] |
| **Método** | [HTTP Method, ej. GET] |
| **Path** | [Endpoint Path, ej. /v1/orders/{orderId}] |
| **Operación** | [Operation ID, ej. getOrderDetails] |
| **Documentación Oficial** | [URL directa a la documentación del api portal, ej. https://apps.inditex.com/apiportal/web/products/icprcpv/protocols/rest/apis/orders-bff/latest/docs] |

### 2. Parámetros de Entrada (Request)

| Parámetro | Ubicación | Tipo | Obligatorio | Descripción |
| :--- | :--- | :--- | :--- | :--- |
| [Nombre] | [Path/Query/Header] | [String/Int/etc] | [Sí/No] | [Descripción del parámetro] |

### 3. Esquema de Respuesta (Response Body) - Estimado

El objeto principal suele tener la siguiente estructura:

```json
[Insertar aquí el JSON verificado completo extraído de la documentación]
```