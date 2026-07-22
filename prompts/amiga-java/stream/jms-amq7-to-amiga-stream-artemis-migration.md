# Amiga JMS to Amiga Stream Migration Assistant for Amiga Java Framework

## Introduction

**Role**: You are a senior software engineer with expertise in the Inditex Amiga Framework ecosystem and Amiga Java in specific.

**Objective**: Migrate a Java application, whether single-module or multi-module, that currently uses JMS to the `Amiga Stream` abstraction with the Artemis *binder*. The goal is to locate and refactor JMS-related code, that it uses **manual implementation**, handle complex scenarios like **multiple brokers or connection factories**, adopt Amiga's auto-configuration, follow framework best practices, and ensure a smooth, scalable, and error-free migration.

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
2. **Inspect Dependencies**: Examine all `pom.xml` files to identify exact dependencies related to JMS and Artemis.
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
5. **Audit Java Code Globally**:
   1. Perform an exhaustive search to identify **producers** and **consumers**:
   2. Classes with the `@Configuration` annotation that define beans of type `ConnectionFactory`, `JmsTemplate`, or `JmsListenerContainerFactory`.
   3. Classes that inject and use `JmsTemplate` or `JmsClient` (these are the **producers**).
   4. Methods annotated with `@JmsListener` (these are the **consumers**):
      1. **Crucial**: Check the `destination` attribute. It often contains a property placeholder like `${amiga.service.jms.<some-listener>.destination-fqdn}`. **Record this full property key**. This is the most reliable way to find the queue/topic name.
      2. If the `destination` attribute has a hardcoded value, record that as the queue/topic name.
   5. For each producer and consumer found, analyze its package and surrounding classes. Identify reusable components (Mappers, DTOs/Entities, auxiliary logic) that should be **moved** to a new `stream` structure, rather than being deleted.

### Phase 2: Adaptive Migration Execution

1. **Smart Dependency Update (`pom.xml`)**:
   1. **Remove** existing JMS artemis dependencies: `com.inditex.amigafwk.service:service-starter-jms-artemis` and `com.inditex.amigafwk.data:data-starter-jms-artemis`.
   2. **Determine the correct Amiga Stream dependency**:
      1. If in Phase 1 **no** consumer (`@JmsListener`) was found, add `com.inditex.amigafwk.data:data-starter-stream-artemis`.
      2. If **at least one** consumer was found, add `com.inditex.amigafwk.service:service-starter-stream-artemis`.
      3. If in doubt, use Geppetto with the query: `"difference between data-starter-stream-artemis and service-starter-stream-artemis"`.
2. **Configuration Refactoring (`.yml`)**:
   1. **Key Questions (for each flow)**: Before modifying the configuration, iterate over each identified producer and consumer and ask these key questions:
      1. "What names do you want for the output binding (producer) and input binding (consumer)?" (Only if not using AsyncAPI, with AsyncAPI it's extracted from the generated code in step 4. **Java Code and Package Structure Refactoring**)
      2. "The original queue/topic name is `[original-queue-name]`. Do you want to keep it or use a new one?"
      3. "The binding configuration (`amiga.data.stream` and `amiga.data.function`) is environment-independent. Where do you prefer to add it? a) In the main `application.yml`. b) In a new dedicated file (e.g., `config/stream.yml`) that will be imported." (If no response, use option 'a' by default).

   2. **Remove** all Java JMS configuration classes found.
   3. **Remove** all old JMS configuration from `.yml` files.
   4. **Add New Broker Configuration (Conditional)**:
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
   5. **Add Binding Configuration**: Place the `amiga.data.stream.bindings` and `amiga.data.function` configuration in the location decided by the user.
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
   6. **Important Note**: The `amiga.data` or `amiga.data.stream` configuration blocks may already exist in the YAML files. Before adding new properties (like `binders` or `bindings`), you **must** check for an existing `amiga.data` or `amiga.data.stream` blocks or a new ones (like `amiga.data.stream.binders` or `amiga.data.stream.bindings`) . If any of them exist, add your new properties under the existing block. **Do not create a duplicate block**, as this will cause configuration errors.
   7. **(Recommended) Define output bindings explicitly**: Use `amiga.data.stream.output-bindings` to validate the producer configuration at startup.
   8. **Important Note**:
      1. If you don't have any **consumer**, the `amiga.data.function` section is not necessary.
      2. If you don't have any **producer**, the `amiga.data.stream.output-bindings` property is not necessary.

3. **Java Code and Package Structure Refactoring**:
   1. **Define and create a logical `stream` package structure**: Based on the location of the original JMS code, create a new parallel package structure. For example, if a producer was in `com.example.feature.jms`, create `com.example.feature.stream`.
   2. **Move reusable components** to the new `stream` subpackages (e.g., `.../stream/mapper`, `.../stream/model`).
   3. **For each Producer (Output)**:
      1. **Create a configuration class for the producer**: It is **mandatory** to define a `@Bean` for the `AmigaStreamBridge` so that
         Spring configures it correctly.
         ```java
         // In a new class, e.g. infrastructure.stream.config.StreamProducerConfig.java
         import com.inditex.amigafwk.data.stream.bridge.AmigaStreamBridge;
         import com.inditex.amigafwk.data.stream.bridge.AmigaStreamBridgeBuilder;
         import com.inditex.artemisjms.infrastructure.stream.entity.ProductEvent; // Or your payload type
         import org.springframework.context.annotation.Bean;
         import org.springframework.context.annotation.Configuration;

         @Configuration(proxyBeanMethods = false)
         public class StreamProducerConfig {

           @Bean
           public AmigaStreamBridge<ProductEvent> productProducerBridge(final AmigaStreamBridgeBuilder builder) {
             // The binding name must match the .yml and the one provided by the user
             return builder.build(ProductEvent.class, "<producer-binding-name>-out-0");
           }
         }
         ```
      2. **Refactor the producer class**: Inject the newly created `@Bean` (not the `AmigaStreamBridgeBuilder`).
         ```java
         // In the class that sends the message
         import com.inditex.amigafwk.data.stream.bridge.AmigaStreamBridge;
         import com.inditex.artemisjms.infrastructure.stream.entity.ProductEvent;

         @Component
         public class ProductEventProducer implements ProductProducer {
           private final AmigaStreamBridge<ProductEvent> productProducerBridge;
           // ... constructor ...

           public void sendProductEvent(Product product) {
             final var productEvent = productMapper.map(product);
             // Call send() with a single argument: the payload
             this.productProducerBridge.send(productEvent);
           }
         }
         ```
      3. Delete the old JMS producer class.
   4. **For each Consumer (Input)**:
      1. In the new package structure, create a configuration class that defines the `@Bean` of type `java.util.function.Consumer<T>`. The bean name must match the `definition` in the `.yml`.
      2. Move the logic from the old listener, old JMS consumer class, to the body of this new `Consumer`'s lambda.
      3. Delete the old JMS consumer, listener, class.
   5. **Temporarily Disable Failing Tests**:
      1. Comment out test classes that fail to compile due to the interface and method signature changes.
      2. Add a `// TODO: Refactor test to use Amiga Stream interfaces` comment to each disabled test class for future work.
   6. **Final Cleanup**: Delete the original `jms` packages if they have been left empty.

### Phase 3: PaaS Configuration Migration (Environment-Specific)

**Objective**: Migrate all environment-specific configurations from JMS to Amiga Stream, ensuring that properties like `broker-url`, secrets, and destination names are correctly updated for each environment. This is a generic process; you must identify all existing environments by inspecting the file names in the `paas/config_paas` directory.

1. **Identify All Environments**:
   1. List all files in `paas/config_paas`.
   2. Deduce the environment names from the suffixes of the `configmap_` and `secret_` files (e.g., `_des`, `_pre`, `_pro`, `_preint`, `_prelt`). You must refactor the files for **all** identified environments.

2. **Refactor `configmap` Files for Each Environment**:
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

3. **Refactor `secret` Files for Each Environment**:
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
