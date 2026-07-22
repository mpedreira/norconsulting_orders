# Workflow: Add REST API using API-First

**FUNDAMENTAL NOTE ON CODE QUALITY:** All implementations, modifications, or code generations performed under this workflow must **STRICTLY** adhere to the line length rules configured in the project. Compliance with formatting and linting, especially regarding line length, is a **NON-NEGOTIABLE** requirement and will be continuously validated.

## Automatic Implementation with Dummy Functionality

**AUTOMATIC BEHAVIOR:** This workflow will automatically implement a REST API with dummy functionality. **THE API DEPENDENCY MUST ALWAYS BE REQUESTED FROM THE USER BEFORE PROCEEDING.**

### Default Automatic Configuration

1.  **API Specification**
    *   **MANDATORY**: Always ask the user for the specific API dependency to use.
    *   **MANDATORY**: Ask for the version if not specified (the latest available will be assumed).
    *   **REQUIRED FORMAT**: The dependency must follow the format `itx_api_<name>_api_rest_<version>`.

2.  **Automatic Dummy Implementation (Controllers)**
    *   API controller implementations with mocked/dummy data will be created directly in the controller methods.
    *   Domain layers, application layers (use cases, DTOs), or persistence adapters (in-memory repositories) will not be implemented.
    *   Valid static responses according to the OpenAPI specification will be implemented, generated, or defined directly in the controller.
    *   Basic validations according to the OpenAPI schema will be added, managed by the framework from the generated models.

**IMPORTANT NOTE:** Endpoint details will be automatically obtained from the dependency's OpenAPI specification.

---

## Prompt for REST API Implementation with Dummy Functionality

**⚠️ MANDATORY PREVIOUS STEP ⚠️**

**BEFORE ANY IMPLEMENTATION, ALWAYS ASK THE USER FOR:**
1.  **API dependency name** (format: `itx_api_<name>_api_rest_<version>`)
2.  **Specific version** (if not provided, use the latest available)

**NEVER PROCEED WITHOUT THIS EXPLICIT INFORMATION FROM THE USER.**

---

**AUTOMATIC IMPLEMENTATION:** Once the API dependency is obtained from the user, proceed directly with the dummy implementation following the provided specifications.

### API-First Implementation Plan with Dummy Controllers

Follow this structured plan to create a controller implementation with dummy responses:

#### Phase 1: Project Preparation and Configuration

1.  **Configure API Dependencies**:
    *   Add the API dependency to the `pyproject.toml` file if it doesn't already exist.
    *   Run `poetry lock --no-update && poetry install` to update the `poetry.lock` file and install necessary dependencies.
    *   Configure the `pyproject.yml` file for code generation. To determine the correct `api_path`, **THE FOLLOWING STEPS MUST BE STRICTLY FOLLOWED. UNDER NO CIRCUMSTANCES SHOULD THIS VALUE BE INFERRED OR ASSUMED**:
        1.  Locate the project's virtual environment directory.
        2.  Within the virtual environment, navigate to the folder corresponding to the API dependency (e.g., `itx_api_example_user_api_rest_stable`).
        3.  In this folder, read the content of the `metadata.yml` file. The value associated with the `definition` field in this file corresponds to the `api_path` (e.g., `apis/user_api.yaml`). **THIS IS THE ONLY VALID METHOD TO OBTAIN THE `api_path`.**
    *   Ensure that the generated module is correctly included in the `packages` configuration within `pyproject.toml` if necessary.

1.bis. **🚨 CRITICAL CODE FORMAT VERIFICATION AND CONFIGURATION (LINE LENGTH) 🚨**:
    *   **MANDATORILY** review the `pyproject.toml` file for formatter configurations (e.g., Ruff, Black).
    *   Ensure that the maximum line length (`line-length`) is **CLEARLY DEFINED AND AGREED UPON** according to project standards. If not defined, **IT IS IMPERATIVE TO ASK THE USER** for the desired value or if a commonly accepted default value should be applied (e.g., 88 for Black, 120 for others).
    *   **ALL CODE, WITHOUT EXCEPTION (including automatically generated and manually implemented code), MUST STRICTLY ADHERE TO THIS MAXIMUM LINE LENGTH.** Failure to comply with this rule will generate validation errors.
    *   The `poetry run verify` command (which includes formatters and linters) will be responsible for **STRICTLY VALIDATING** this compliance. **ANY LINE LENGTH ERROR MUST BE CORRECTED BEFORE CONTINUING.**

2.  **Generate API Base Code**:
    *   Execute the command to generate the REST server skeleton from the OpenAPI specification:
        ```bash
        poetry run generate-source --rest-server --api <api_name>
        ```
        Where `<api_name>` is the API name defined in `pyproject.yml`.

#### Phase 2: Implementation of API Controllers with Dummy Logic

3.  **Implement API Controllers**:
    *   Create or modify the API controller class in `amigafwk_baseproject/infrastructure/rest/controllers/<api_impl>.py`.
    *   This class must inherit from the automatically generated API base class (e.g., `BaseUserApi` from the `<api_name>.apis.<api_name>_base` module).
    *   Implement each controller method defined in the OpenAPI specification.
    *   Within each method, directly generate and return dummy or mocked data that complies with the expected response schema (generated Pydantic models). No use cases will be created, nor will other layers be interacted with.
    *   Handle basic errors and validations if strictly necessary at the controller level, although most input data validations will be managed by FastAPI from the models.
    *   **🚨 CRITICAL LINE LENGTH DIRECTIVE 🚨**: Throughout the implementation of this step, it is **IMPERATIVE AND THE DEVELOPER'S RESPONSIBILITY** to ensure that all new or modified code strictly adheres to the maximum line length established in `pyproject.toml`. The final validation with `poetry run verify` (Step 6) will fail if this directive is not met.

#### Phase 3: Server Configuration and Integration

4.  **Configure the Server**:
    *   Update the `amigafwk_baseproject/__main__.py` file to include the new API's router.
    *   Instantiate the API controller implementation (e.g., `UserApiImpl()`). Complex dependency injections will not be required as the logic is in the controller itself.
    *   Assign the controller instance to the `api_impl` of the generated router (e.g., `user_api.router.api_impl = user_api_impl`).
    *   Add the router to the `RestService` in the `AmigaServer` configuration.
    *   Verify security configuration if applicable.
    *   **🚨 CRITICAL LINE LENGTH DIRECTIVE 🚨**: When modifying `__main__.py` and other configuration files, it is **IMPERATIVE AND THE DEVELOPER'S RESPONSIBILITY** to ensure that all code strictly adheres to the maximum line length. The final validation with `poetry run verify` (Step 6) will fail if not complied with.

#### Phase 4: Testing and Validation

5.  **Create Integration Tests**:
    *   Implement integration tests for the new endpoints in the `tests/integration/` directory.
    *   These tests must verify that the endpoints return the expected dummy responses and correct status codes.
    *   **🚨 CRITICAL LINE LENGTH DIRECTIVE 🚨**: When writing tests, it is **IMPERATIVE AND THE DEVELOPER'S RESPONSIBILITY** to ensure that all test code strictly adheres to the maximum line length. The final validation with `poetry run verify` (Step 6) will fail if not complied with.

6.  **Validate Implementation and Run Tests**:
    *   Run project validations and tests:
        ```bash
        poetry run verify  # 🚨 **ABSOLUTELY CRITICAL**: This command MUST finish SUCCESSFULLY. ANY ERROR HERE PREVENTS CONTINUATION. 🚨
        poetry run test-integration  # Run integration tests
        poetry run app-start # (Optional) Start server for manual testing
        ```

### Best Practices

- **🚨 TOP PRIORITY: STRICT ADHERENCE TO LINE LENGTH 🚨**: It is **ABSOLUTELY CRUCIAL** to ensure that **ALL** code (both automatically generated by tools and manually implemented) respects **WITHOUT EXCEPTION** the maximum line length configured in `pyproject.toml`.
    - If automatically generated code exceeds this length, **IT MUST BE MANUALLY ADJUSTED** or configuration options in the generation tool must be sought to control line length.
    - This compliance will be rigorously verified by the `poetry run verify` command. **PROCEEDING IS NOT POSSIBLE IF THERE ARE LINE LENGTH ERRORS.** Failure to comply with this rule is grounds for immediate failure in project validations.
- Do not modify automatically generated files.
- Follow the established hexagonal architecture.
- Use AMIGA framework dependency injection.
- Implement consistent error handling.
- Document endpoints according to OpenAPI specification.
- Validate contracts automatically.
- Follow project naming patterns.
- **Ignore generated code in Ruff**: Add the generated API module directory (e.g., `<api_name>/`) to Ruff's `extend-exclude` or `exclude` configuration in `pyproject.toml` to avoid linting errors in code not directly managed.

### Example Command

```bash
# Generate server code
poetry run generate-source --rest-server --api <api_name>

# Run validations
poetry run verify  # 🚨 **ABSOLUTELY CRITICAL**: This command MUST finish SUCCESSFULLY. ANY ERROR HERE PREVENTS CONTINUATION. 🚨
poetry run test-integration # Run integration tests

# Start server
poetry run app-start
```

## Important Rules

1.  **ALWAYS** request the API dependency from the user before any implementation.
2.  **ALWAYS** follow the API-First approach.
3.  **NEVER** modify automatically generated files.
4.  **ALWAYS** maintain layer separation in hexagonal architecture.
5.  **ALWAYS** implement tests for new endpoints.
6.  **ALWAYS** validate against the OpenAPI specification before deploying.
7.  **NEVER** assume or invent API dependency names.
8.  **MANDATORY AND CRITICAL LINE LENGTH VERIFICATION**: The `poetry run verify` command MUST be executed and finish WITHOUT ERRORS before any attempt to start the application or deploy. This includes, as a **priority**, line length validation. It is an UNAVOIDABLE step.

## Example of Complete Dummy Implementation

### 1. Configuration in pyproject.yml

```yaml
amiga:
  ci:
    source_generator:
      rest:
        server:
          userAPI:
            api_module: itx_api_example_user_api_rest_stable
            # api_path is determined by STRICTLY FOLLOWING the steps detailed in Phase 1, point 1.
            # NEVER infer or assume this value. The only valid method is to read it from the dependency's metadata.yml.
            # Example of steps (summarized):
            # 1. Locate venv dir.
            # 2. Navigate to dependency folder (itx_api_example_user_api_rest_stable).
            # 3. Read metadata.yml.
            # 4. Use value of 'definition' field (e.g., apis/user_api.yaml).
```

### 2. Code Generation

```bash
poetry run generate-source --rest-server --api userAPI
```

### 3. Controller Implementation (with Direct Dummy Logic)

```python
# amigafwk_baseproject/infrastructure/rest/controllers/user_api_impl.py
from userAPI.apis.user_api_base import BaseUserApi # Import the generated base
from amiga.authentication import User as AuthUser # For authentication, if needed
from userAPI.models.user_response import UserResponse # Generated response model
from userAPI.models.user_creation_request import UserCreationRequest # Generated request model (example)
from userAPI.models.user_list_response import UserListResponse # List model (example)
from fastapi import HTTPException
import uuid # To generate dummy IDs

class UserApiImpl(BaseUserApi):
    # No __init__ with dependency injection needed for simple dummy logic

    async def get_user(
        self,
        authenticated_user: AuthUser, # Authentication parameter (if in spec)
        user_id: str,
    ) -> UserResponse:
        # Dummy logic directly in the controller
        if user_id == "nonexistent":
            raise HTTPException(status_code=404, detail="User not found (dummy)")
        
        # Return a dummy user
        return UserResponse(
            id=user_id,
            name=f"Dummy User {user_id}",
            email=f"dummy.{user_id}@example.com",
            active=True
        )

    async def create_user(
        self,
        authenticated_user: AuthUser,
        user_creation_request: UserCreationRequest, # Pydantic model for the request body
    ) -> UserResponse:
        # Dummy logic to create a user
        new_user_id = str(uuid.uuid4())
        return UserResponse(
            id=new_user_id,
            name=user_creation_request.name, # Use data from request if possible
            email=user_creation_request.email,
            active=True # Default value
        )

    async def list_users(
        self,
        authenticated_user: AuthUser,
        limit: int = 10, # Query parameter with default value
        offset: int = 0
    ) -> UserListResponse:
        # Dummy logic to list users
        dummy_users = []
        for i in range(limit):
            user_id = f"dummy-list-{offset + i + 1}"
            dummy_users.append(
                UserResponse(
                    id=user_id,
                    name=f"Listed User {offset + i + 1}",
                    email=f"list.{offset+i+1}@example.com",
                    active=(i % 2 == 0) # Alternate active/inactive
                )
            )
        return UserListResponse(users=dummy_users, total=100) # dummy total

    # Implement other API methods here with similar dummy logic...

```

### 4. Dependency Configuration (Simplified)

A complex `dependencies.py` file is not required if controllers have no external dependencies (use cases, repositories). Instantiation will be direct in `__main__.py`. If any simple configuration were needed (e.g., an HTTP client for another API), it could be managed here or directly in the controller if very basic.

### 5. Integration in main.py

```python
# amigafwk_baseproject/__main__.py
from amiga.servers.amigaserver import AmigaServer
from amiga.servers.rest.rest_service import RestService
# Import the controller implementation directly
from amigafwk_baseproject.infrastructure.rest.controllers.user_api_impl import UserApiImpl 
from userAPI.apis import user_api # Generated router

def main():
    # Create direct instance of the controller (no complex dependencies)
    user_api_impl = UserApiImpl() 
    
    # Configure the router with the implementation
    user_api.router.api_impl = user_api_impl
    
    amiga_server = AmigaServer()
    amiga_server.add_service(RestService([user_api.router]))
    amiga_server.launch()

if __name__ == "__main__":
    main()
```

## Features of Dummy Implementation (Controllers)

### Static Data in Controllers

-   **Predefined responses**: Controller methods return hardcoded dummy data.
-   **Examples**:
    -   `get_user` returns a specific user or a 404 if the ID is "nonexistent".
    -   `create_user` generates a new ID and returns a user with data from the request.
    -   `list_users` returns a paginated list of dummy users.
-   **No persistence**: Data is not stored or changed between calls (unless internal dummy logic simulates it very basically).
-   **Validation by models**: Input/output validations are based on generated Pydantic models and managed by FastAPI.

### Advantages of this Simplified Implementation

1.  **Speed of implementation**: Allows having functional endpoints very quickly.
2.  **Focus on the contract**: Ideal for testing the API contract (endpoints, request/response) without the complexity of internal layers.
3.  **Ease of integration testing**: Integration tests can directly verify the dummy responses from controllers.
4.  **Basis for incremental development**: Serves as a functional skeleton on which application and domain layers can be built later if necessary.

### Typical Usage

```bash
# Start the server with dummy implementation
poetry run app-start

# Test endpoints
curl http://localhost:8000/users/1
curl http://localhost:8000/users/999  # Automatically created
