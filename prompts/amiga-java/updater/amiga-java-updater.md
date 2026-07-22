# Amiga Java Framework Version Updater

Hello, I need your assistance to execute the update of the Amiga Java framework version in one of our projects. Please follow these steps and provide a detailed report:

## Objective
Plan and execute the update of the Amiga Java framework from its current version in the project to the latest stable version available.

## Mandatory Toolchain Rules

Before doing any analysis or executing any build or migration command, follow these rules strictly:

1. The source of truth for Java and Maven versions is `code/.tool-versions` when that file exists.
2. All `java`, `mvn` or `run-recipe.sh` command line run must be launched from inside `code/` directory.
3. The migration must use `asdf` with the `ivm-java` and `ivm-maven` plugins only.
4. Never use SDKMAN, OS-installed Java or Maven, IDE-bundled JDKs, Homebrew-installed Java, `update-alternatives`, or `asdf` system tool versions for this upgrade process.
5. If `code/.tool-versions` exists, read it first and use the versions declared there. Do not infer or replace them with other locally available versions.
6. If `code/.tool-versions` is missing, or if it does not contain `ivm-java` and `ivm-maven`, stop and ask the user how the project toolchain must be aligned before continuing.
7. If `asdf` is not installed or the required IVM plugins are missing, use the official IVM documentation to install and configure them. Prefer the latest available plugin metadata from the official IVM documentation.
8. Before running Maven or the migrator, verify that the active toolchain comes from `asdf` / IVM and not from another installation source.
9. If `JAVA_HOME` points to a non-asdf installation, correct the environment before continuing.

When checking or preparing the toolchain, use this order:
- Read `code/.tool-versions`
- Ensure `asdf` is available
- Ensure `ivm-java` and `ivm-maven` plugins are installed from the official IVM repository
- Update installed plugins if needed so the latest official plugin metadata is used
- Run `asdf install` from the `code` directory
- Verify the active versions with commands such as `asdf current`, `which java`, `which mvn`, and `echo $JAVA_HOME`. The verification must be done inside the `code` directory.
- Continue only if Java and Maven resolve to asdf-managed installations

## Steps to Follow

### 1. Identification of Current Version
* Access the code/pom.xml file of the project.
* Locate the `<parent>` section or direct dependencies of Amiga Java (typically com.inditex.amigafwk:amiga-framework or similar).
* Extract and note the current version of the Amiga Java framework being used by the project. Refer to this as CURRENT_VERSION.

### 2. Identification of Latest Stable Version
* Use `mcp_geppetto_java_search` with queries such as "latest Amiga Java framework version", "Amiga Java release notes", or similar. You need to retrieve the latest released version at the present day of the query.
* Review the results to identify the latest stable and officially recommended version of the Amiga Java framework in the present day. Refer to this as LATEST_VERSION.

### 3. Analysis of Migration Guides and Changes
* Determine the version range to cover (from CURRENT_VERSION to LATEST_VERSION).
* Use `mcp_geppetto_java_search` to find official migration guides and release notes for all intermediate versions and the LATEST_VERSION. Useful queries might be:
   * "Amiga Java migration guide from version X.Y.Z to A.B.C"
   * "Amiga Java X.Y.Z release notes"
* For each relevant version in the update path, review the documentation and summarize:
   * Breaking Changes: Any modifications that require changes to existing code to maintain functionality.
   * Deprecated Features: Components or APIs that have been marked as deprecated and should ideally be replaced. Use `mcp_geppetto_java_search` with a query such as "Amiga Java deprecated features" to retrieve the official deprecated features page from the Amiga Java documentation. Keep this list at hand — it is required during plan execution (see step 6 of the Detailed Steps).
   * New Features and Improvements: New or improved features that could benefit the project.
   * Migration Tools: If specific tools are mentioned (e.g., Amiga Java Migrator tool based on OpenRewrite) to automate part of the migration process for certain version jumps.
   * Prerequisites: Changes in environment requirements (e.g., Java version, Maven version).
   * Toolchain Alignment: Check whether the target version requires updates to `code/.tool-versions`, Java patch level, Maven version, or CI/CD workflow alignment with IVM.
   * Formatting: Analyze if files "code/src/main/config/eclipse-java-google-style.xml" and "code/src/main/config/intellij-java-google-style.xml are present. If any of them are note present, omit all code formatting steps (Amiga Java format related commands and maven options)

### 4. Elaboration of Proposed Update Plan
* Based on the information collected, present an update plan that includes:
   * Summary: CURRENT_VERSION of the project and LATEST_VERSION to which it will be updated.
   * Migration Path: If it's necessary to go through intermediate versions, indicate this with justification based on the documentation.
   * Estimated Impact: A summary of the main changes to be made (automatic and manual).
   * Detailed Steps for the Update:
      1. Do not create a new branch yourself but suggest the user to create a github issue and linked branch following the [Inditex branch naming conventions](https://github-cicd.docs.inditex.dev/githubcicd/stable/development/pull-requests.html) . Ask the user  for confirmation that has created and/or checked out the right branch before proceeding.
      2. Before obtaining the current Java and Maven versions used by the project, go to the `code` folder and inspect `code/.tool-versions`.
         - If `code/.tool-versions` exists, treat it as the authoritative source for the local Java and Maven versions to use during the migration.
         - The toolchain must be managed with `asdf` using the `ivm-java` and `ivm-maven` plugins.
         - Never use SDKMAN, OS-installed Java or Maven, IDE-managed JDKs, Homebrew Java, or any other alternative tool manager when `code/.tool-versions` is present.
         - If the required plugins are missing, install them from the official IVM plugin repository documented in IVM docs.
         - Update installed asdf plugins if needed so the latest plugin metadata is used.
         - Run `asdf install` from the `code` folder so the versions declared in `code/.tool-versions` are installed.
         - Verify the active environment with `asdf current`, `which java`, `which mvn`, and `echo $JAVA_HOME`.
         - Continue only if Java and Maven are being resolved from the asdf / IVM installation.
         - If `code/.tool-versions` does not exist or does not define both `ivm-java` and `ivm-maven`, stop and ask the user how to align the project toolchain before continuing.
      3. Once the asdf / IVM toolchain is verified from the `code` folder, run `mvn clean install -DskipTests` and verify that the build ended OK. Any build failure must be fixed before going on. Do not run Maven with a toolchain coming from SDKMAN, system Java, or any non-asdf installation.
      4. Remove maven plugin version override in any of the project's pom.xml files for the 'maven-enforcer-plugin' if any.
      5. Execute the migration tool. Use `mcp_geppetto_java_search` with the query "Amiga Java 5 migrator guide" to learn how to use and download it. Use the official documentation of the Amiga Java 5 migrator tool and its prerequisites. Never use curl; download it only as documented (GitHub CLI or manual download).

         Before downloading or running the migrator:
         - Confirm that the project fulfills the migrator prerequisites documented for the corresponding route.
         - Confirm that the active Java and Maven come from `asdf` with `ivm-java` and `ivm-maven`.
         - Confirm that the versions being used match `code/.tool-versions` when that file exists.
         - Confirm that the baseline `mvn clean install -DskipTests` has already succeeded from the `code` directory.

         Never proceed with the migrator using SDKMAN, OS-installed Java or Maven, or any non-asdf toolchain.

         **After downloading:**
         - Make the script executable: `chmod +x run-recipe.sh`
         - Run the appropriate command based on your migration:
           - From Amiga Java 4.x: `./run-recipe.sh com.inditex.amgorwr.amiga5.upgrade.major.Amiga4LatestToAmiga5Migration | tail -n 100`
           - From older Amiga Java 5.x: `./run-recipe.sh com.inditex.amgorwr.amiga5.upgrade.minor.AmigaFrom5ToLatestMigration | tail -n 100`

         After running the migrator:
         - Check that the target framework version was really updated in the project POMs.
         - Re-read `code/.tool-versions` and verify whether the migrator updated the Java or Maven versions.
         - If `.tool-versions` changed, verify that the new values are aligned with the official AMIGA Java documentation and release notes for the target version.
         - Keep local and CI/CD toolchain alignment based on the resulting `.tool-versions`.

         If the tool execution fails or you can't capture its output, instruct the user to run the command directly in their terminal (providing the exact command to execute).
         Never make manual changes if you see that the migrator has not been executed correctly, to validate that it has, you can check the version in the pom, in case it is not the last one, check again what has happened with the execution of the migrator tool.
      6. Check for deprecated features. Use `mcp_geppetto_java_search` with a query such as "Amiga Java deprecated features" to retrieve the official deprecated features page from the Amiga Java documentation. This page lists all deprecated features, components, and integrations that must be replaced or removed, along with the recommended alternative for each entry.

         Cross-check every deprecated item listed on that page against the project's source code, configuration files (`**/application.yml`, `/paas/**/configmap*.yml`), and declared dependencies. For each deprecated element found in the project:
         - Identify the recommended alternative documented on the deprecated features page.
         - Provide a concrete migration action to replace or remove it.
         - If the migrator tool already handled it automatically, confirm and mark it as done; otherwise include it as an explicit manual step in the update plan.
      7. Verify version-related artifacts: plugins, dependencies, and configurations that might need updating along with the framework.
      8. List anticipated manual changes based on migration guides, organized by modules or components. Examine the project dependencies, Java code and configurations in `**/application.yml` or `/paas/**/configmap*.yml` files in order to find which Amiga Java os Spring Boot componentes are used by the project and then retrieve only the details about those found components regarding manual changes or changes to be checked.
      9. Recommended Maven commands post-update (e.g., `mvn clean install -Damiga-javaformat.skip`, mvn com.inditex.libamfmt:amiga-javaformat-maven-plugin:apply, tests), including options to diagnose specific failures.
      10. Staged testing strategy, starting with core modules and expanding to integration tests.
   * Common Issues Handling: List of possible errors and their solutions based on documentation.
   * Additional Considerations: Include recommendations on process documentation, communication with dependent teams, and deployment planning.

* Please present the information in a clear and structured manner. Once the user accepts it execute the plan.

### 5. Plan Execution
* Implement the appropriate changes.

## Specific Considerations

### Configuration Files
* Review configuration files (YAML, properties) in src/main/resources to identify properties that may have been renamed or removed in the new version.

### Build Failures
* If you encounter build failures after updating, first check the modules that failed and look in the migration guides for specific changes related to those components. Then apply the changes and run the build again to check if the change was beneficial.

### Testing Approach
* Run tests by modules, starting with the core modules, before performing a full run of all tests.

### Documentation
* Document the reasons behind any configuration decisions or solutions applied during the migration process.

### Backup and Version Control
* Create intermediate checkpoint commits during the migration process to facilitate problem identification.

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
