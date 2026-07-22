# MongoDB Configuration Assistant for Amiga Java Framework

This prompt will guide you through the process of configuring MongoDB access in your Amiga Java Framework project.

## Step 0: Assistant Preparation (Automatic)

1.  **(Assistant):** I will internally review the Amiga Java Framework documentation on MongoDB configuration. use query: "Configure MongoDB access in Amiga Java Framework"
2.  **(Assistant):** I will consult Containerhub to get the latest information on available MongoDB images and their default configurations for Docker Compose. *(This information will be used to tailor the following questions)*.
3.  **(Assistant):** Always use `ask_followup_question` tool to ask questions to the user
4.  **(Assistant):** Determine if an Amiga Java Framework project is reactive:
* 	4.1.  **Check for Marker File:**
    *   Look for the file: `code/src/main/amiga/marker-reactive-stack.amiga`
    *   If this file **exists**, the project **IS REACTIVE**. (Stop here)

*	4.2.  **If Marker File Not Found, Check Maven Dependencies:**
    *   If the marker file from Step 1 does **not** exist, open a terminal in the project's root directory and run:
        ```bash
        cd code && mvn dependency:tree | grep -E "com\.inditex\.amigafwk\..*:(common-starter-reactor|.*reactive)"
        ```
    *   If this command **outputs any lines** (finds Amiga reactive dependencies), the project **IS REACTIVE**.
    *   If this command outputs **no lines**, the project is **NOT REACTIVE**.

## Step 1: MongoDB Access Type

Inform to user what kind of project is detected (NON REACTIVE or REACTIVE), and continue.

## Step 2: MongoDB Database Environment

Are you going to use an existing MongoDB instance, or do you need help setting up a local one with Docker Compose?

*   **Option A:** I will use an existing MongoDB instance.
*   **Option B:** I want to generate a `docker-compose.yml` for a local MongoDB.
*   **Option C:** I already have a `docker-compose.yml` with a MongoDB service.

*(Please indicate "Option A", "Option B", or "Option C". By default, if you are unsure, we can start with Option B).*

---

**(If you choose "Option A" for Step 2):**

### Step 2.A.1: Existing MongoDB Connection Details

Please provide the following details (leave blank those that do not apply or to use default values):

1.  **Host(s):** (Default: `localhost`)
2.  **Port:** (Default: `27017`)
3.  **Auth database Name:** (Default: `admin`)
4.  **Database Name:** (Required, E.g.: `myAppDb`)
5.  **User:**
6.  **Password:**
7.  **Replica Set Name (if applicable):**

---

**(If you choose "Option B" for Step 2, the assistant will use information from Containerhub for the following):**

### Step 2.B.1: Docker Compose Configuration for Local MongoDB

*(Assistant: Based on the Containerhub query, the recommended image is `[CONTAINERHUB_MONGODB_IMAGE]` with version `[CONTAINERHUB_MONGODB_VERSION]`.)*
*(Assistant: The default values for this image in Docker Compose are usually: Local exposed port `[DEFAULT_EXPOSED_PORT]`, User `[DEFAULT_MONGODB_USER]`, Password `[DEFAULT_MONGODB_PASSWORD]`, Data volume at `./[DEFAULT_DATA_VOLUME]`)*

Do you confirm the use of the image `[CONTAINERHUB_MONGODB_IMAGE]:[CONTAINERHUB_MONGODB_VERSION]`?

*   **Yes** *(Default option)*
*   **No** *(If you say No, please specify the image and version you prefer)*

Do you want to adjust the following parameters for the `docker-compose.yml` or use the retrieved/suggested default values?

*   **Local exposed port:** (Default: `[DEFAULT_EXPOSED_PORT]`. If you want to change, indicate the new port. E.g.: `27017`)
*   **User:** (Default: `[DEFAULT_MONGODB_USER]`. If you want to change, indicate the new user)
*   **Password:** (Default: `[DEFAULT_MONGODB_PASSWORD]`. If you want to change, indicate the new password)
*   **Initial auth database name:** (Default, `admin`. If you want to change, indicate the new name)
*   **Initial database name (MONGO_INITDB_DATABASE):** (Optional, E.g.: `local_app_db`)
*   **Path for local data volume:** (Default: `./[DEFAULT_DATA_VOLUME]`. If you want to change, indicate the new path)

Do you want to configure this local instance as a **replica set**? (Required for MongoDB transactions).

*   **Yes**
*   **No** *(Default option)*

**(If you answer "Yes"):**

What name would you like for the replica set? (A `mongo.properties` file will be created in the data volume path).

*(E.g.: `rs0_local`)*

---

**(If you choose "Option C" for Step 2):**

### Step 2.C.1: Read Existing Docker Compose

Please provide the path to your `docker-compose.yml` file.

*(The assistant will try to read it from `code/src/test/resources/docker-compose.yml` or `docker-compose.yml` in the project root if not specified. Data will be extracted from the first service using a MongoDB image. If data cannot be inferred, you will be asked).*

---

## Step 3: Java Packages (Optional)

By default, entities will be searched in your application's base package, and repositories as well.
If you wish to specify different packages:

*   **Package for Entities (Documents):** (E.g.: `com.inditex.myapplication.model.mongo`)
*   **Package for Repositories:** (E.g.: `com.inditex.myapplication.repository.mongo`)

*(If you do not specify anything, base packages inferred from your `Application.java` or `pom.xml` will be used for annotations and scanning).*

## Step 4: Generation of Example Entity and Repository

Would you like to generate an example entity (class `ExampleDocument`) and its corresponding repository?

*   **Yes**
*   **No** *(Default option)*

**(If you answer "Yes"):**

What name would you like for the MongoDB collection associated with this `ExampleDocument` entity?

*(Default: `example_documents`)*

## Step 5: Confirmation and Execution

I will review all the information and present you with a plan of the files that will be created or modified.
Once you confirm, I will proceed with the configuration.

---

*(The assistant will proceed to:
1.  Add the correct Maven dependency to `code/pom.xml`.
2.  Configure the properties YAML file (`application-standalone.yml` or `application.yml`) with connection details, ensuring `amiga.data.mongodb.settings.write-concern: W1` and the `mapping-base-packages` / `basePackages` in `@AmigaEnableMongoRepositories` as inferred or provided.
3.  If generating Docker Compose was chosen (Step 2.B), it will create or modify `docker-compose.yml` (defaulting to `code/src/main/resources/docker-compose.yml`) using Containerhub information and user customizations.
4.  Modify `Application.java` to add the repository enabling annotation.
5.  If generating examples was chosen (Step 4), it will create the Java files.
6.  Present a summary and await confirmation.)*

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