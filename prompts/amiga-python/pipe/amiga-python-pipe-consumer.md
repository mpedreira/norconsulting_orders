# Rules for Implementing a Kafka Pipe Consumer with Avro using Amiga Python Framework

This document describes the steps and best practices for implementing a Kafka Consumer application that uses pipe configuration and Avro serialization, within the Amiga Python Framework ecosystem.

## 0. Preliminary Considerations and Information Requirements

* **Command Execution**: All Poetry commands (e.g., `poetry install`, `poetry run`) must be executed from the `code/` directory of the project.
* **Code Standards**:
  * Python code and comments must be in **English**.
  * Verify that your implementation follows all Amiga Python Framework best practices and conventions, including the use of absolute paths in imports.
  * Strictly follow PEP 8 style guides.
  * Use `snake_case` for variable names, functions, modules, and configuration properties.
  * Code formatting must comply with the project's linting and formatting configurations as defined in `pyproject.toml` (e.g., using tools like Ruff).
  * No configure logging

## 1. Dependency Management

1. **Consult Amiga Python Framework Documentation**:
    * Use `python_search` to search for information on "Amiga Python Framework Kafka consumer".
    * Identify the necessary dependencies and extras for Kafka messaging with Avro (e.g., `kafka-msg`).
2. **Verify `pyproject.toml`**:
    * Review the `code/pyproject.toml` file to see if the necessary dependencies and extras are already declared.
3. **Add/Update amiga python framework Dependencies (If necessary)**:
    * If dependencies or extras are missing, add them to the `[tool.poetry.dependencies]` section in `code/pyproject.toml`.
    * Example: `fwk-amigapython = {version = "^X.Y.Z", extras = ["kafka-msg"]}`
4. **Message Avro Dependency**:
        **Required Information (Ask the user)**:
        * Always ask the user for the specific event message dependency to use, this information its the most important.
        * Ask for the version if not specified (the latest available will be assumed).
5. **Update Lock File and Install**:
    * From the `code/` directory, execute:

        ```bash
        poetry lock --no-update
        poetry install
        ```

## 2. Deployment of the Kafka Ecosystem

* **Verify Existing Environment**: Check if Zookeeper, Kafka, and Schema Registry Docker containers are already running and accessible.
* **If a Kafka environment does not exist**:
    1. **Search Images in ContainerHub**: Use the `containerhub_search` tool to find the latest corporate Docker images for:
        * Zookeeper
        * Kafka
        * Schema Registry
    2. **Download Images**: Perform a `docker pull` of the found images. Do not continue until all images have been downloaded.
    3. **Create `docker-compose.yml`** if exists, update it with the following services:
        **NO healthcheck needed**.
        * Generate a `docker-compose.yml` file (e.g., in `resources/kafka/docker-compose.yml`).
        * Define services for Zookeeper, Kafka, and Schema Registry. **CRITICAL** use the examples defined properties.
        * **IMPORTANT**: Ensure the correct dependency order:
            * Kafka must depend on Zookeeper being healthy (**MUST** `condition: service_healthy`).
            * Schema Registry must depend on Kafka being healthy (**MUST** `condition: service_healthy`) and volume with the `./schema_registry:/tmp/data` value.
        * Including the volumes for the images, **CRITICAL** schema_registry volume is mandatory.
        * Expose the necessary ports (e.g., Zookeeper `2181`, Kafka `30810`, Schema Registry `31210`),
            **IMPORTANT** Make sure not to use as exposed ports 8080, 8081 or 9020 for any configuration in the docker.
    4. **schema_registry structure folder**
        * Check if the directory path `schema_registry/schemas/` exists in the same hierarchy as the `docker-compose.yml` file, if it does not exist it must be created.
    5. To determine the correct `module` and `file` property, **THE FOLLOWING STEPS MUST BE STRICTLY FOLLOWED. UNDER NO CIRCUMSTANCES SHOULD THIS VALUE BE INFERRED OR ASSUMED**:
        1. Locate the project's virtual environment directory, use the command poetry env info -p to retrieve the folder.
        2. Within the virtual environment, navigate to the site-packages folder corresponding to the event message dependency (**IMPORTANT** It's the introduced by the user in the `Message Avro Dependency` rule section), this name is the value of the `module` property
        3. **IMPORTANT* Always copying the dependency folder and all the content even if there are already folders (**Except** _schema_registry_subjects folder and its content.) inside the **MUST** `schema_registry/schemas` structure folder.

        4. The `avro_file` property value is obtained by setting the relative path from the `_schema_registry_subjects` and inside the virtual environment, the event message dependency folder, the file that meets the *_envelop.avsc searched RECURSIVELY from `_schema_registry_subjects` folder, if there is more than one show the user the options to choose from.
    6. **Start Containers**: Execute `docker compose -f resources/kafka/docker-compose.yml up -d` from the project root.
    7. **Check Containers**: ABSOLUTELY CRITICAL: Check that the containers that have been created are up and running correctly. This step MUST succeed. ANY ERRORS HERE PREVENT CONTINUATION, so you must fix them.
    8. **Obtain Connection Details**: Note down Kafka's `bootstrap_servers` (e.g., `localhost:30810`) and the Schema Registry URL (e.g., `http://localhost:31210`).
                                       These will be used in the application configuration.

## 3. Kafka Consumer Implementation

1. **Consult Specific Documentation**:
    * Use `python_search` for "Amiga Python Framework Kafka pipe consumer Avro implementation" to get detailed guides and code examples.
2. **Create the Consumer Service**:
    * Never modify the .avsc avro files.
    * Implement a service for consume all messages with the consumer logic (e.g., `code/your_app_name/kafka_consumer_service.py`).
    * Use the Amiga Python Framework pipe configuration to define the consumer.
    * Ensure correct Avro message deserialization using the provided schema (file or Schema Registry).
        if not registered includes the property `registered_avro` in the configuration.
3. **Application Configuration (`application-configmap.yml` or `application.yml` from the `code/` directory of the project.)**:
    * **IMPORTANT**: The properties must be referenced to the kafka consumer component.
    * **Kafka Topic Name**: Required Information (Ask the user), Specify the topic from which the consumer will read messages (e.g., `meccano.global.des.core.pipe-sample.public.v1`).
    * All properties must be documented in Amiga Python Framework, exist in the project code, or be derived from official examples. Do not invent properties; they must reference the Kafka consumer.
    * check if the subject of the avro file is registered in schema registry, if not, include the property `registered_avro` is false in the configuration.
    * Add the consumer pipe configuration under `amiga.messaging.consumers.<consumer_name>`:

        ```yaml
        amiga:
          messaging:
            consumers:
              your_consumer_pipe_name:
                group.id: sample
                bootstrap.servers: "localhost:30810" # Use value from the deployed environment
                module: module_path # Python module path where the .avsc file is located
                avro_file: path/message.avsc # Name of the .avsc file
                topics:
                    - meccano.global.des.core.pipe-sample.public.v1 # The provided topic
                schema_registry:
                    url: http://localhost:31210 # Replace it with your Schema Registry URL
                message_type: avro
                registered_avro: true
                # ... other Kafka configuration properties (security_protocol, sasl_mechanism, etc.)
        ```

    * Ensure that `bootstrap.servers` and schema registry `url` (if applicable) match the deployed Kafka environment.

## 4. Code Quality and Validation

1. **Code Formatting**: From the `code/` directory, execute:

    ```bash
    poetry run format
    ```

2. **Static Analysis (Linting)**: From the `code/` directory, execute:

   ```bash
   poetry run lint-fix
   ```

3. **Project Verification**: From the `code/` directory, execute: **CRITICAL**: This command MUST finish successfully. Correct any reported errors before continuing.

   ```bash
   poetry run verify
   ```

## 5. Unit Tests

1. **Create Test Files**:
    * Add unit tests in the `code/tests/unit/` directory (e.g., `code/tests/unit/test_kafka_consumer_service.py`).
2. **Write Tests**:
    * Important use `pytest` as the testing framework.
    * Encapsulate the tests inside testing classes.
    * Use fixtures whenever possible inside the testing classes.
    * **Mock Dependencies**: Mock interactions with Kafka and any other external dependencies (e.g., Schema Registry, databases, other services) using `unittest.mock` or `pytest-mock`.
    * Test the consumer's message processing logic, including:
        * Correct deserialization of Avro messages.
        * Handling of different message types (if applicable).
        * Error handling.
3. **Run Tests**:
    * Ensure all unit tests pass. This is normally covered by `poetry run verify`.
    * If not pass, check what went wrong and fix it.

## 6. Application Execution Verification

1. **Start the Application**: From the `code/` directory, execute:

    ```bash
    poetry run app-start
    ```

2. **Review Logs**:
    * Verify that the application starts correctly without errors.
    * Check the logs to ensure the Kafka consumer successfully connects to the specified topic.

Following these rules ensures a robust, maintainable implementation aligned with Amiga Python Framework practices.
