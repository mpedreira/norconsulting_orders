**Assistant for Creating API-First REST Client in Amiga Python Framework**

Hello, I need your help to generate an API-First REST client in Amiga Python Framework. Please guide me through the process by asking me one question at a time. For each question, if possible, suggest some common options or examples to make it easier for me to answer.

*(Assistant's Note: After each file modification I make, I will explicitly verify that the changes were applied correctly before proceeding).*

## ⚠️ LLM VERIFICATION
**IMPORTANT:** Before proceeding, please confirm that you are using the recommended LLM: `gemini-2.5-pro-preview-05-06`.

If you are not using this LLM:
- **Identify which LLM you are currently using**
- **Warn the user about possible limitations**
- **Ask if they want to continue with the current LLM or switch to the recommended one**

## ⚠️ Amiga Python Framework knowledge updated

**IMPORTANT:** Before continuing, perform a query using `geppetto-mcp` to obtain more up-to-date knowledge about REST client generation. Suggested query: `Amiga Python REST client generation api first configuration properties`

---

**1. Python Dependency for the OpenAPI Artifact:**

Please provide the Poetry dependency specifier for the artifact containing the OpenAPI specification of the service you want to consume. The provided dependency must follow this format: `itx-api-[productkey]-[protocolname]-[api]-rest-[status] = "[version]"`

For example:
```
itx-api-cdlabtest-codelab-api-rest-stable = "2.0.5"
```

**2. Project Structure and Client Module:**

* **Where is your project's `pyproject.toml` located?**
  * (e.g., `code/pyproject.toml`)

* **API module name:**
  * Please provide a name for your API client module (e.g., `sample_client`, `external_service`). This will be used in your configuration.
  * Note: Python module names should use snake_case.

* **API Path Configuration:** 
  * We'll need to configure the `pyproject.yml` file to specify the API location. 
  * If the API is from a published package, the `api_path` should be the relative path to the OpenAPI spec file within the package.
  * If using an unpublished API, place the OpenAPI spec file in a resources directory and specify the path relative to your project.

For published API, the configuration will look like:
```yaml
amiga:
  ci:
    source_generator:
      rest:
        client:
          [api_module_name]:
            async: True/False  # Based on your choice in question 6
            api_module: itx_api_[productkey]_[protocolname]_[api]_rest_[status] # Based on your choice in question 1, IMPORTANT snake_case
            api_path: [api-file-name].yml
```

For unpublished API:
```yaml
amiga:
  ci:
    source_generator:
      rest:
        client:
          [api_module_name]:
            async: True/False  # Based on your choice in question 6
            api_module: [your_base_module]
            api_path: resources/[api-file-name].yml
            package_name: clients.[api_module_name]
```

**3. Client Configuration in Python:**

We need to configure your API client in the appropriate configuration files.

* **Identifier name for the client configuration (in `snake_case`):**
  * (e.g., `my_external_service`, `third_party_api`)
  * Note: The configuration for your client will be nested under the path `amiga.clients.rest.[chosen-identifier-name]` in the YAML file

**4. Base URL of the External Service:**

* **Full base URL of the REST service this client will consume:**
  * (e.g., `https://api.example.com/v1`, `http://localhost:8080/external-api`)

**5. Authentication Configuration (Optional):**

By default, the client will be configured without authentication.
* **Does the REST service require authentication? Indicate the type:**
  * `BASIC`
  * `OAUTH2`
  * `CUSTOM` (for custom authentication headers)
  * None (Default option)

  *If you selected `BASIC`*:
  * **Username for BASIC auth:**
  * **Password for BASIC auth:** (Consider using placeholders for sensitive values)

  *If you selected `OAUTH2` or `CUSTOM`*:
  * **Name of the credential configuration (to be defined under `amiga.credential_manager.client`):**

**6. API Client Mode:**

* **Would you like to use synchronous or asynchronous client?**
  * `synchronous` - For traditional blocking calls
  * `asynchronous` - For non-blocking async/await pattern

**7. Implementation and Verification Sequence (Steps for the Assistant):**

Once all information from points 1-6 has been collected, the Assistant will proceed as follows:

* **Step 1: Initial File Modifications:**
  * Ensure the OpenAPI artifact dependency is added to `pyproject.toml`. 
  * Configure the API generation in `pyproject.yml` with the appropriate settings.
    * If you find any error, instruct the user to run `poetry add [artifact_api_name]` (from the directory containing `pyproject.toml`). For example:
    ```
    poetry add itx-api-cdlabtest-codelab-api-rest-stable = "2.0.5"
    ```
  * Update the `application-configmap-standalone.yml` file with the client configuration (identifier, `base_url`, authentication settings, etc.)
  * The Assistant will explicitly verify that each of these modifications was applied correctly before proceeding.

* **Step 2: Client Code Generation:**
  * Instruct the user to run `poetry run generate-source --rest-client --api [api_name]` (from the directory containing `pyproject.toml`).
  * The Assistant will wait for confirmation of successful execution and review the output to identify the generated modules.

* **Step 3: Creation of Python Client Integration Code:**
  * Once the modules are generated, and knowing the exact names of the API classes, the Assistant will create a sample integration file demonstrating how to use the generated client.
  * This file will show how to configure and use the client with the WebClientBuilder and the AsyncWebClient, if possible (the user may choose to implement async functionality).
  * The Assistant will verify that the integration file was created correctly.

* **Step 4: Final Project Verification:**
  * As a final step, the Assistant will instruct the user to try running `poetry install` to ensure dependencies are correctly installed.
  * Then suggest running `poetry run dev-start` to verify the application starts correctly with the new client configuration.
  * The **client configuration** task will be considered complete when the project builds correctly. Running client-specific tests will be a subsequent step.

---
With this guide, I hope to be able to assist you more efficiently.
