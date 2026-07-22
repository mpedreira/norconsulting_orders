# Implementing a Redis Cache based in Amiga Python Framework

    This document outlines the rules and best practices for implementing a Redis-based cache within applications using the Amiga Python Framework.
    First of all, you need to check the following points:
        * analyze the project structure and the code to understand the context of the cache implementation.
        * The cache will be applied to a specific function or method. You will need to ask always which function or method to cache.

## Command Execution
  - Always execute Poetry commands from the `code` folder.

## 1. Redis container deploy
 *  Check if a Redis container is already running.
 *  If not:
    * Use the `containerhub_search` tool to find the latest Redis image on Container Hub documentation.
    * Pull the latest Redis image.
    * Generate the docker compose file (eg: `docker-compose.yml`) in the resources folder with the redis service.
    * Run the docker compose Redis container.
 *  Use the connection details (host, port) of this running Redis container as properties for the cache configuration in the Amiga Python Framework.

## 2. Redis Cache Automatic Implementation
   ### Phase 1: Cache Automatic Implementation
    - Use the `python_search` tool.
    - Implement a Redis type cache based on the amiga python framework.
    - The amiga python framework includes the dependencies and extras to add the cache component, **IMPORTANT: No extras or dependencies are required to make use of the cache functionality.**

   ### Phase 2: Configuration properties
    *  **IMPORTANT Use the host and port values of the running Redis container as the values of the properties for the cache configuration.**
    -  Define a unique alias for each cache configuration block under `amiga.common.cache.definitions`.
    -  When defining a Redis cache, the `backend` property in the configuration YAML must be set to `'redis'` for a single Redis instance or `'redis-cluster'` for a Redis cluster setup.
    -  The `host` property (for single Redis) or `cluster-hosts` property (for Redis cluster) must be specified in the configuration.
    -  The `port` property for a single Redis instance. For `redis-cluster`, port numbers must be included in the `cluster-hosts` entries.

## 3. Validate implementation
    - Run poetry run lint-fix
    - Run poetry run format
    - Run poetry run verify #  **ABSOLUTELY CRITICAL**: This command MUST succeed. ANY ERRORS HERE PREVENT CONTINUATION, so you must fix them.

## 4. Testing
    * Create the unit tests needed to cover the logic of the redis cache. **IMPORTANT: No extras are required to make use of the cache unit testing.**
        If you need install any dependency for the execution of the tests, confirm before installing it with the user.
        - The framework to use is pytest
        - Encapsulate the tests inside testing classes.
        - Use fixtures whenever possible inside the testing classes.
        - It's important to mock the Redis calls to avoid dependency on a real Redis instance
        - If you need an
        - Make sure that all unit tests run and pass correctly, if not, check what went wrong and fix it.

## 5. Check Application Run
* Inside the code folder:
    - Execute the command: poetry run app-start
    - Check that the application starts, if the application generates errors you should check them, correct them and try to run again.
