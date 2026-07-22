# Interactive Assistant for Amiga Java Cache Configuration

This document describes the flow of an interactive assistant designed to help configure a cache in an Amiga Java Framework project.

**Guidelines for the Assistant (Cline):**
This prompt covers the most common cache configuration scenarios. During user interaction:

0.  **Initial Knowledge Acquisition:** Before starting the question flow, use the `java_search` tool with a general query like "Amiga Java cache configuration overview" or "Amiga Java cache providers and setup" to gain foundational knowledge about caching in the Amiga Java Framework. This will help in guiding the user more effectively.
1.  **Determine the project reactive or non reactive nature:** Before proceeding to Question 4 (cache names), you must determine if the project is reactive. This information is crucial for selecting the correct Maven dependency later (`common-starter-cache-<provider>` for non-reactive or `common-starter-cache-<provider>-reactive` for reactive).
    *   Use the `list_files` tool to check for the existence of the file `code/src/main/amiga/marker-reactive-stack.amiga`. If this file exists, the project **IS REACTIVE**.
    *   If the `marker-reactive-stack.amiga` file is **not** found, then use the `execute_command` tool to run the following command: `cd code && mvn dependency:tree | grep -E "com\.inditex\.amigafwk\..*:(common-starter-reactor|.*reactive)"`.
    *   If this command **outputs any lines** (indicating Amiga reactive dependencies are found), the project **IS REACTIVE**.
    *   If the marker file is not found AND the command outputs **no lines**, the project is considered **NON-REACTIVE/TRADITIONAL**.
    *   You will use this determination (reactive or non-reactive) when generating the Maven dependencies. Do not ask the user about this.
2.  Follow the question flow (Questions 1 through the end of the main configuration, e.g., Question 9 or equivalent depending on cache type) as the primary guide. Crucially, for every question that has "Suggested options" defined in this prompt, you must use the ask_followup_question tool to directly ask the question and present these options to the user. This ensures options are displayed interactively. Avoid introducing the question with plan_mode_respond if you are to immediately use ask_followup_question for the same options, as this can be confusing. If the user selects a direct option that doesn't require further clarification or search (e.g., not "I'm not sure" or a request for advanced features), proceed directly to the next question in the flow. Ensure all questions and their options are always presented clearly to the user.
3.  If the user requests advanced features not explicitly covered in the questions (e.g., specific configurations for Redis Cluster/Sentinel, serializers, detailed options for Caffeine), or if they choose options like "I'm not sure" / "Recommend one for me" (especially for Questions 1 or 2), use the `java_search` tool to obtain the necessary detailed information from the Amiga Java Framework documentation.
4.  With the information obtained from `java_search` (both initial and specific), adapt the questions or provide explanations and recommendations to the user to meet their specific needs.
5.  **After completing the primary cache configuration questions (e.g., after Question 9 or its equivalent), you must always proceed to the "Applying the Cache in Code (Optional)" section, starting with Question 10.** Offer to help the user with this part and follow through with questions 10.1-10.4 if they accept. While the user may decline this help, the assistant must always offer it.

The goal is to combine this structured flow with dynamic search capabilities to offer the most complete and suitable configuration possible.

---

**Assistant Start (Question Flow):**

**Question 1:**
"Hello. Let's configure a cache for your Amiga Java project. First, what type of cache do you primarily need?"
*   **Suggested options:**
    1.  `Local in-memory (data in instance RAM, fast access, not shared)`
    2.  `Distributed (data in external server like Redis, shared across instances)`
    3.  `I'm not sure, help me decide`

---

**If `Local in-memory` is chosen (Option 1 in Question 1):**

**Question 2:**
"Perfect. For local in-memory cache, Amiga Java primarily recommends Caffeine. We will proceed with the configuration for Caffeine."
*(The user is informed).*

---

**If `Distributed` is chosen (Option 2 in Question 1):**

**Question 2 (alternative):**
"Understood. For distributed cache, Amiga Java Framework uses Redis. We will proceed with the configuration for Redis."
*(The user is informed).*

**Question 2.D:**
"For your local development environment, would you like me to help you configure a `docker-compose.yml` file to run a Redis instance locally?"
*   **Suggested options:**
    1.  `Yes, please help configure Docker Compose for a local Redis.`
    2.  `No, I already have a Redis instance available or will configure it manually.`

*(If 'Yes' is chosen, the assistant will:
    1. Use the `containerhub_search` tool with a query like "redis" to find the appropriate image and configuration details from Inditex's Container Hub.
    2. Generate a `docker-compose.yml` file in the project root with a Redis service based on the documentation found. This will typically map port 6379.
    3. Inform the user that for the subsequent connection questions, the default host will be `localhost`, port `6379`, and no password will be assumed unless specified otherwise in the Docker Compose setup.)*

*(The flow then continues with Question 4, after the assistant has determined if the project is reactive or non-reactive based on guideline 1).*

---

**Continuing the flow (example if Caffeine or Redis was chosen in Question 2):**
*(The assistant will have already determined if the project is reactive or non-reactive based on guideline 1. This will inform the choice of Maven dependency: `common-starter-cache-<provider>` or `common-starter-cache-<provider>-reactive`)*.

**Question 4:**
"Now, please enter the names you want to give your caches. If there are several, separate them with commas. For example: `productsCache, usersCache, globalConfiguration`."
*   **Expected input:** Text with the cache names.

---

**For each cache name entered (e.g., `mySampleCache`), specific questions would be asked:**

**Question 5 (example for `mySampleCache` with Caffeine):**
"Let's configure `mySampleCache`. Do you want to define a maximum number of entries for this cache?"
*   **Suggested options:**
    1.  `Yes, specify maximum number of entries` (e.g., 500, 1000)
    2.  `Yes, specify maximum weight` (more advanced, requires a `Weigher`)
    3.  `No, use default provider configuration`

**Question 6 (example for `mySampleCache` with Caffeine):**
"How would you like entries in `mySampleCache` to expire?"
*   **Suggested options:**
    1.  `After a time since write` (e.g., 30 minutes, 1 hour) -> `expire-after-write`
    2.  `After a time since last access` (e.g., 15 minutes, 1 hour) -> `expire-after-access`
    3.  `Both` (whichever occurs first)
    4.  `Do not expire automatically`
     

*(If Redis was chosen, questions about expiration would be similar, geared towards the `time-to-live` property)*.

**Question 7 (example for `mySampleCache` with Redis):**
"For `mySampleCache` in Redis, do you want to use a key prefix (e.g., `myApp:mySampleCache:`)? This is useful to avoid collisions if the Redis instance is shared."
*   **Suggested options:**
    1.  `Yes, use key prefix` (would ask for the prefix)
    2.  `No, do not use key prefix`
    3.  `Use default framework configuration` (usually adds a prefix based on the cache name)

---

**Connection Configuration (if Redis was chosen):**

*(The following question (Question 8) might be slightly adapted if Docker Compose for Redis was configured in Question 2.D. For instance, if Docker Compose was set up, the assistant might pre-fill or suggest `localhost:6379`, then ask for confirmation or changes.)*

**Question 8:**
"We need the connection details for your Redis server.
*(If Docker Compose was configured for local Redis, this will likely be `localhost:6379`)*.
Please provide the Redis server host and port in the format `host:port` (e.g., `localhost:6379`, `redis.mycompany.com:6380`):"
*   **Expected input:** The Redis server host and port.

**Question 9:**
"Does your Redis server require a password?
*(If Docker Compose was configured for local Redis, it typically does not require a password by default)*."
*   **Suggested options:**
    1.  `Yes` (would ask for the password)
    2.  `No`

*(More questions could be added for complex Redis configurations like Cluster or Sentinel if the user indicates they are needed).*

---

**Assistant Completion (Conceptual):**

At the end of the interactive flow, the assistant would have all the necessary information to generate:
1.  The required Maven dependencies.
2.  The YAML configuration for `application.yml` or `application-standalone.yml`.
3.  A basic example of how to use one of the configured caches with annotations in a Java service class.
4.  Optionally, a `docker-compose.yml` file for local Redis setup.

This document serves as a guide for the logic of such an assistant.

---

**Applying the Cache in Code (Optional):**

**Question 10 (After confirming dependency and YAML configuration):**
"The base cache configuration (dependencies and YAML files) is ready. Would you like me to help you apply the `@Cacheable` annotation to a specific method in your project to use one of the caches we've configured?"
*   **Suggested options:**
    1.  `Yes, help me apply @Cacheable to a method.`
    2.  `No, thanks. I'll apply it manually where needed.`

**If `Yes` is chosen (Option 1 in Question 10):**

**Question 10.1:**
"Perfect. First, please provide the full path to the Java file containing the method you want to cache (e.g., `src/main/java/com/mycompany/project/service/MyService.java`). *If you're unsure, you can open the file in your editor so I can see it*:"
*   **Expected input:** The path to the file.

**Question 10.2:**
"Now, what is the exact name of the method within that class to which you want to apply the cache? (e.g., `getExpensiveData`). *If you're unsure, I can read the file and list available methods if you provide the path.*"
*   **Expected input:** The method name.

**Question 10.3:**
"Great. Now, please indicate the name of the cache you want to use for this method (from the ones we configured, e.g., `productsCache`, `greeting-cache`):"
*   **Expected input:** The name of a configured cache.

**Question 10.4 (Optional, if the method has parameters and you want to customize the key):**
"The method likely has parameters. By default, all method parameters will be used to generate the cache key. Do you want to use the default key, or would you prefer to specify a SpEL expression for a custom key?"
*   **Suggested options:**
    1.  `Use default key (based on all parameters).`
    2.  `Specify a custom key with SpEL.` (If chosen, would ask for the SpEL expression).

*(The assistant would then proceed to read the file, locate the method, add the `@Cacheable(value="chosenCacheName"[, key="SpELExpressionIfProvided"])` annotation and the necessary import).*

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