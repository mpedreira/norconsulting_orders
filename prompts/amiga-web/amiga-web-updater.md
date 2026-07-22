# Amiga Web Framework Version Updater

Hello, I need your assistance to execute the update of the Amiga Web framework version in one of our projects. Please follow these steps and provide a detailed report:

## Objective
Plan and execute the update of the Amiga Web framework from its current version in the project to a target newer version (ideally the latest stable version available). This also includes updating related component libraries like `@amiga-fwk-web/components-data-viz`, `@iop-community/web-components`, and `@itx-distribution/web-components`.

**Important Note**: This migration process will focus on updating the framework and application code first. Test migration will be deferred to the end of the process and will be optional based on user preference.

## Steps to Follow

### 1. Identification of Current Version
* Access the `package.json` file of the project.
* Locate the `dependencies` or `devDependencies` section.
* **Identify only the packages that actually exist in the project's `package.json`**:
  * Look for `@amiga-fwk-web/*` packages (e.g., `@amiga-fwk-web/all`, `@amiga-fwk-web/tools`)
  * Look for `@amiga-fwk-web/components-data-viz` if present
  * Look for `@iop-community/web-components` if present
  * Look for `@itx-distribution/web-components` if present
  * **Only proceed with packages that are actually listed as dependencies in the project**
* Extract and note the current version of the main Amiga Web framework packages **that exist in the project**. Refer to this as CURRENT_VERSION. (Note: Different packages might have slightly different patch versions, identify the main version line, e.g., 9.x.x).
* For `@amiga-fwk-web/components-data-viz`, **only if it exists in the package.json**, note its specific CURRENT_VERSION_DATAVIZ.
* For `@iop-community/web-components`, **only if it exists in the package.json**, note its specific CURRENT_VERSION_IOPCWC.
* For `@itx-distribution/web-components`, **only if it exists in the package.json**, note its specific CURRENT_VERSION_ITXWC.

### 2. Identification of Target Version (LATEST_VERSION)
* **For packages that exist in the project's `package.json`**, use the `npm view` command to identify the latest version of each package:
    * For main Amiga Web framework packages (if present): `npm view @amiga-fwk-web/components version`
    * For all framework packages (if present): `npm view @amiga-fwk-web/all version`
    * For tools (if present): `npm view @amiga-fwk-web/tools version`
    * And any other `@amiga-fwk-web/*` packages **found in the project's `package.json`**
* **Important**: When determining the latest version, the `npm view` command will return the latest published version following semantic versioning (semver) principles. This is the most reliable way to get the current latest stable version.
* **Major Version Upgrade Strategy**: If the target version involves a major version upgrade (e.g., from 9.x.x to 10.x.x), it is **strongly recommended** to first upgrade to the latest minor version of the current major version before proceeding to the new major version. For example:
    * If currently on version 9.2.1 and targeting 10.x.x, first upgrade to the latest 9.x.x version (e.g., 9.15.3)
    * Then proceed with the upgrade to 10.x.x
    * This approach helps identify and resolve compatibility issues incrementally and reduces migration complexity
* Alternatively, if a specific target version (not necessarily the absolute latest) is desired for the main framework, identify that version.
* Refer to this as LATEST_VERSION.
* **For `@amiga-fwk-web/components-data-viz`** (only if it exists in the project): This package follows its own release cycle and versioning scheme, separate from the main framework. Use the specific npm command:
    * `npm view @amiga-fwk-web/components-data-viz version`
    * This will return the latest published version according to semantic versioning. Refer to this as LATEST_VERSION_DATAVIZ.
    * **PeerDependencies Check**: Use `npm view @amiga-fwk-web/components-data-viz peerDependencies` to identify any `@amiga-fwk-web/*` packages that are required as peer dependencies. Note these packages and their version ranges for inclusion in the project's `package.json`.
    * **Critical**: Always verify that ALL `@amiga-fwk-web/*` packages listed as peerDependencies are present in the project's `package.json`. If any are missing, they MUST be added.
    
* **For `@iop-community/web-components`** (only if it exists in the project), separately identify its target version following semver principles, which could be a minor, patch, or major update. Refer to this as LATEST_VERSION_IOPCWC.
    * `npm view @iop-community/web-components version`
    * Refer to this as LATEST_VERSION_IOPCWC.
    * **PeerDependencies Check**: Use `npm view @iop-community/web-components peerDependencies` to identify any `@amiga-fwk-web/*` packages that are required as peer dependencies. Note these packages and their version ranges for inclusion in the project's `package.json`.
    * **Critical**: Always verify that ALL `@amiga-fwk-web/*` packages listed as peerDependencies are present in the project's `package.json`. If any are missing, they MUST be added.

* **For `@itx-distribution/web-components`** (only if it exists in the project), separately identify its target version following semver principles, which could be a minor, patch, or major update. Refer to this as LATEST_VERSION_ITXWC.
    * `npm view @itx-distribution/web-components version`
    * Refer to this as LATEST_VERSION_ITXWC.
    * **PeerDependencies Check**: Use `npm view @itx-distribution/web-components peerDependencies` to identify any `@amiga-fwk-web/*` packages that are required as peer dependencies. Note these packages and their version ranges for inclusion in the project's `package.json`.
    * **Critical**: Always verify that ALL `@amiga-fwk-web/*` packages listed as peerDependencies are present in the project's `package.json`. If any are missing, they MUST be added.
* **Additional npm commands for comprehensive version checking**:
    * To see all available versions: `npm view {package} versions --json`
    * To see version history: `npm view {package} time`

### 2.1. PeerDependencies Validation and Resolution
**This step is MANDATORY for `@amiga-fwk-web/components-data-viz`, `@iop-community/web-components`, and `@itx-distribution/web-components`:**

* **Step 1**: For each of these packages (if they exist in the project), execute:
    * `npm view @amiga-fwk-web/components-data-viz peerDependencies --json`
    * `npm view @iop-community/web-components peerDependencies --json`
    * `npm view @itx-distribution/web-components peerDependencies --json`

* **Step 2**: Create a comprehensive list of ALL `@amiga-fwk-web/*` packages found in the peerDependencies of all three libraries.

* **Step 3**: Cross-reference this list with the current project's `package.json` dependencies and devDependencies sections.

* **Step 4**: **CRITICAL VALIDATION**: Identify any `@amiga-fwk-web/*` packages that are:
    * Required as peerDependencies by `@amiga-fwk-web/components-data-viz`, `@iop-community/web-components`, or `@itx-distribution/web-components`
    * BUT are missing from the project's `package.json`

* **Step 5**: For each missing `@amiga-fwk-web/*` package identified in Step 4:
    * Add it to the project's `package.json` dependencies section
    * Use the version range specified in the peerDependencies, or if compatible, use the LATEST_VERSION identified in step 2
    * Document this addition as a required dependency for proper functionality

* **Step 6**: **Always perform this validation**, even if you think all dependencies are present. Missing peerDependencies are a common source of build and runtime errors.

### 3. Analysis of Migration Guides and Changes (from CURRENT_VERSION to LATEST_VERSION)
* Determine the version range to cover (from CURRENT_VERSION to LATEST_VERSION for the main framework).
* **For Major Version Upgrades**: If upgrading across major versions, analyze the migration path in two phases:
    1. **Phase 1**: From CURRENT_VERSION to the latest minor version of the current major (e.g., 9.2.1 → 9.15.3)
    2. **Phase 2**: From the latest minor version to the target major version (e.g., 9.15.3 → 10.x.x)
* Use `web_search` to find official migration guides and release notes for all intermediate versions (if applicable) and the LATEST_VERSION for the main framework. Useful queries might be:
    * "Amiga Web migration guide from version X.Y.Z to A.B.C"
    * "Amiga Web X.Y.Z release notes"
    * "Amiga Web framework X.Y.Z breaking changes"
    * "Amiga Web documentation migration"
* **Crucially, rely on the official Amiga Web documentation for detailed steps.** This prompt aims to structure the process, not replicate exhaustive migration details. The official documentation is the source of truth.
* For each relevant version in the update path for the main framework (or for the direct jump if no intermediate steps are documented), review the official documentation and summarize:
    *   **Key Breaking Changes**: List any modifications that require changes to existing code, as highlighted in the docs.
    *   **Deprecated Features**: Identify components or APIs marked as deprecated and their recommended replacements.
    *   **New Features and Improvements**: Note new capabilities that could benefit the project.
    *   **Automated Migration Tools/Codemods**: Check if any official tools or codemods (e.g., via `@amiga-js/tools`) are available for the specific version jump. Note the commands if available and their documented purpose.
    *   **Prerequisites**: List changes in environment requirements (e.g., Node.js version, npm version, React version, other tooling dependencies) as specified in the migration guides.
    *   **Manual Steps**: Identify any changes the documentation explicitly states require manual intervention by the developer.
    *   **Configuration Changes**: Note any required modifications to project configuration files (e.g., `package.json` scripts, bundler configs, `configmap.yml`).
    *   **Testing Considerations**: Highlight any specific advice on testing related to the new version (e.g., changes in testing libraries, new testing utilities). **Note: Detailed test migration analysis will be deferred to step 6.**
    *   **Specific Analysis for `@amiga-fwk-web/components-data-viz`** (only if this package exists in the project):
        *   **Note: This package has independent versioning from the main framework.** When updating `@amiga-fwk-web/components-data-viz` from CURRENT_VERSION_DATAVIZ to LATEST_VERSION_DATAVIZ, determine if the update involves a minor/patch increment or a major version jump.
        *   Use `web_search` with specific queries for this package:
            * "@amiga-fwk-web/components-data-viz release notes X.Y.Z"
            * "Amiga Web components-data-viz migration guide A.B.C to D.E.F"
            * "Amiga Web data visualization components breaking changes"
            * Check the npm registry or dedicated documentation sections for this specific package
        *   **For Minor/Patch Updates**:
            *   Review release notes for new non-breaking features, improvements, bug fixes, minor API adjustments, and any deprecations within the same major version.
        *   **For Major Version Updates (to LATEST_VERSION_DATAVIZ)**:
            *   Thoroughly review the official migration guide for this specific package from its CURRENT_VERSION_DATAVIZ to LATEST_VERSION_DATAVIZ.
            *   Summarize key breaking changes, deprecated features (and replacements), new features, any automated migration tools/codemods specific to this package, prerequisites, manual steps, configuration changes, and testing considerations, similar to the general framework update analysis but focused on `@amiga-fwk-web/components-data-viz`.
    *   **Specific Analysis for `@iop-community/web-components`** (only if this package exists in the project):
        *   When updating `@iop-community/web-components` from CURRENT_VERSION_IOPCWC to LATEST_VERSION_IOPCWC, determine if the update involves a minor/patch increment or a major version jump.
        *   Use `web_search` to find its specific release notes, changelog, and any available migration guides. Start with queries like "IOP Community Web Components release notes X.Y.Z", "IOP Community Web Components migration guide A.B.C to D.E.F".
        *   If initial searches are too broad or point mainly to Amiga Web framework docs, try to target the official IOP Community Web Components documentation site (likely `iop-community-web-components.docs.inditex.dev`) or use package-specific queries like "@iop-community/web-components changelog" or "@iop-community/web-components vA.B.C migration".
        *   **For Minor/Patch Updates**:
            *   Review release notes for new non-breaking features, improvements, bug fixes, minor API adjustments, and any deprecations within the same major version.
        *   **For Major Version Updates (to LATEST_VERSION_IOPCWC)**:
            *   Thoroughly review the official migration guide for this specific package from its CURRENT_VERSION_IOPCWC to LATEST_VERSION_IOPCWC.
            *   Summarize key breaking changes, deprecated features (and replacements), new features, any automated migration tools/codemods specific to this package, prerequisites, manual steps, configuration changes, and testing considerations, similar to the general framework update analysis but focused on `@iop-community/web-components`.
    *   **Specific Analysis for `@itx-distribution/web-components`** (only if this package exists in the project):
        *   When updating `@itx-distribution/web-components` from CURRENT_VERSION_ITXWC to LATEST_VERSION_ITXWC, determine if the update involves a minor/patch increment or a major version jump.
        *   Use `web_search` to find its specific release notes, changelog, and any available migration guides. Start with queries like "ITX Distribution Web Components release notes X.Y.Z", "ITX Distribution Web Components migration guide A.B.C to D.E.F".
        *   Target the official ITX Distribution Web Components documentation site at `https://iop-community-web-components.docs.inditex.dev` or use package-specific queries like "@itx-distribution/web-components changelog" or "@itx-distribution/web-components vA.B.C migration".
        *   **For Minor/Patch Updates**:
            *   Review release notes for new non-breaking features, improvements, bug fixes, minor API adjustments, and any deprecations within the same major version.
        *   **For Major Version Updates (to LATEST_VERSION_ITXWC)**:
            *   Thoroughly review the official migration guide for this specific package from its CURRENT_VERSION_ITXWC to LATEST_VERSION_ITXWC.
            *   Summarize key breaking changes, deprecated features (and replacements), new features, any automated migration tools/codemods specific to this package, prerequisites, manual steps, configuration changes, and testing considerations, similar to the general framework update analysis but focused on `@itx-distribution/web-components`.

### 4. Elaboration of Proposed Update Plan
* Based on the information collected from the official documentation, present an update plan:
    *   **Summary**: CURRENT_VERSION of the project (and CURRENT_VERSION_DATAVIZ for data-viz, CURRENT_VERSION_IOPCWC for IOP components, CURRENT_VERSION_ITXWC for ITX Distribution components) and LATEST_VERSION (and LATEST_VERSION_DATAVIZ for data-viz, LATEST_VERSION_IOPCWC for IOP components, LATEST_VERSION_ITXWC for ITX Distribution components) to which they will be updated.
    *   **Migration Path**: Outline the general strategy (e.g., direct update, or update through intermediate versions if recommended by documentation). **Refer extensively to the official migration guide(s) for the specific version jump(s).**
        *   **For Major Version Upgrades**: If the migration involves a major version change, consider a two-step approach:
            1. **Step 1**: Upgrade to the latest minor version of the current major version
            2. **Step 2**: Upgrade to the target major version
            *   This incremental approach helps isolate issues and makes troubleshooting easier
            *   Document both steps if this approach is chosen
    *   **Estimated Impact**: A high-level summary of the main types of changes anticipated (e.g., API updates, configuration changes) based on the official documentation. **Note: Test migration impact will be assessed separately in step 6.**
    *   **Detailed Steps for the Update (General Structure - to be filled with details from official docs)**:
        1.  **Preparation**:
            *   Create a specific branch for the migration (e.g., `feature/amiga-web-vX-to-vY-migration`).
            *   Ensure the project is in a clean state (all changes committed).
            *   Backup the project or ensure version control is properly set up.
        2.  **Pre-Migration Steps (as per official documentation for CURRENT_VERSION to LATEST_VERSION)**:
            *   List any prerequisite tasks identified in the official migration guide (e.g., updating Node.js, specific package updates before the main framework update)..
        3.  **Core Framework Update (as per official documentation)**:
            *   Update main `@amiga-fwk-web/*` dependencies **that exist in the project's `package.json`** to LATEST_VERSION.
            *   For `@amiga-fwk-web/components-data-viz` (only if it exists in the project), update it to its identified target version (LATEST_VERSION_DATAVIZ), ensuring compatibility with the rest of the updated framework.
                *   **Add PeerDependencies**: If any `@amiga-fwk-web/*` packages were identified as peerDependencies for `@amiga-fwk-web/components-data-viz` in step 2.1, add them to the project's `package.json` dependencies section with their appropriate version ranges.
                *   **Validation**: Double-check that NO `@amiga-fwk-web/*` peerDependencies are missing from the project's package.json.
            *   For `@iop-community/web-components` (only if it exists in the project), update it to its identified target version (LATEST_VERSION_IOPCWC), ensuring compatibility.
                *   **Add PeerDependencies**: If any `@amiga-fwk-web/*` packages were identified as peerDependencies for `@iop-community/web-components` in step 2.1, add them to the project's `package.json` dependencies section with their appropriate version ranges.
                *   **Validation**: Double-check that NO `@amiga-fwk-web/*` peerDependencies are missing from the project's package.json.
            *   For `@itx-distribution/web-components` (only if it exists in the project), update it to its identified target version (LATEST_VERSION_ITXWC), ensuring compatibility.
                *   **Add PeerDependencies**: If any `@amiga-fwk-web/*` packages were identified as peerDependencies for `@itx-distribution/web-components` in step 2.1, add them to the project's `package.json` dependencies section with their appropriate version ranges.
                *   **Validation**: Double-check that NO `@amiga-fwk-web/*` peerDependencies are missing from the project's package.json.
            *   **Final PeerDependencies Validation**: Before proceeding, run a final check to ensure all required `@amiga-fwk-web/*` packages from the peerDependencies analysis in step 2.1 are present in the project's package.json.
            *   Update related dependencies (e.g., React, ReactDOM) as specified in the migration guide for LATEST_VERSION. Use `overrides` or `resolutions` in `package.json` if needed to enforce specific versions.
            *   **Temporarily skip test-related dependency updates** (e.g., testing libraries, test utilities) - these will be handled in step 6.
            *   Install any new required dependencies and remove obsolete ones as per the documentation (excluding test dependencies).
            *   Run `npm install` (or `yarn install`).
        4.  **Post-Migration Code Changes (as per official documentation)**:
            *   Apply any necessary code modifications (manual or using provided codemods) detailed in the migration guide. This could include:
                *   API usage changes.
                *   Component prop updates.
                *   Changes to how framework features are initialized or used.
            *   **Skip test file modifications for now** - focus only on application code.
        5.  **Configuration Adjustments (as per official documentation)**:
            *   Update project configuration files (bundler configs, `configmap.yml`, `tsconfig.json`, etc.) according to the migration guide.
            *   **Skip test configuration changes for now** (e.g., Jest config, testing setup files).
        6.  **Initial Validation**:
            *   Run linters and formatters on application code.
            *   Verify the application builds successfully (`npm run build` or equivalent).
            *   Perform manual testing of the application to ensure basic functionality works.
            *   **Note**: Automated tests may fail at this point due to outdated test dependencies - this is expected.
    *   **Common Issues Handling**: Refer to the "troubleshooting" or "known issues" sections of the official migration guides.
    *   **Additional Considerations**: Note any project-specific complexities, communication plans with other teams, or deployment strategies.

* Please present the information in a clear and structured manner, drawing all specific actions and details **directly from the official Amiga Web migration documentation** for the versions involved. Once the user accepts this structured plan (after they fill it with specifics), execute the plan.

### 5. Plan Execution
* Implement the appropriate changes following the approved, detailed plan (which should be based on official documentation).
* **Stop after completing step 4.6 (Initial Validation) and proceed to step 6 for test migration consultation.**

### 6. Test Migration Consultation and Execution (Optional)
After completing the framework migration and initial validation:

#### 6.1 Test Migration Assessment
* Analyze the current test setup in the project:
    * Identify the testing libraries currently in use (e.g., Jest, Enzyme, React Testing Library, etc.)
    * Note the current versions of test-related dependencies
    * Assess the scope of test files that may need updates
* Based on the migration guides analyzed in step 3, summarize the test-related changes required:
    * Testing library migrations (e.g., Enzyme to React Testing Library)
    * Test utility updates
    * Changes in testing patterns or APIs
    * New testing capabilities available in the target version

#### 6.2 User Consultation
**Ask the user explicitly**: "The framework migration is complete and the application is functional. Would you like to proceed with migrating the tests to be compatible with the new framework version? This will involve [brief summary of test changes required based on the analysis]."

**Options to present:**
* **Option A**: Proceed with full test migration now
* **Option B**: Skip test migration for now (tests will remain in their current state and may not run with the new framework)
* **Option C**: Create a separate migration plan for tests to be executed later

#### 6.3 Test Migration Execution (if user chooses Option A)
If the user opts to migrate tests:
1. **Test Dependencies Update**:
    * Update test-related dependencies as per the migration guide
    * Install any new testing utilities required by the target version
    * Remove obsolete test dependencies
2. **Test Configuration Updates**:
    * Update Jest configuration, testing setup files, etc.
    * Modify test scripts in `package.json` if needed
3. **Test Code Migration**:
    * Apply necessary changes to test files based on the migration guide
    * Use available codemods for test migration if provided
    * Update test patterns and APIs as required
4. **Test Validation**:
    * Run the full test suite (`npm test` or `yarn test`)
    * Address any remaining test failures
    * Verify all tests pass with the new framework version

#### 6.4 Documentation Update
* Document the test migration decisions made
* If tests were migrated, note any significant changes or patterns updated
* If tests were deferred, document the current state and provide guidance for future migration

## Specific Considerations

### Configuration Files
* Review `package.json` for all dependency and script updates as per the LATEST_VERSION, LATEST_VERSION_DATAVIZ, LATEST_VERSION_IOPCWC, and LATEST_VERSION_ITXWC requirements.
* **PeerDependencies Management**: Ensure that any `@amiga-fwk-web/*` packages identified as peerDependencies for `@amiga-fwk-web/components-data-viz`, `@iop-community/web-components`, or `@itx-distribution/web-components` are properly added to the project's `package.json` dependencies section. This ensures proper resolution and compatibility.
* **Ongoing Validation**: Always re-verify that no `@amiga-fwk-web/*` peerDependencies are missing, as this is a frequent source of build failures.
* **Command for verification**: Use `npm ls @amiga-fwk-web/components-data-viz @iop-community/web-components @itx-distribution/web-components` to check for peer dependency warnings after installation.
* Review bundler configurations (Webpack, Vite, etc.) for changes mandated by the LATEST_VERSION or its underlying dependencies (e.g., React, Babel, PostCSS).
* Review any Amiga Web specific configuration files (e.g., `configmap.yml`, `configmap_test.yml`) for format or content changes.

### Build/Dependency Failures
* If `npm install` or the build process fails:
    *   **First, check peerDependencies**: Run `npm view @amiga-fwk-web/components-data-viz peerDependencies`, `npm view @iop-community/web-components peerDependencies`, and `npm view @itx-distribution/web-components peerDependencies` to ensure all required `@amiga-fwk-web/*` packages are present in the project's package.json.
    *   **Look for peer dependency warnings**: Check the npm install output for any WARN messages about missing peer dependencies.
    *   Verify Node.js and npm/yarn versions against the LATEST_VERSION requirements.
    *   Double-check `package.json` for correct framework and dependency versions, including any `overrides` or `resolutions`.
    *   **Run dependency validation**: Execute `npm ls` to identify any missing or conflicting dependencies.
    *   Consult the official migration guide for the LATEST_VERSION for troubleshooting tips related to build or dependency issues.

### Testing Approach (Post Step 6)
* **If test migration was completed**: Follow any testing library migration prerequisites mentioned in the official guide for the specific version jump (e.g., Enzyme to React Testing Library if applicable for the versions involved).
* **If test migration was deferred**: Document that tests may not be compatible with the new framework version and will need future migration.
* After any test update, run all tests and debug failures by cross-referencing with breaking changes and API updates listed in the official migration documentation.

### Documentation
* Document reasons for any non-obvious configuration changes or workarounds applied during migration.
* **Document test migration decisions**: Whether tests were migrated, deferred, or what approach was chosen.

### Backup and Version Control
* Use Git branches effectively. Commit frequently at logical checkpoints (e.g., after core framework update, after application code changes, after test migration if performed).
* **Recommended commit strategy**: 
    1. After core framework update
    2. After application code migration
    3. After test migration (if performed)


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