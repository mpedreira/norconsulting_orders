# Amiga Python Framework Version Updater

Hello, I need your assistance to execute the update of the Amiga Python framework version in one of our projects. Please follow these steps and provide a detailed report:

## Objective
Plan and execute the update of the Amiga Python framework from its current version in the project to the latest stable version available.

## Steps to Follow

### 1. Identification of Current Version
* Access the `code/pyproject.toml` file of the project.
* Locate the `[tool.poetry.dependencies]` section.
* Find the line for `fwk-amigapython` (or a similar name for the Amiga Python framework).
* Extract and note the current version of the Amiga Python framework being used by the project. Refer to this as CURRENT_VERSION.

### 2. Identification of Latest Stable Version
* Use the `python_search` tool with queries such as "latest Amiga Python framework version", "Amiga Python release notes", or similar.
* Review the results to identify the latest stable and officially recommended version of the Amiga Python framework. Refer to this as LATEST_VERSION.
* The main page for migration guides is often found at a URL similar to `https://amiga-python.docs.inditex.dev/fwkamgpy/latest/additional-information/migration-guides.html`.

### 3. Analysis of Migration Guides and Changes
* Determine the version range to cover (from CURRENT_VERSION to LATEST_VERSION).
* Use `python_search` to find official migration guides and release notes for all intermediate versions and the LATEST_VERSION. Useful queries might be:
   * "Amiga Python migration guide from version X.Y.Z to A.B.C"
   * "Amiga Python X.Y.Z release notes"
   * "Amiga Python automated migration tool"
* For each relevant version in the update path, review the documentation and summarize:
   * Breaking Changes: Any modifications that require changes to existing code to maintain functionality.
   * Deprecated Features: Components or APIs that have been marked as deprecated and should ideally be replaced.
   * New Features and Improvements: New or improved features that could benefit the project.
   * Automated Migration Tool (`amigapythonupdater`): Check if the migration for a specific version range can be automated. **Note that this tool is primarily used for major version updates (e.g., from 1.x.x to 2.x.x) and may not be necessary for minor or patch updates.** Note the command to run it (e.g., `python -m amigapythonupdater --from <FROM_VERSION> --to <TO_VERSION> --path .`).
   * Prerequisites: Changes in environment requirements (e.g., Python version, `amigapythonci` library version). For example, migrating to Amiga Python 2.0.0 requires Python 3.11 and `amigapythonci` 2.0.0+.
   * Manual Steps: Identify any changes that the automated tool does not cover and require manual intervention (e.g., resolving `TODO` comments, API regeneration, `poetry update`).

### 4. Elaboration of Proposed Update Plan
* Based on the information collected, present an update plan that includes:
   * Summary: CURRENT_VERSION of the project and LATEST_VERSION to which it will be updated.
   * Migration Path: If it's necessary to go through intermediate versions, indicate this with justification based on the documentation.
   * Estimated Impact: A summary of the main changes to be made (automatic and manual).
      * Detailed Steps for the Update:
        * **Version Pinning Note**: Throughout this process, when updating the `fwk-amigapython` version in `pyproject.toml`, ensure the version is specified using the tilde `~` prefix (e.g., `~X.Y.Z`) to restrict updates to patch versions only, instead of the caret `^` prefix.
      1. Create a specific branch for the migration and backup the initial state.
      2. **Pre-Update Validation**: Before making any version changes, ensure the current project state is stable:
         * Execute unit tests: `poetry run test`
         * Execute integration tests: `poetry run test-integration`
         * Run project validation: `poetry run verify`
         * Start the application: `poetry run dev-start`
         * Verify application startup and basic functionality (e.g., health check)
         * **IMPORTANT**: If any of these validations fail, the update process must be stopped and the issues resolved before proceeding with the framework update.
      3. **Intermediate Update (If Major Version Change)**:
         * **Condition**: This step is necessary if the major version of `CURRENT_VERSION` (e.g., `1`.x.x) is different from the major version of `LATEST_VERSION` (e.g., `2`.x.x).
         * If a major version change is detected:
            * Identify the latest minor/patch version within the `CURRENT_VERSION`'s major series (let's call this `LAST_MINOR_OF_CURRENT_MAJOR`). This might require searching Amiga Python documentation or release notes.
               * Update `code/pyproject.toml` to set `fwk-amigapython` to `~LAST_MINOR_OF_CURRENT_MAJOR` (respecting the Version Pinning Note, e.g., if `LAST_MINOR_OF_CURRENT_MAJOR` is 1.5.0, set it to `~1.5.0`).
            * Run `poetry update` in the `code` directory.
            * Execute tests: `poetry run test` and `poetry run test-integration`.
            * Start the application: `poetry run dev-start`.
            * Verify application startup and basic functionality (e.g., health check).
            * Run `poetry run verify` for formatting.
            * Commit these changes. The new `CURRENT_VERSION` for subsequent steps becomes `LAST_MINOR_OF_CURRENT_MAJOR`.
      4. **Install/Update the Migration Tool (if a major version update is required for LATEST_VERSION)**:
         * **Condition**: This step is necessary only if the major version of the (potentially updated) `CURRENT_VERSION` is different from the major version of `LATEST_VERSION`.
         * If a major version update to `LATEST_VERSION` is needed:
             * Run: `pip install amigapythonupdater`
      5. **Execute the Migration Tool (if installed in the previous step for a major version update to LATEST_VERSION)**:
         * **Condition**: This step is only performed if the Migration Tool was installed in Step 4.
         * Run the appropriate command, for example: `python -m amigapythonupdater --from <CURRENT_VERSION_AFTER_INTERMEDIATE_UPDATE_IF_ANY> --to <LATEST_VERSION> --path ./code` (adjust path if necessary).
         * If the tool execution fails or you can't capture its output, instruct the user to run the command directly in their terminal.
            * Verify the `fwk-amigapython` version in `pyproject.toml` has been updated by the tool.
            * **Adjust Version Format**: If the migration tool updated the version to use a caret (`^`) or no prefix, manually change it to use a tilde (`~`) prefix (e.g., change `^2.0.0` or `2.0.0` to `~2.0.0`).
      6. **Post-Migration Steps (Automated, after reaching LATEST_VERSION)**:
         * **Update Environment**: Run `poetry update` in the `code` directory to apply changes from `pyproject.toml` and update dependencies to `LATEST_VERSION`.
         * **Regenerate APIs**: If migrating to a version that introduces changes like Pydantic v2 (e.g., Amiga Python 2.0.0), API definitions may need to be regenerated. Refer to `amiga-python-ci` documentation for instructions.
         * **Resolve TODO Comments**: The migration tool may leave `TODO[FWK-AMIGAPYTHON: ...]` comments in the code for changes requiring manual review. Address each of these.
         * **Review Mandatory Migration Sections**: Check specific migration guides for any "Mandatory Migration" sections (e.g., changes to `AmigaStartup` in functions for version 2.0.0).
      7. List other anticipated manual changes based on migration guides, organized by modules or components (for the final jump to `LATEST_VERSION`).
      8. Recommended commands post-final-update (after reaching `LATEST_VERSION`):
         * `poetry install` (to ensure all dependencies are correctly installed).
         * `poetry run test` (for unit tests).
         * `poetry run test-integration` (for integration tests).
         * `poetry run dev-start` (to start the application, as per Amiga Python rules).
         * Verify that the application starts correctly and responds to basic requests (e.g., health check endpoint).
         * `poetry run verify` (as the final step for formatting, this also runs unit tests again but ensures formatting is last).
      9. Staged testing strategy, starting with core modules and expanding to integration tests.
   * Common Issues Handling: List of possible errors and their solutions based on documentation (e.g., deployment issues related to `AMIGA_CONFIG_FILE` with Sentinel Templates updates).
   * Additional Considerations: Include recommendations on process documentation, communication with dependent teams, and deployment planning. Also, consider Python version migrations as per `https://amiga-python.docs.inditex.dev/fwkamgpy/latest/additional-information/migrate-to-latest-supported-python.html`.

* Please present the information in a clear and structured manner. Once the user accepts it, execute the plan.

### 5. Plan Execution
* Implement the appropriate changes following the approved plan.

## Specific Considerations

### Configuration Files
* Review configuration files (e.g., `application.yml`, `config.yml`, `.env`) in the project (typically under `code/` or `code/resources/`) to identify properties that may have been renamed, removed, or require new values in the new framework version.

### Build/Dependency Failures
* If you encounter `poetry` errors or build failures after updating, first check the specific dependencies or modules that failed. Look in the migration guides for changes related to those components or dependencies. Ensure Python version compatibility.

### Testing Approach
* Run tests by modules or specific test files if possible, starting with unit tests, before performing a full run of all tests (`poetry run test`).

### Documentation
* Document the reasons behind any configuration decisions or solutions applied during the migration process.

### Backup and Version Control
* Create intermediate checkpoint commits during the migration process to facilitate problem identification and rollback if necessary.

### Commit Guidelines: Conventional Commits

Cuando realices commits durante la migración, **sigue la convención Conventional Commits**. Usa el tipo apropiado según el cambio realizado. Tipos relevantes para cambios en API o UI:

- **feat**: Commits que añaden, ajustan o eliminan una nueva funcionalidad en la API o UI
- **fix**: Commits que corrigen un bug de API o UI de un commit feat anterior
- **refactor**: Commits que reescriben o reestructuran código sin alterar el comportamiento de la API o UI
- **perf**: Commits de tipo especial de refactor que mejoran específicamente el rendimiento
- **style**: Commits que abordan el estilo del código (espacios, formato, punto y coma) y no afectan el comportamiento
- **test**: Commits que añaden tests faltantes o corrigen existentes
- **docs**: Commits que afectan exclusivamente a la documentación
- **build**: Commits que afectan herramientas de build, dependencias, versión del proyecto, pipelines CI/CD, ...
- **ops**: Commits que afectan componentes operativos como infraestructura, despliegue, backup, recuperación, ...
- **chore**: Commits misceláneos, por ejemplo, modificar .gitignore, ...