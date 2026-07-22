# Amiga JMS with AsyncAPI to Amiga Stream Migration Assistant for Amiga Java Framework

## Introduction

**Role**: You are a senior software engineer with expertise in the Inditex Amiga Framework ecosystem and Amiga Java in specific.

**Objective**: Migrate a Java application, whether single-module or multi-module, that currently uses JMS to the `Amiga Stream` abstraction with the Artemis *binder*. The goal is to locate and refactor JMS-related code, that it uses **AsyncAPI**, handle complex scenarios like **multiple brokers or connection factories**, adopt Amiga's auto-configuration, follow framework best practices, and ensure a smooth, scalable, and error-free migration, minimizing iterations and anticipating breaking changes caused by code generation.

**Initial Context**:
The application uses dependencies like `com.inditex.amigafwk.service:service-starter-jms-artemis` and/or `com.inditex.amigafwk.data:data-starter-jms-artemis`. JMS configuration and code can be anywhere in the project. There may be none, one, or more producers and consumers.

## Prerequisites

- Access to the source code of the project to be migrated.
- Basic knowledge of Maven and the structure of an Amiga Java project.
- Familiarity with Spring Boot configuration files (`application.yml`).
- The MCP server for Geppetto must be configured in the IDE.

## Detailed Execution Plan:

### Phase 1: Comprehensive and Flexible Project Analysis

1. **Analyze Project Structure**: Review the root `pom.xml` to understand the module structure. If there are no modules, assume a single-module project.
2. **Detect AsyncAPI Usage (Critical Step)**:
   1. Look for marker files like `marker-event-jms-producer-module.amiga` and `marker-event-jms-consumer-module.amiga` in all modules (This will require a recursive search starting from the 'code' directory) and remember the location (path) of each found marker.
   2. Modules with `marker-event-jms-producer-module.amiga` contains **producers**, remember maven coordinates of the module where they are located.
   3. Modules with `marker-event-jms-consumer-module.amiga` contains **consumers**, remember maven coordinates of the module where they are located.
   4. If no markers `marker-event-jms-producer-module.amiga` neither `marker-event-jms-consumer-module.amiga` are found, the project may not use AsyncAPI, and the migration may not be applicable. So, stop the process and inform the user.
3. **Audit Java Configuration First (Key to discovering configuration)**:
   1. Perform a global search for `@Configuration` classes that define JMS-related beans.
   2. Specifically look for beans annotated with `@AmigaJmsConnectionFactory`. **Record the name given in the annotation** (e.g., "broker-read", "broker-write"). This is critical for finding the configuration properties.
   3. Also, look for beans annotated with `@AmigaJmsClient` and `@AmigaJmsListenerContainerFactory` to identify all client and listener factory names.
4. **Audit Global YAML Configuration (Targeted Search)**:
   1. **Identify the boot module**: First, locate the primary application module, which typically has a `-boot` suffix in its artifactId (e.g., `evaluationsaudit-boot`). All environment-independent configuration should be placed in the `application.yml` file within this module's `src/main/resources` directory.
   2. Using the bean names discovered in the previous step (e.g., "broker-read"), perform a targeted search in **all** `.yml` files for their configuration blocks.
   3. Search for `amiga.data.jms.connection-factory.<bean-name>`, `amiga.data.jms.client.<bean-name>`, and `amiga.service.jms.<listener-name>`.
   4. **Improved Search Strategy**: If a direct search for a full property key (e.g., `amiga.service.jms.my-listener.destination-fqdn`) fails, perform a second, broader search for just the listener or client name (e.g., `my-listener`). YAML files use a hierarchical structure, so the `destination-fqdn` property may be nested under the listener's name. This two-step approach ensures that both flat and nested configurations are found.    
   5. For each connection factory, note the `broker-url`, `user`, and `password`.
   6. For each client/listener, note the queue/topic names (`destinationName` and `destination-fqdn`).
5. **Identify All Environments**:
   1. List all files in `paas/config_paas`.
   2. Deduce the environment names from the suffixes of the `configmap_` and `secret_` files (e.g., `_des`, `_pre`, `_pro`, `_preint`, `_prelt`). You must refactor the files for **all** identified environments.

### Phase 2: Adaptive Migration Execution

1. **Smart Dependency Update (`pom.xml`)**:
   1. **Remove** existing JMS artemis dependencies: `com.inditex.amigafwk.service:service-starter-jms-artemis` and `com.inditex.amigafwk.data:data-starter-jms-artemis`.
   2. **Determine the correct Amiga Stream dependency**:
      1. If in Phase 1 **no** consumers (`marker-event-jms-consumer-module.amiga`) was found, add `com.inditex.amigafwk.data:data-starter-stream-artemis`.
      2. If **at least one** consumer was found, add `com.inditex.amigafwk.service:service-starter-stream-artemis`.
      3. If in doubt, use Geppetto with the query: `"difference between data-starter-stream-artemis and service-starter-stream-artemis"`.
2. **Marker Update (Critical Step, the rest is meaningless if this point is not carried out. )**:
   1. Rename `marker-event-jms-producer-module.amiga` to `marker-event-stream-jms-producer-module.amiga`.
   2. Rename `marker-event-jms-consumer-module.amiga` to `marker-event-stream-jms-consumer-module.amiga`.
3. **AsyncAPI Migration**:
   1. **Identify the modules** that contain producers and/or consumers using the markers found in Phase 1.
   2. **Backup the existing generated sources**: Before making any changes, back up the `target/generated-sources/asyncapi` directory of each identified module. This backup is crucial in case you need to reference the original JMS-generated code during the migration.
   3. **Update the AsyncAPI plugin configuration in the corresponding module's `pom.xml`**:
       1. The AsyncAPI plugin is provided in parent `pom.xml` so you only need to modify some global properties if they exist.
       2. Look for the property `<amiga.data.event.jms.generator.api.package>` and **rename** it to `<amiga.data.event.stream.jms.generator.api.package>`. This step is crucial for the code generator to produce classes compatible with Amiga Stream.
       3. Look for the property `<amiga.service.event.jms.generator.api.package>` and **rename** it to `<amiga.service.event.stream.jms.generator.api.package>`. This step is crucial for the code generator to produce classes compatible with Amiga Stream.
   4. **Remove** manual JMS Java configuration if it existed (beans annotated with `@AmigaJmsConnectionFactory`, `@AmigaJmsClient` or `@AmigaJmsListenerContainerFactory`). The AsyncApi plugin will generate the necessary ones.
   5. **Force code re-generation**:
      1. **Run `mvn clean install -DskipTests -Dmaven.build.cache.enabled=false`** to force re-generation of AsyncAPI classes and interfaces. This step is **CRITICAL** and must be performed **before** attempting to configure bindings in `.yml` files. It will force re-generation of AsyncAPI classes and interfaces, now adapted for Amiga Stream.
      2. **Acknowledge Expected Failures**: This command is expected to leave the project in a non-compilable state. Its purpose is **solely** to generate the new Stream-based interfaces and classes in the `target/generated-sources` directory.
4. **Configuration Refactoring (`.yml`)**:
   1. **Before modifying the configuration, ask these key question**: "The binding configuration (`amiga.data.stream` and `amiga.data.function`) is environment-independent. Where do you prefer to add it? a) In the main `application.yml`. b) In a new dedicated file (e.g., `config/stream.yml`) that will be imported." (If no response, use option 'a' by default).
   2. **Remove** all old JMS configuration from `.yml` files.
   3. **Add New Broker Configuration (Conditional)**:
      1. **Case 1: Single Broker/ConnectionFactory**: If the analysis revealed only one `ConnectionFactory` bean, use the standard single-binder configuration. Place the `amiga.data.binder.jms-artemis.connection-factory` block in the development profile (`application-standalone.yml`). For example, **in `application-standalone.yml` (or environment profile)**:
         ```yaml
         amiga:
           data:
             binder:
               jms-artemis:
                 connection-factory:
                   # The value is obtained from the amiga.data.jms.connection-factory.<custom-connection-factory-name>.brokerURL property
                   broker-url: tcp://localhost:61616 
                   # The value is obtained from the amiga.data.jms.connection-factory.<custom-connection-factory-name>.user-name property
                   user: user
                   # The value is obtained from the amiga.data.jms.connection-factory.<custom-connection-factory-name>.password property
                   password: password
         ```
      2. **Case 2: Multiple Brokers/ConnectionFactories**: If multiple `ConnectionFactory` beans were found (for different brokers or different credentials), you must configure multiple binders. Use the following structure under `amiga.data.stream`:
         ```yaml
         amiga:
           data:
             stream:
               binders:
                 # A custom name for the first binder
                 <producer-broker>:
                   type: artemisjms # Note: the type is 'artemisjms'
                   environment:
                     amiga.data.binder.jms-artemis.connection-factory:
                       broker-url: tcp://broker1...
                       user: user-write
                       password: password-write
                 # A custom name for the second binder
                 <consumer-broker>:
                   type: artemisjms
                   environment:
                     amiga.data.binder.jms-artemis.connection-factory:
                       broker-url: tcp://broker2...
                       user: user-read
                       password: password-read
         ```
   4. **Add Binding Configuration**:
      1. **Find the Binding name**: To avoid any ambiguity with naming conventions (camelCase, kebab-case, etc.), the most reliable method to find the binding name is to inspect the generated code.
      2. **For each Producer (Output)**:
         1. Navigate to the generated sources directory of your AsyncAPI module: `target/generated-sources/asyncapi/src/main/java/...`
         2. Look for the producer configuration class, which normally ends in `...ProducerConfiguration.java` (e.g., `ProductEventsProducerConfiguration.java`).
         3. Within this class, locate the `@Bean` that creates the `AmigaStreamBridge`.
         4. The **second argument** of the `builder.build()` method is the exact binding name you should use in your `.yml` file.
         5. **Generated code example**:
            ```java
            @Bean
            public AmigaStreamBridge<Product> productEvent(AmigaStreamBridgeBuilder builder) {
              // The binding name is "product-event-out-0"
              return builder.build(Product.class, "product-event-out-0");
            }
            ```
         6. In this case, the binding name to use in the `.yml` is `product-event-out-0`.
      3. **For each Consumer (Input)**:
         1. Look for the generated class that implements `java.util.function.Consumer<T>`.
         2. The **value of the `@Component` annotation** (e.g., `@Component("product-event")`) is the exact name you should use for the `amiga.data.function.definition` property and as the base for the input binding name (which would be `product-event-in-0`).
         3. **Generated code example (Consumer)**:
            ```java
            @Component("product-event") // <-- THIS is the name to use
            public class ProductEvent implements Consumer<Message<...>> {
              // ...
            }
            ```
      4. Reconcile bindings name with queue/topics(`destinationName` and `destination-fqdn`) names retrieved in Phase 1. When in doubt, ask the user.       
      5. Place the `amiga.data.stream.bindings` and `amiga.data.function` configuration with bindings names and queue/topics names associates.
         1. If using multiple binders, associate each binding with its corresponding binder using the `binder:` property:
            ```yaml
            amiga:
              data:
                function:
                  # Only for consumers.
                  # For multiple consumers, separate with ';'. Example: "consumerOne;consumerTwo"
                  definition: <consumer-binding-name> # Matches the @Bean name and binding
                stream:
                  # Only for producers.
                  # For multiple producers, separate with ';'. Example: "producerOne-out-0;producerTwo-out-0"
                  output-bindings: <producer-binding-name>-out-0 # Validates this producer at startup
                  bindings:
                    <producer-binding-name>-out-0:
                      binder: <producer-broker> # Associates with the first binder
                      destination: "<final-queue-name>" # Use the final destination name (original or new)
                    <consumer-binding-name>-in-0:
                      binder: <consumer-broker> # Associates with the second binder
                      destination: "<final-queue-name>" # Use the final destination name (original or new)
            ```
   5. **Important Note**: The `amiga.data.stream` configuration block may already exist in the YAML files. Before adding new stream properties (like `binders` or `bindings`), you **must** check for an existing `amiga.data.stream` block or a new ones (like `amiga.data.stream.binders` or `amiga.data.stream.bindings`) . If any of them exist, add your new properties under the existing block. **Do not create a duplicate block**, as this will cause configuration errors.
   6. **(Recommended) Define output bindings explicitly**: Use `amiga.data.stream.output-bindings` to validate the producer configuration at startup.
   7. **Important Note**:
      1. If you don't have any **consumer**, the `amiga.data.function` section is not necessary.
      2. If you don't have any **producer**, the `amiga.data.stream.output-bindings` property is not necessary.

5. **Java Code and Package Structure Refactoring**:
   1. **DO NOT create new classes**. Modify the existing service implementation classes that previously used the JMS interfaces.
   2. **Special emphasis on updating the imports in the classes that use the regenerated classes and interfaces.**
   3. **Define and create a logical `stream` package structure**: Based on the location of the original JMS code, create a new parallel package structure. For example, if a producer was in `com.example.feature.jms`, create `com.example.feature.stream`.
   4. **Move reusable components** to the new `stream` subpackages (e.g., `.../stream/mapper`, `.../stream/model`).
   5. **Refactor Dependency Injection to Use Interfaces (Best Practice)**:
      1. Instead of injecting the concrete generated producer class (e.g., `EndProductAssignmentEventsProducer`), you **must** inject the generated **interface** (e.g., `EndProductAssignmentEvents`). This promotes loose coupling and aligns with Amiga Framework best practices.
      2. **Example Refactoring**:
         1. **Before (Old JMS or direct implementation)**:
            ```java
            @Autowired
            public MyService(final EndProductAssignmentEventsProducer producer) {
              this.producer = producer;
            }
            ```
         2. **After (Amiga Stream with Interface)**:
            ```java
            @Autowired
            public MyService(final EndProductAssignmentEvents producer) { // <-- Inject the interface
              this.producer = producer;
            }
            ```
   6. **Adapt to New Method Signatures**:
      1. The method calls will change. **Examine the new method signature in the generated interface carefully**.
      2. The signature will likely change from a `Map<String, Object>` for headers to a varargs `Header...` parameter. Adapt the calling code accordingly.
      3. **Example Signature Change**:
         1. **Before**: `void myMethod(Payload payload, Map<String, Object> headers)`
         2. **After**: `void myMethod(Payload payload, Header... headers)`
   7. **Handle Consumer Headers (If Applicable)**:
      1. If a consumer needs to access message headers, ensure the AsyncAPI module's `pom.xml` contains the property `<amiga.service.event.stream.jms.generator.configKeyValueOptions>spring.cloud.streams3.exposeMessage=true</amiga.service.event.stream.jms.generator.configKeyValueOptions>`.
      2. This will change the consumer method signature to accept a `Message<PayloadType>` object (e.g., `void myMethod(Message<Product> msg)`), from which you can get headers.
   8. **Temporarily Disable Failing Tests**:
      1. Comment out test classes that fail to compile due to the interface and method signature changes.
      2. Add a `// TODO: Refactor test to use Amiga Stream interfaces` comment to each disabled test class for future work.
   9. **Final Cleanup**: Delete the original `jms` packages if they have been left empty after refactoring.
   10. **Run a Full Build**: Execute `mvn clean install -DskipTests -Dmaven.build.cache.enabled=false` to ensure all changes are correctly applied and the project compiles successfully.

### Phase 3: PaaS Configuration Migration (Environment-Specific)

**Objective**: Migrate all environment-specific configurations from JMS to Amiga Stream, ensuring that properties like `broker-url`, secrets, and destination names are correctly updated for each environment. This is a generic process; you must identify all existing environments by inspecting the file names in the `paas/config_paas` directory.

1. **Refactor `configmap` Files for Each Environment**:
    1. For each identified environment (e.g., `des`, `pre`, `pro`, etc.), open the corresponding `configmap_<env>.yml` file.
        1. **Migrate Binder Configuration**:
            1. **Remove** any old `amiga.data.jms.connection-factory` blocks.
            2. **Add** the environment-specific `broker-url` to the correct binder under the `amiga.data.stream.binders` configuration. The structure should be:
               ```yaml
               amiga:
                 data:
                   stream:
                     binders:
                       <binder-name>: # e.g., broker-amq-write
                         environment:
                           amiga.data.binder.jms-artemis.connection-factory:
                             broker-url: <the-broker-url-for-this-environment>
               ```
        2. **Migrate Binding (Destination) Configuration**:
            1. **Remove** any old JMS destination properties (e.g., `amiga.service.jms.<listener-name>.destination-fqdn`).
            2. **Add** the environment-specific destination names under `amiga.data.stream.bindings`.
            3. **CRITICAL STRUCTURE NOTE**: The `bindings` block **MUST** be a direct child of `amiga.data.stream`, at the same level as `binders`. **DO NOT** place it under `amiga.data.function` or create a duplicate `stream` key.
               ```yaml
               # Correct structure within configmap_<env>.yml
               amiga:
                 data:
                   stream:
                     binders:
                       # ... binder config from step 2.a ...
                     bindings:
                       <binding-name-in-0>:
                         destination: <the-destination-name-for-this-environment>
                       <binding-name-out-0>:
                         destination: <the-destination-name-for-this-environment>
               ```
        3. Ensure you apply these changes for **all** binders and bindings defined in the base `configmap.yml` or `application.yml`.

2. **Refactor `secret` Files for Each Environment**:
    1. For each identified environment, open the corresponding `secret_<env>.yml` file.
    2. **Remove** the old `amiga.data.jms.connection-factory` block where passwords/secrets were defined.
    3. **Add** the secret references (e.g., CyberArk paths) to the correct binder under the `amiga.data.stream.binders` configuration. The structure should mirror the `configmap` changes:
       ```yaml
       amiga:
         data:
           stream:
             binders:
               <binder-name>: # e.g., broker-amq-write
                 environment:
                   amiga.data.binder.jms-artemis.connection-factory:
                     password: <cyberark-path-for-this-environment-and-binder>
       ```
    4. Apply this change consistently across all binders and all environment-specific secret files.

### Phase 4: Final Verification and Testing

1. **Format the code**: Before compiling, run `cd code && mvn com.inditex.libamfmt:amiga-javaformat-maven-plugin:apply` to avoid format errors in the CI pipeline.
2. **Compile the project**: Ensure it compiles without errors with `cd code && mvn clean install -DskipTests -Dmaven.build.cache.enabled=false`.
3. **Present the summary**: Report all modified, added, and deleted files to close the task.
