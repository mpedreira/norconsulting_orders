# Amiga Node.js Framework Version Updater

Hello, I need your assistance to execute the update of the Amiga Node.js framework version in one of our projects. Please follow these steps and provide a detailed report, **maximizing automation at every step.**

## Objective
Plan and execute the update of the Amiga Node.js framework from its current version in the project to a target newer version (ideally the latest stable version available). This also includes updating related core Amiga Node.js packages if they are managed separately.

## Guiding Principle: Automate Aggressively
This guide outlines steps for a framework update. When executing these steps, the primary goal is to automate as much of the process as possible. This includes leveraging:
*   Standard command-line interface (CLI) tools.
*   Capabilities of package managers (`npm`, `yarn`).
*   Linters and formatters with auto-fixing capabilities.
*   **Custom scripts (shell, Node.js) developed specifically for repetitive code modifications or checks within your project.**
*   Codemod tools (e.g., `jscodeshift`) where applicable for complex, patterned code transformations.

While some degree of manual review and intervention for unique or complex issues is inevitable, a proactive automation strategy will significantly reduce effort and improve consistency.

## Steps to Follow

### 1. Identification of Current Version
* Access the `package.json` file of the project (typically in `code/package.json` or project root).
* Locate the `dependencies` or `devDependencies` section.
* Find lines for main Amiga Node.js framework packages, such as `@amiga-fwk-nodejs/all`, `@amiga-fwk-nodejs/core`, `@amiga-fwk-nodejs/tools`, etc.
* Extract and note the current version of the main Amiga Node.js framework package(s) being used by the project. Refer to this as CURRENT_VERSION. (Note: Different packages might have slightly different patch versions; identify the main version line, e.g., 7.x.x).
* If other critical, related Amiga Node.js ecosystem packages (e.g., specific `@amiga-fwk-nodejs/<module>`) are versioned independently and need focused updates, note their current versions as well (e.g., CURRENT_VERSION_MODULE_X).

### 2. Identification of Target Version (LATEST_VERSION)
* Use the `node_search` tool with queries such as "latest Amiga Node framework version", "Amiga Node release notes", or "Amiga Node documentation" to find the official documentation site.
* On the official Amiga Node.js documentation site (e.g., `https://amiga-node.docs.inditex.dev/fwk-amiganodejs/latest/`), navigate to sections like "Release Notes", "Changelog", or "Migration Guides" to identify the latest stable and officially recommended version for the main framework.
* Alternatively, if a specific target version (not necessarily the absolute latest) is desired for the main framework, identify that version.
* Refer to this as LATEST_VERSION.
* If other critical Amiga Node.js packages (from step 1) are being updated, separately identify their target versions. Refer to these as LATEST_VERSION_MODULE_X. Ensure these target versions are compatible with the LATEST_VERSION of the main framework.

### 3. Analysis of Migration Guides and Changes (from CURRENT_VERSION to LATEST_VERSION)
* Determine the version range to cover (from CURRENT_VERSION to LATEST_VERSION for the main framework).
* Use `node_search` to find official migration guides and release notes for all intermediate versions (if applicable) and the LATEST_VERSION for the main framework. Useful queries might be:
    * "Amiga Node migration guide from version X.Y.Z to A.B.C"
    * "Amiga Node X.Y.Z release notes"
    * "Amiga Node framework X.Y.Z breaking changes"
    * "Amiga Node documentation migration"
    * Specific pages like `https://amiga-node.docs.inditex.dev/fwk-amiganodejs/latest/general-info/migration-guides/` and `.../changelog.html` are key.
* **Crucially, rely on the official Amiga Node.js documentation for detailed steps.** This prompt aims to structure the process, not replicate exhaustive migration details. The official documentation is the source of truth.
* For each relevant version in the update path for the main framework (or for the direct jump if no intermediate steps are documented), review the official documentation and summarize:
    *   **Key Breaking Changes**: List any modifications that require changes to existing code. Examples:
        *   Node.js version updates (e.g., v7 requires Node 16.13, v8 requires Node 18.x).
        *   Package renaming (e.g., `amiga-services-<module>` to `@amiga-fwk-nodejs/<module>`).
        *   CLI tool renaming (e.g., `amiga-services` to `amiga-fwk-nodejs`).
        *   Changes in default service port, error response formats.
        *   API signature changes.
        *   **Automation Strategy**: Identify patterns for scripting (e.g., `sed`/`awk` for simple renames, `jscodeshift` or custom Node.js scripts for API updates).
    *   **Deprecated Features**: Identify components or APIs marked as deprecated and their recommended replacements (e.g., Babel support removal, `eslint-watch` removal).
        *   **Automation Strategy**: Scripts to find usages of deprecated features; codemods if replacements are pattern-based.
    *   **New Features and Improvements**: Note new capabilities that could benefit the project (e.g., new cache implementation, experimental Azure Blob support).
    *   **Automated Migration Tools/Codemods**: Check if any official tools or codemods (e.g., via `@amiga-fwk-nodejs/tools` or standalone scripts) are available for the specific version jump. Note the commands if available and their documented purpose.
        *   **Automation Strategy**: Integrate these tools directly into the update script/plan.
    *   **Prerequisites**: List changes in environment requirements as specified in the migration guides.
        *   Node.js version (critical).
        *   npm/yarn version.
        *   Other tooling dependencies (ESLint, Jest, Vitest, Prettier versions).
        *   CI/CD ecosystem requirements (e.g., GitHub CI/CD, IVM).
        *   **Automation Strategy**: Scripts to validate current environment against prerequisites (e.g., `node -v`, `npm -v`, check tool versions).
    *   **Manual Steps**: Identify any changes the documentation explicitly states require manual intervention by the developer.
        *   **Automation Strategy**: Even for "manual" steps, analyze if parts can be semi-automated or if checklists can be generated by scripts.
    *   **Configuration Changes**: Note any required modifications to project configuration files (e.g., `package.json` scripts, `application.yml`, `config.yml`, `platform.yml`, `image.yml`, ESLint/Prettier/Jest/Vitest configs, Dockerfiles, OpenShift templates).
        *   **Automation Strategy**: Use tools like `yq` for YAML, `jq` for JSON, or custom scripts for patterned changes. For `package.json` scripts, analyze if CLI tool renames or argument changes can be scripted.
    *   **Testing Considerations**: Highlight any specific advice on testing related to the new version.
        *   Changes in testing libraries (e.g., Jest or Vitest updates, assertion library changes).
        *   New testing utilities provided by the framework.
        *   Impact of Node.js version changes on tests (e.g., i18n date/time formats).
        *   **Automation Strategy**: Ensure test execution commands are robust. If tests fail, analyze if failures are due to common breaking changes that can be addressed by enhancing migration scripts.
    *   **Specific Analysis for other core `@amiga-fwk-nodejs/*` packages (if updated separately)**:
        *   Follow a similar analysis for each, focusing on their specific migration guides and changelogs.
        *   Determine if updates are minor/patch or major, and tailor the analysis.
        *   Prioritize automation for any changes identified.

### 4. Elaboration of Proposed Update Plan
* Based on the information collected from the official documentation, present an update plan that **prioritizes automation for each step**:
    *   **Summary**: CURRENT_VERSION of the project (and CURRENT_VERSION_MODULE_X for other core packages) and LATEST_VERSION (and LATEST_VERSION_MODULE_X) to which they will be updated.
    *   **Migration Path**: Outline the general strategy (e.g., direct update, or update through intermediate major versions if recommended by documentation). The automation strategy should account for applying changes incrementally if needed.
    *   **Automation-Centric Impact Assessment**: Detail the main changes, outlining the specific automation strategy (tool, script, command) for each. Minimize or clearly justify any steps designated as purely manual.
    *   **Detailed Steps for the Update (Execute with Automation Focus)**:
        1.  **Preparation (Automated where possible)**:
            *   Automated Branch Creation: Script branch creation if part of a larger automated workflow (e.g., `git checkout -b feature/amiga-node-vX-to-vY-migration`). (Standard manual step otherwise).
            *   Ensure the project is in a clean state (all changes committed). (Can be checked by `git status`).
            *   Backup the project or ensure version control is properly set up.
        2.  **Automated Pre-Migration Steps (as per official documentation)**:
            *   Script execution of any prerequisite tasks identified in the official migration guide (e.g., updating Node.js via `nvm use <version>` or IVM, specific package updates before the main framework update, migrating testing libraries if scriptable).
            *   Validate environment prerequisites (Node.js version, npm/yarn version) using scripts.
        3.  **Core Framework and Dependency Update (Automated via package manager and scripts)**:
            *   **Scripted `package.json` Updates**:
                *   Develop a script (e.g., Node.js script using `fs` and `JSON.parse/stringify`, or `npm version` commands if suitable, or tools like `npm-check-updates` for discovery followed by scripted application) to update main `@amiga-fwk-nodejs/*` dependencies in `package.json` to LATEST_VERSION (and LATEST_VERSION_MODULE_X for others). Ensure exact versions (e.g., "X.Y.Z") are used, not ranges ("^X.Y.Z"), unless specifically intended.
                *   The script should also update related dependencies (e.g., ESLint, Jest, Vitest, Prettier, database drivers) as specified in the migration guide for LATEST_VERSION.
                *   The script should identify and install any new required dependencies and list obsolete ones for removal.
            *   **Automated Installation**: Run `npm install` (or `yarn install`). This is inherently automated by the package manager.
            *   **Automated Removal of Obsolete Packages**: Script `npm uninstall <obsolete-package-name>` or `yarn remove <obsolete-package-name>` for packages identified as obsolete.
        4.  **Post-Migration Code & Configuration Changes (Primarily Automated/Scripted)**:
            *   **Execute Automated Code Formatting**: Run `eslint --fix` and `prettier --write .` (or project-specific glob patterns like `./code/**/*.js`) as an initial automated pass.
            *   **Execute Custom Migration Scripts/Codemods**: Run pre-developed scripts (shell, Node.js, jscodeshift) for identified repetitive code changes (package renames, API updates, etc.). This is the core of automating complex migrations.
            *   **Execute Automated Configuration Adjustments**: Run scripts (using `yq`, `jq`, custom scripts) to update project configuration files (`application.yml`, `config.yml`, `platform.yml`, `image.yml`, ESLint/Prettier/Jest/Vitest configs, etc.) according to the migration guide.
            *   **Targeted Manual Review & Refinement**: After automated changes, manually review areas flagged by scripts or known complex spots. If new repetitive patterns emerge during review, enhance existing scripts or create new ones on the fly.
        5.  **Testing and Validation (Fully Automated)**:
            *   Run linters and formatters (e.g., `npm run lint`).
            *   Execute all automated tests (`npm test` or `yarn test`). Address any failures, consulting the migration guide for known issues. Failures here indicate areas needing further correction (potentially by refining migration scripts or targeted manual fixes).
            *   Perform thorough manual testing of the application's key functionalities if automated comprehensive tests are not exhaustive.
    *   **Common Issues Handling (with Automation in Mind)**: Refer to "troubleshooting" or "known issues" sections of official migration guides. For common errors, document not just the solution, but also how to detect or fix them automatically if possible (e.g., a script to check for common misconfigurations).
    *   **Additional Considerations**:
        *   Note any project-specific complexities.
        *   **Investment in Scaffolding Scripts**: For large projects or frequent updates, investing time in building robust, project-specific migration scripts is crucial for efficiency and consistency.
        *   **Dry Runs**: Where possible, implement `--dry-run` modes in custom scripts to preview changes before applying them.
        *   Communication plans with other teams, or deployment strategies.

* Please present the information in a clear and structured manner, drawing all specific actions and details **directly from the official Amiga Node.js migration documentation** for the versions involved. Once the user accepts this structured plan (after they fill it with specifics), execute the plan.

### 5. Plan Execution
* Implement the approved, detailed plan, **executing or developing automation scripts for each applicable step.**

## Specific Considerations

### Configuration Files
* Review configuration files (e.g., `application.yml`, `config.yml`, `.env`, `platform.yml`, `image.yml`, ESLint/Prettier/Jest/Vitest configs, Dockerfiles, OpenShift templates) typically found under `code/`, `code/config/`, or project root.
* **Develop scripts (e.g., using `yq`, `jq`, or custom Node.js scripts) to automate modifications if changes follow predictable patterns.** Otherwise, manual review is needed, but aim to identify patterns that could be scripted for future runs.

### Build/Dependency Failures
* If `npm install` or the build process fails:
    *   Verify Node.js and npm/yarn versions against the LATEST_VERSION requirements (can be checked by an automated script).
    *   Double-check `package.json` for correct framework and dependency versions.
    *   Consult the official migration guide for the LATEST_VERSION for troubleshooting tips.
    *   **Script checks for common problematic dependency combinations if they are known.**

### Testing Approach
* **Crucial**: Follow any testing library migration prerequisites mentioned in the official guide for the specific version jump.
* After the update, run all tests (`npm test` or `yarn test`). Debug failures by cross-referencing with breaking changes and API updates listed in the official migration documentation.
* **Consider scripting the execution of tests by modules or specific tags if supported by the test runner, to get faster feedback during iterative script development for code modifications.**

### Documentation
* Document reasons for any non-obvious configuration changes or workarounds applied during migration.
* **Document the automation scripts developed** and the reasons behind their logic, alongside any manual steps taken. This is vital for future updates.

### Backup and Version Control
* Use Git branches effectively (e.g., `feature/amiga-node-vX-to-vY-migration`). Commit frequently at logical checkpoints.
* Maintaining a clean history by saving logical units of work (especially for automated script runs vs. manual fixes) can be beneficial for troubleshooting.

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
