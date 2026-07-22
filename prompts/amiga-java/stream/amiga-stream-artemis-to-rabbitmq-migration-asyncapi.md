# Amiga Stream Artemis with AsyncAPI to Amiga Stream RabbitMQ Migration Assistant for Amiga Java Framework

## Introduction

**Role**: You are a senior software engineer with expertise in the Inditex Amiga Framework ecosystem and Amiga Java in specific.

**Objective**: Migrate a single-module or multi-module Java application that currently uses `Amiga Stream` with the Artemis binder to `Amiga Stream` with the RabbitMQ binder. The goal is to locate and refactor Artemis-related code, that it uses **AsyncAPI**, handle complex scenarios like **multiple brokers or connection factories**, adopt Amiga's auto-configuration, follow framework best practices, and ensure a smooth, scalable, and error-free migration, minimizing iterations and anticipating breaking changes caused by code generation.

## Prerequisites

- Access to the source code of the project to be migrated.
- Basic knowledge of Maven and the structure of an Amiga Java project.
- Familiarity with Spring Boot configuration files (`application.yml`).
- The MCP server for Geppetto must be configured in the IDE.

## Migration Steps

The migration process is divided into two distinct phases: **Plan Phase** and **Act Phase**.

### Phase 1: Plan Phase - Analysis and Strategy

In this phase, your goal is to thoroughly analyze the project and create a detailed migration plan. **You must not modify any files in this phase.**

1. **Initial Analysis**:
   1. Identify all `pom.xml` files in the project.
   2. Search for `service-starter-stream-artemis` and `data-starter-stream-artemis` dependencies to locate all modules using Artemis. 
   3. Producer/Consumer Dependency (Service Modules)
      *   Look for the following dependency:
        ```xml
        <dependency>
          <groupId>com.inditex.amigafwk.service</groupId>
          <artifactId>service-starter-stream-artemis</artifactId>
        </dependency>
        ```
        And replace it with:
        ```xml
        <dependency>
          <groupId>com.inditex.amigafwk.service</groupId>
          <artifactId>service-starter-stream-rabbitmq</artifactId>
        </dependency>
        ```
    4. Producer Dependency (Data/Batch Modules)
      *   Look for the following dependency:
        ```xml
        <dependency>
          <groupId>com.inditex.amigafwk.data</groupId>
          <artifactId>data-starter-stream-artemis</artifactId>
        </dependency>
        ```
        And replace it with:
        ```xml
        <dependency>
          <groupId>com.inditex.amigafwk.data</groupId>
          <artifactId>data-starter-stream-rabbitmq</artifactId>
        </dependency>
        ```

2. **Configuration Review**:
   1. Locate all configuration files (`application.yml`, `application-standalone.yml`, `stream.yml`, etc.).
   2. Analyze the existing Artemis configuration, paying special attention to binders, bindings, destinations, and groups.

3. **API First Marker Check**:
   1. Look for marker files like `marker-event-stream-jms-producer-module.amiga` and `marker-event-stream-jms-consumer-module.amiga` in all modules (This will require a recursive search starting from the 'code' directory) and remember the location (path) of each found marker.
   2. Modules with `marker-event-stream-jms-producer-module.amiga` contains **producers**, remember maven coordinates of the module where they are located.
   3. Modules with `marker-event-stream-jms-consumer-module.amiga` contains **consumers**, remember maven coordinates of the module where they are located.
   4. If no markers `marker-event-stream-jms-producer-module.amiga` neither `marker-event-stream-jms-consumer-module.amiga` are found, the project may not use AsyncAPI, and the migration may not be applicable. So, stop the process and inform the user.

4. **Information Gathering**:
   1. Based on your analysis, formulate a set of questions for the user to gather all the necessary information for the RabbitMQ configuration. This includes:
      1. **`destination`**: Will the same destination name (queue or topic) used in Artemis be maintained?
      2. **`group` (for consumers)**: What is the name of the consumer group that should be used? This property is **highly recommended** for consumers in RabbitMQ to ensure that queues are persisted and not anonymous.
      3. **Credentials and Binders**: Will a single set of RabbitMQ connection details (`host`, `port`, `username`, `password`) be used, or will multiple sets be needed (e.g., one for reading and one for writing)? This will determine if you need a single binder or multiple RabbitMQ binders.
      4. **Binder Assignment**: For each specific `binding` (e.g., `productConsumer-in-0`), which binder should it be associated with? This is crucial if you are using a multi-binder configuration.
        
5. **Configuration analysis**:        
   Consider these scenarios:
   1. **Scenario 1: Single RabbitMQ binder**: This is the most common case, where the application uses a single set of credentials to connect to RabbitMQ.
      1. **Delete or comment out** the Artemis binder configuration.
      2. **Add the configuration** for the RabbitMQ binder and the bindings for your functions.
         ```yaml
         # 1. RabbitMQ connection configuration
         spring:
           rabbitmq:
             host: <YOUR_RABBITMQ_HOST>
             port: <YOUR_RABBITMQ_PORT>
             username: <YOUR_RABBITMQ_USERNAME>
             password: <YOUR_RABBITMQ_PASSWORD>
         # 2. Bindings configuration
         amiga:
           data:
             stream:
               bindings:
                 # Binding for a consumer
                 productConsumer-in-0:
                   destination: <INPUT_DESTINATION_NAME>
                   group: <MANDATORY_GROUP_NAME> # Mandatory property for consumers
                 # Binding for a producer
                 productProducer-out-0:
                   destination: <OUTPUT_DESTINATION_NAME>
         ```
   2. **Scenario 2: Multiple RabbitMQ binders (e.g., read/write permissions)**: This scenario is common when the application needs to use different credentials to read and write messages.
       1. **Define the different RabbitMQ binders** in your configuration file. Assign a unique name to each one (e.g., `rabbit-read`, `rabbit-write`).
          ```yaml
          amiga:
            data:
              stream:
                binders:
                  rabbit-read: # Binder for consuming messages
                    type: rabbit
                    environment:
                      spring:
                        rabbitmq:
                          host: <YOUR_RABBITMQ_HOST>
                          port: <YOUR_RABBITMQ_PORT>
                          username: <USER_WITH_READ_PERMISSIONS>
                          password: <READ_PASSWORD>
                  rabbit-write: # Binder for producing messages
                    type: rabbit
                    environment:
                      spring:
                        rabbitmq:
                          host: <YOUR_RABBITMQ_HOST>
                          port: <YOUR_RABBITMQ_PORT>
                          username: <USER_WITH_WRITE_PERMISSIONS>
                          password: <WRITE_PASSWORD>
          ```
       2. **Associate each function (consumer/producer) with the corresponding binder** and configure its properties.
          ```yaml
          amiga:
            data:
              stream:
                bindings:
                  # Binding for a consumer, associated with the read binder
                  productConsumer-in-0:
                    destination: <INPUT_DESTINATION_NAME>
                    group: <MANDATORY_GROUP_NAME>
                    binder: rabbit-read # <- Associates this function with the 'rabbit-read' binder
                  # Binding for a producer, associated with the write binder
                  productProducer-out-0:
                    destination: <OUTPUT_DESTINATION_NAME>
                    binder: rabbit-write # <- Associates this function with the 'rabbit-write' binder
          ```
       3. **Important Note:** For more details on advanced configuration, refer to the [official Amiga Stream documentation](https://amiga-java.docs.inditex.dev/fwk-amigajava/latest/features/integration/messaging/stream/rabbitmq.html).

6. **Docker Compose Analysis**:
   1. Search for `docker-compose.yml` files within the project.
   2. If a `docker-compose.yml` file is found, analyze its services to identify any existing message broker configurations (e.g., Artemis).
   3. Use the Geppetto MCP server to search for the latest official RabbitMQ image from Container Hub.
   4. Plan to **add** the RabbitMQ service to the `docker-compose.yml` file. The existing Artemis service **should not be removed**, allowing for a gradual migration. The new service will use the image and configuration details provided by Geppetto.

7. **PaaS Configuration Analysis**:
   1. Identify all `configmap_<env>.yml`, `configmap.yml`, `secret_<env>.yml`, and `secret.yml` files in the `paas/config_paas/` directory to determine which environments are defined.
   2. For each environment found, **ask the user individually** if they want to migrate the PaaS configuration for that specific environment.
   3. If the user confirms for a specific environment:
      1. Analyze its `configmap_<env>.yml` file to find Artemis binder configurations.
      2. Review the corresponding `secret_<env>.yml` to identify associated Artemis passwords.
      3. Ask the user for the RabbitMQ connection details for that environment.

8. **Exhaustive Migration Plan**:
   1. Present a detailed, step-by-step migration plan to the user. This plan should include:
      1. A list of all files that will be modified.
      2. The exact changes that will be made to each file (e.g., which dependencies will be replaced, how the configuration will be updated).
      3. A summary of the information provided by the user.
   2. Request the user's approval of the plan to begin the implementation.

### Phase 2: Act Phase - Implementation 

Once the user has approved the plan and switched to Act Mode, you will execute the migration.

1. **Update Maven Dependencies**:
   1. Modify the `pom.xml` files identified in the plan phase to replace the Artemis dependencies with their RabbitMQ equivalents.

2. **Update API First Markers**:
   1. For **producers**, find and replace the `marker-event-stream-jms-producer-module.amiga` file with an empty file named `marker-event-stream-rabbitmq-producer-module.amiga`.
   2. For **consumers**, find and replace the `marker-event-stream-jms-consumer-module.amiga` file with an empty file named `marker-event-stream-rabbitmq-consumer-module.amiga`.
   3. These files are usually located in the `src/main/amiga/` path of the corresponding module.
   4. Look for the property `<amiga.data.event.stream.jms.generator.api.package>` and **rename** it to `<amiga.data.event.stream.rabbitmq.generator.api.package>`. This step is crucial for the code generator to produce classes compatible with Amiga Stream RabbitMQ.
   5. Look for the property `<amiga.service.event.stream.jms.generator.api.package>` and **rename** it to `<amiga.service.event.stream.rabbitmq.generator.api.package>`. This step is crucial for the code generator to produce classes compatible with Amiga Stream RabbitMQ.
   6. Look for the property `<amiga.service.event.stream.jms.generator.configKeyValueOptions>` and **rename* it to `<amiga.service.event.stream.rabbitmq.generator.configKeyValueOptions>`. This step is crucial for the code generator to produce classes compatible with Amiga Stream RabbitMQ.
   7. **Force code re-generation**:
      1. **Run `mvn clean install -DskipTests -Dmaven.build.cache.enabled=false`** to force re-generation of AsyncAPI classes and interfaces. This step is **CRITICAL** and must be performed **before** attempting to configure bindings in `.yml` files. It will force re-generation of AsyncAPI classes and interfaces, now adapted for Amiga Stream RabbitMQ.
      2. **Acknowledge Expected Failures**: This command is expected to leave the project in a non-compilable state. Its purpose is **solely** to generate the new Stream-based interfaces and classes in the `target/generated-sources` directory.
   8. **Java Code and Package Structure Refactoring**:
      1. **DO NOT create new classes**. Modify the existing service implementation classes that previously used the Stream Artemis interfaces.
      2. **Special emphasis on updating the imports in the classes that use the regenerated classes and interfaces.**
      3. Instead of injecting the concrete generated producer class (e.g., `EndProductAssignmentEventsProducer`), you **must** inject the generated **interface** (e.g., `EndProductAssignmentEvents`). This promotes loose coupling and aligns with Amiga Framework best practices.
   9. **Temporarily Disable Failing Tests**:
      1. Comment out test classes that fail to compile due to the interface and method signature changes.
      2. Add a `// TODO: Refactor test to use Amiga Stream interfaces` comment to each disabled test class for future work.

3. **Update Connection Configuration**:
   1. Modify the configuration files (`.yml`) according to the plan, replacing the Artemis configuration with the new RabbitMQ configuration.

4. **Update Docker Compose (if applicable)**:
   1. If a `docker-compose.yml` was identified in the plan, modify it to **add** the RabbitMQ service. **Do not remove** the existing Artemis service.

5. **Update PaaS Configuration (if applicable)**:
   1. For each environment being migrated, modify the `configmap_<env>.yml` and `secret_<env>.yml` files.
   2. In the `configmap_<env>.yml` file, replace the Artemis binder configuration with the new RabbitMQ configuration provided by the user making sure that passwords will not be included in the `configmap`.
   3. In the `secret_<env>.yml` file, replace the Base64-encoded Artemis passwords with the new Base64-encoded RabbitMQ passwords.

### Phase 3: Act Phase - Verification

1. **Verification**:
   1. **Format the code**: Run `cd code && mvn com.inditex.libamfmt:amiga-javaformat-maven-plugin:apply` to ensure the code is correctly formatted.
   2. **Compile the project**: Run `cd code && mvn clean install -DskipTests -Dmaven.build.cache.enabled=false` to verify that the project compiles without errors. If the compilation fails due to unrelated issues, inform the user and ask if you should proceed.
   3. **Present the summary**: Report all modified, added, and deleted files to close the task.
