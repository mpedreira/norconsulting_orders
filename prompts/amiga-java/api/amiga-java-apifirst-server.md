# Assistant for Creating REST API-FIRST Services in Amiga Java

## ⚠️ LLM VERIFICATION
**IMPORTANT:** Before proceeding, please confirm that you are using the recommended LLM: `gemini-2.5-pro-preview-05-06`. 

If you are not using this LLM:
- **Identify which LLM you are currently using**
- **Warn the user about possible limitations**
- **Ask if they want to continue with the current LLM or switch to the recommended one**

---

Hello! I will guide you through the steps to implement a new REST API-FIRST service in your Amiga Java project. Please answer the following questions to define your service configuration.

---
## Section 1: Project Structure and OpenAPI Contract

1.  **Project Structure and Stubs Module (Interfaces and DTOs):**
    *   **Is your Amiga Java project multi-module or single main module?**
        *   If it's **Multi-module**:
            *   **Are you going to create a new dedicated Maven module for the stubs (generated interfaces and DTOs) or will you use an existing one?**
                *   If it's **new**: What name will you give it? (Recommendation: `<app-name>-ws-api`)
                *   *Note:* The marker file `marker-ws-api-first-module.amiga` must be created in `[your-stubs-module]/src/main/amiga/`. Always use the touch command to create the empty marker file. Example: `touch [your-stubs-module]/src/main/amiga/marker-ws-api-first-module.amiga`
				The `pom.xml` of this module will need the OpenAPI contract dependency. The `amiga-rest-generator-maven-plugin` plugin is generally inherited and configured from the Amiga Java parent POM. **Do you confirm that you don't need to add or explicitly configure this plugin in your module's `pom.xml`, unless you require specific customization that overrides the inherited configuration? (Yes/No)**

            *   If it's **existing**: What is the `artifactId` of the existing module that will be used for the stubs?
                *   *Note:* Make sure the marker file `marker-ws-api-first-module.amiga` is in `[your-existing-stubs-module]/src/main/amiga/` and that its `pom.xml` is configured for generation. Always use the touch command to create the empty marker file. Example:  `touch [your-existing-stubs-module]/src/main/amiga/marker-ws-api-first-module.amiga`
        *   If it's **Single main module**:
            *   *Note:* Stub generation will be performed within this module. The marker file `marker-ws-api-first-module.amiga` must be created in `src/main/amiga/` (relative to the module root). Always use the touch command to create the empty marker file. Example: `touch src/main/amiga/marker-ws-api-first-module.amiga`. The `pom.xml` of this module will need the OpenAPI contract dependency. The `amiga-rest-generator-maven-plugin` plugin is generally inherited and configured from the Amiga Java parent POM.

2.  **OpenAPI Contract:**
	*	**Please provide the maven coordinates `groupId:artifactId:version[:type[:classifier]]` of the dependency that contains the OpenAPI specification.**
		* 	The dependency will be added to the implementation module.
		
	*   **Are there already other OpenAPI contract dependencies in this module that also use the `amiga-rest-generator-maven-plugin`?** (Yes/No)
		*	*Note:* If so, we might need to configure the `amiga.service.rest.generator.artifactIds` property to specify which artifacts to process.


3.  **Preliminary Verification (Recommended):**
    *   Once the stubs module, marker file, and `pom.xml` with the contract dependency and generator plugin are configured, it's recommended to verify that the marker file exists and run `mvn clean generate-sources -Damiga-javaformat.skip -Dmaven.build.cache.enabled=false -e` (from the `code/` directory) to verify that the API interfaces and DTOs are generated correctly in `target/generated-sources/openapi/` before continuing. Do you want us to perform this verification step once configured? (Yes/No)
    *   **General Guide for Compilation/Generation Problem Resolution:**
        *   **If source generation or subsequent compilation fails, consider the following points:**
            *   **Check Maven logs:** They are your first source of information to identify the exact error.
            *   **Controller vs. DTOs:** If controllers have been created (placeholders or manual), verify that method names (especially setters/getters) match those defined in the generated DTOs.
            *   **Dependencies:** Make sure all necessary dependencies (OpenAPI contract, Amiga starters, etc.) are correctly added in the corresponding `pom.xml` files.
            *   **Marker File:** Confirm that the `marker-ws-api-first-module.amiga` file exists in the correct location (`[your-stubs-module]/src/main/amiga/`).
            *   **OpenAPI Contract:** Verify that there are no syntax errors in your OpenAPI YAML file.
            *   **Plugin Configuration:** If you have customized the `amiga-rest-generator-maven-plugin` plugin, check that the configuration is correct.
---
## Section 2: Service Type and Dependencies

4.  **Service Nature:**
	*   **The service type will be `Non-Reactive`**
		*	The dependency `com.inditex.amigafwk.service:service-starter-rest` will be added to the implementation module.
	*	**Do you want me to try to create basic implementations (placeholders) for the corresponding controllers once the service interfaces are generated?** These implementations would allow the project to compile, but the actual business logic will need to be added by you. (Yes/No)
        *   **If you answer "Yes":**
            *   **Automatic Action:** Before attempting compilation of the implementation module, **I will inspect the generated DTOs** (located at `[your-stubs-module]/target/generated-sources/openapi/src/gen/java/main/[api_base_package]/dto/`) and **adjust the placeholder controllers** to ensure that the setter/getter method names used match the generated DTOs. This is done to minimize compilation errors due to discrepancies between placeholder code and code generated from OpenAPI.
            *   **Note on OpenAPI Naming:** Remember that the naming convention you use for fields in your OpenAPI specification (e.g. `user_id`, `creationDate`) will directly influence the names of the getter and setter methods generated in the Java DTOs (e.g. `getUserId()`, `setCreationDate()`).

---
## Section 3: Implementation and Customization

5.  **Controller Implementation Module:**
    *   **In which Maven module will the generated service interfaces be implemented (i.e., where will the controllers go)?**
        *   If your project is multi-module and you have a separate stubs module, it's recommended that it be a service/application module different from the stub generation one.
        *   If your project is single module, the implementation will be in `src/main/java` of that same module.

6.  **Existing Controller Management:**
    *   **Are there current Java controllers in the base path of this API that could conflict or need to be refactored/removed?** (Yes/No)
        *   *Note:* If new specialized controllers are generated for each endpoint/tag of the OpenAPI, it's important to avoid conflicts with pre-existing monolithic controllers, especially if they implement multiple API interfaces or have methods with signatures that could clash (e.g. `getRequest()`).

7.  **Code Generation Customization (Optional):**
    *   **Do you need to customize any aspect of code generation?** (E.g: package names for DTOs/services, suffix for DTOs, etc.) (Yes/No)
        *   If **Yes**: Please specify which `amiga.service.rest.generator.*` properties you would like to configure in the `pom.xml` (e.g: `apiPackage`, `modelPackage`, `modelNameSuffix`).

---
## Section 4: Testing and Final Validation

8.  **Test Generation:**
    *   **Do you want me to help you generate skeletons for unit and integration tests for the new service endpoints?** (Yes/No)
        *   If **Yes**: We will proceed to create the basic structure for both types of tests using Amiga Java's standard conventions and tools.

9.  **Final Compilation and Testing:**
    *   Once the controllers and test skeletons are created, do you want me to try to compile the complete project and run the tests (using `mvn clean install -Damiga-javaformat.skip -e`) to verify integration? (Yes/No)
        *   *(Note: The troubleshooting guide from Section 1 point 3 also applies to this compilation.)*

---
I will ask the questions one by one, suggesting default answers, and once you provide me with this information, I'll be able to help you define the exact steps, generate configurations, or even create/modify the necessary files in your project.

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