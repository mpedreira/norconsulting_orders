**Assistant for Creating API-First (Non-Reactive) REST Client in Amiga Java Framework**

Hello, I need your help to generate an API-First (Non-Reactive) REST client in Amiga Java Framework. Please guide me through the process by asking me one question at a time. For each question, if possible, suggest some common options or examples to make it easier for me to answer.

*(Assistant's Note: After each file modification I make, I will explicitly verify that the changes were applied correctly before proceeding).*

## ⚠️ LLM VERIFICATION
**IMPORTANT:** Before proceeding, please confirm that you are using the recommended LLM: `gemini-2.5-pro-preview-05-06`.

If you are not using this LLM:
- **Identify which LLM you are currently using**
- **Warn the user about possible limitations**
- **Ask if they want to continue with the current LLM or switch to the recommended one**

## ⚠️ Amiga Java Framework knowledge updated

**IMPORTANT:** Before continuing, perform a query using `java_search` to obtain more up-to-date knowledge about non-reactive REST client generation. Suggested query: `Rest client generation api first non reactive configuration properties`

---

**1. Maven Coordinates of the OpenAPI Artifact:**

Please provide the Maven coordinates of the artifact containing the OpenAPI specification of the service you want to consume. The provided coordinates must follow this format: `groupId:artifactId:version[:type[:classifier]]`

**2. Project Structure and Client Module:**

*   **Is your project multi-module or single-module?**
    *   `MULTIMODULE` (A new Maven module will be created for the REST client)
    *   `SINGLEMODULE` (The REST client will be configured in the existing Maven module)

*   **If you selected `MULTIMODULE`:**
    *   **Name for the new client module (artifactId):** (e.g., `my-service-client`, `external-name-client`)

*   **`artifactId` of your main module (if `SINGLEMODULE`) or the new client module (if `MULTIMODULE`):** (e.g., `my-application` or `my-service-client`). *(If it's an existing single-module project and you prefer, I can try to extract this information from the main `pom.xml` file).*

    *With this information, the following Java packages are proposed for the generated code. **Important note on package structure:** By default, Amiga Java Framework generates client packages under the structure `${project.groupId}.rest.client.[api/dto/invoker]`. If you want the custom structure listed below (based on the client module's `artifactId`), we will need to ensure the corresponding Maven properties (`amiga.common.rest.generator.api.package`, etc.) are added to the `pom.xml` to override the default values. Do you agree to proceed with the custom structure and the necessary POM configuration, or do you prefer to use Amiga's default structure?*
    *   *Custom API Package:* `[project-groupId].[client-module-artifactId].client.api`
    *   *Custom DTO (Model) Package:* `[project-groupId].[client-module-artifactId].client.dto`
    *   *Custom Invoker Package:* `[project-groupId].[client-module-artifactId].client.invoker`
    *(Note: Package names should not contain any hyphens).*
    *Do you agree with the package structure (and possible additional POM configuration if custom) or do you prefer to specify it manually/use the default without additional POM configuration?*

*	**Marker file:** For the REST client class generation plugin to run automatically, the marker file must exist: `[your-module]/src/main/amiga/marker-ws-api-first-client-module.amiga`. Always generate the marker file using the touch command. Example: `touch [your-module]/src/main/amiga/marker-ws-api-first-client-module.amiga`. Do not use the `write_to_file` tool to generate this file.

**3. Client Configuration in `application.yml`:**

We need a unique identifier for this client's configuration in your properties files (e.g., `application.yml`).
*   **Identifier name for the client configuration (in `kebab-case`):** (e.g., `my-external-service`, `third-party-api`) (Note: The configuration for your client with identifier `[chosen-identifier-name]` will be nested directly under the path `amiga.common.rest.client.[chosen-identifier-name]` in the YAML file)

**4. Base URL of the External Service:**

*   **Full base URL of the REST service this client will consume:** (e.g., `https://api.example.com/v1`, `http://localhost:8080/external-api`)

**5. Authentication Configuration (Optional):**

By default, the client will be configured without authentication (`NONE`).
*   **Does the REST service require authentication? Indicate the type:**
    *   `NONE` (Default option)
    *   `BASIC`
    *   `OAUTH2-CLIENT-CREDENTIALS`

    *If you selected `BASIC`*:
    *   **Username for BASIC auth:**
    *   **Password for BASIC auth:** (Consider using placeholders or Vault references for sensitive values)

    *If you selected `OAUTH2-CLIENT-CREDENTIALS`*:
    *   **Name of the OAuth2 client configuration (previously defined under `amiga.common.oauth2-client.clients`):**

**6. Names for Spring Beans:**

For Spring integration, some beans will be generated.
*   **Name for the main `RestClient` bean (in `camelCase`):** (e.g., `myServiceRestClient`, `externalApiRestClient`). This name will be used in the `@AmigaRestClient` annotation and as a qualifier (`@Qualifier`).
    *(CRITICAL Note for the Assistant: The generated API class(es) (e.g., DefaultApi or [Tag]Api if the OpenAPI uses tags) and the ApiClient class will also need beans. **DO NOT attempt to create the Java configuration file for these beans, not even as a skeleton, until AFTER the `mvn generate-sources` command has completed successfully** and the generated classes are available and their exact names confirmed. At that point, you will create the complete configuration class).*

**7. Implementation and Verification Sequence (Steps for the Assistant):**

Once all information from points 1-6 has been collected, the Assistant will proceed as follows:

*   **Step 1: Initial File Modifications:**
    *   Modify `pom.xml` to add the OpenAPI contract dependency and the `com.inditex.amigafwk.common:common-starter-rest-client:jar` dependency (the version of the latter is managed by Amiga's BOM).
    *   Create the marker file: `[path-to-module]/src/main/amiga/marker-ws-api-first-client-module.amiga` using the `touch` command.
    *   Modify the properties file (`application.yml` or, preferably for development/local configuration, `application-standalone.yml`) with the client configuration (identifier, `base-url`, `auth-method`, credentials, etc.).
    *   The Assistant will explicitly verify that each of these modifications was applied correctly before proceeding.

*   **Step 2: Client Code Generation:**
    *   Instruct the user to run `mvn clean generate-sources -Damiga-javaformat.skip -Dmaven.build.cache.enabled=false -e` (from the `code/` directory or the corresponding module's root directory if multi-module).
    *   The Assistant will wait for confirmation of successful execution and review the output to identify the generated classes.

*   **Step 3: Creation of Java Bean Configuration:**
    *   Once the classes are generated, and knowing the exact names of the API classes (e.g., `DefaultApi.java` or `[Tag]Api.java`) and `ApiClient.java` (typically located in `target/generated-sources/openapi/src/gen/java/main/[package-groupId]/rest/client/api/` and `invoker/`), the Assistant **will create the Java configuration file** (e.g., `[ServiceName]RestClientConfig.java`) in an appropriate configuration package (e.g., `[project-groupId].[module-artifactId].config`).
    *   This file will contain the beans for the main `RestClient` (using the `@AmigaRestClient` annotation with the identifier and bean name provided in points 6 and 3 respectively), the generated `ApiClient`, and the generated API class(es).
    *   The Assistant will verify that the bean configuration file was created correctly.

*   **Step 4: Final Project Compilation:**
    *   As a final step, the Assistant will instruct the user to try compiling the entire project (e.g., `mvn clean install -Damiga-javaformat.skip -Dmaven.test.skip=true -Dmaven.build.cache.enabled=false -e` from `code/` or the project's root directory) to ensure there are no errors related to the new client configuration.
    *   The **client configuration** task will be considered complete when the project compiles correctly. Running client-specific tests will be a subsequent step.

---
With this guide, I hope to be able to assist you more efficiently.

### Commit Guidelines: Conventional Commits

When making commits during the migration, **follow the Conventional Commits convention**. Use the appropriate type according to the change made. Types relevant to API or UI changes:

- **feat**: Commits that add, adjust or remove a new feature to the API or UI
- **fix**: Commits that fix an API or UI bug of a preceded feat commit
- **refactor**: Commits that rewrite or restructure code without altering API or UI behavior
- **perf**: Commits are special type of refactor commits that specifically improve performance
- **style**: Commits that address code style (e.g., white-space, formatting, missing semi-colons) and do not affect application behavior
- **test**: Commits that add missing tests or correct existing ones
- **docs**: Commits that exclusively affect documentation
- **build**: Commits that affect build-related components such as build tools, dependencies, project version, CI/CD pipelines, ...
- **ops**: Commits that affect operational components like infrastructure, deployment, backup, recovery procedures, ...
- **chore**: Miscellaneous commits e.g. modifying .gitignore, ...
