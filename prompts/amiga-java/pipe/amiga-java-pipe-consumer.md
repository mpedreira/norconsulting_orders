# Pipe prompt for Amiga Java Framework

## Introduction

PIPE is the Inditex business-events and streaming platform based on Apache Kafka. Its primary use cases include the transmission of business events, communication between services, and data streaming.

It is responsible for sending and receiving business event messages so that services can communicate with each other, establishing a channel for data streaming.

This document provides comprehensive guidelines on configuring consumers, producers, topic management and various operations within the PIPE platform.

## Configure a PIPE consumer.

When configuring a PIPE consumer for Amiga Java Framework project, the following operations MUST be performed:

- It is MANDATORY to ask the user whether they want to perform a complete consumer configuration or only configure the PIPE folder configuration if the user has not provided any project-related context. In case the user wants you to do the whole process, you MUST perform the steps explained in the specific project PIPE consumer configuration rules. Once the specific rules are performed successfully, proceed with the following rules explained in this document.

### Framework consumer configuration

#### Check Framework Architecture

It is MANDATORY to check the framework architecture, you MUST detect if the project is a multi-module or mono-module maven project. Depending on the architecture, follow the specific rules:

#### Maven multi-module Architecture

- Add the dependency of the API that is going to be consumed. To do this, you MUST ask the user to provide de dependency information (groupId, artifactId, version) if not already given. Configure the version value as a property variable. Add this dependency to the main `pom.xml` file if it exists.
- Create a new maven module to set up the consumer configuration and add the module to the parent `pom.xml`. Ask the user the name of the module.
- Perform the following `java_search` to the existant mcp in order to receive the info on how to configure the consumer: "How to configure a PIPE consumer using the framework code autogeneration". You MUST collect the following information:
  - Maven module dependencies.
  - Every marker file to add and the path in which they have to be created.
  - Amiga Streams `bindings` and `function` configuration.
- After performing the search (MANDATORY), add the module depencies that have been collected into the created module `pom.xml`.
- Create the marker files under the collected path and add a coment with `#` specifying that they are marker files.
- It is MANDATORY to check that the marker files have been created even if the operation was sucessful. If the files do not exist, create them using the `touch` command.
- Add the consumer `bindings` configuration in the `application-standalone.yml` file. Take into account that `content-type` configuration MUST NOT BE CONFIGURED for consumers.
  - When adding configurations under a commong key (e.g., `amiga:`), it is MANDATORY to locate the existing root key in the file. New sub-configurations MUST be added as direct children if the root key already exists.
  - Pay meticulous attention to YAML's hierarchical structure and indentation. New blocks must be correctly nested under their intended parent keys, aligning with the indentation level of sibling keys
  - Ask the user for the topic destination value.
  - For the consumer group destination value, suggest to use the literal `${metadata.jirakey}-${metadata.platformgroup}-${metadata.tenant}-${metadata.environment}`.
  - For the binding name, use the naming convention for consumers.
  - Any additional information that may have been requested by the user.
- Install the module that was created created to generate the interface and event class sources. Do not install the whole project as it is not necessary.
- Considering the project's architecture and the `README.md` file, suggest the user to create this implementer in the module whose task is to implement the output ports and allows outsiders to access the in ports by implementing adapters of those interfaces with the chosen technology stack.
- Read the content of every file inside the generated-sources folder (every interface and class) and collect the information needed to create the implementer. Pay close attention to imports of each class.
- Create the generated consumer interface implementer. Follow these steps:
  - Add the created pipe module dependency into the module that is going to implement the interface.
  - After adding the dependency (as detailed in the preceding steps), it is MANDATORY to re-examine this updated `pom.xml` to check if this module also contains configurations for other pre-existing REST or async services or clients. If such configurations for multiple services/clients are found alongside the new consumer setup, you MUST perform the following java_search: "Generation of several services in the same module" and configure the pom.xml accordingly to ensure proper integration of all services. __BE AWARE that you are adding an async PIPE client when adding the new module dependency, so if you find another service/client you will have to perform the operations__.
- __Crucially, you MUST read the content of the generated interface file__ (search within the generated sources for the interface and event class sources in the consumer module) to ascertain:
  - The exact name(s) of the method(s) to be implemented.
  - The precise Fully Qualified Class Name (FQCN) of all parameter types for these methods (e.g., `com.inditex.swdelivery.cdtool.eventmanager.deployment.v1.DeploymentEvent` instead of a similarly named class from a different package).
- "Create a new Java class in the agreed-upon package. This class MUST implement the identified generated interface."
- "The implementing class MUST override all methods from the interface, using the __exact method names, parameter types (using the precise FQCNs identified from the interface file), and return types__ as defined in the generated interface. Initially, the method bodies can be left blank (e.g., with a log statement and a TODO comment)."
- "Do NOT implement any methods other than those defined in the generated interface."
- Perform any other action that may have been requested by the user.

#### Maven mono-module Architecture

- Perform the following `java_search` to the existant mcp in order to receive the info on how to configure the consumer: "How to configure a PIPE consumer using the framework code autogeneration". You MUST collect the following information:
  - Maven module dependencies.
  - Every marker file to add and the path in which they have to be created.
  - Amiga Streams `bindings` and `function` configuration.
- After performing the search (MANDATORY), add the API and the rest of necessary dependencies into the main `pom.xml` file. Configure the version value as a property variable
- Create the marker files under the collected path and add a coment with `#` specifying that they are marker files.
- It is MANDATORY to check that the marker files have been created even if the operation was sucessful. If the files do not exist, create them using the `touch` command.
- Add the consumer `bindings` configuration in the `application-standalone.yml` file. Take into account that `content-type` configuration MUST NOT BE CONFIGURED for consumers.
  - When adding configurations under a commong key (e.g., `amiga:`), it is MANDATORY to locate the existing root key in the file. New sub-configurations MUST be added as direct children if the root key already exists.
  - Pay meticulous attention to YAML's hierarchical structure and indentation. New blocks must be correctly nested under their intended parent keys, aligning with the indentation level of sibling keys
  - Ask the user for the topic destination value.
  - For the consumer group destination value, suggest to use the literal `${metadata.jirakey}-${metadata.platformgroup}-${metadata.tenant}-${metadata.environment}`.
  - For the binding name, use the naming convention for consumers.
  - Any additional information that may have been requested by the user.
- After adding all required dependencies for the new PIPE consumer to the main pom.xml file (as detailed in the preceding steps), it is MANDATORY to re-examine this updated `pom.xml` to check if the project also contains configurations for other pre-existing REST or async services or clients. If such configurations for multiple services/clients are found alongside the new consumer setup, you MUST perform the following java_search: "Generation of several services in the same module" and configure the pom.xml accordingly to ensure proper integration of all services.
- Install the project to generate the interface and event class sources. Use the operation -DskipTests
- Considering the project's architecture and `README.md' file, suggest the user which package to use for the implenter. You MUST ask the user whether he agrees or wants to create it in another package.
- __Crucially, you MUST read the content of the generated interface file__ (search within the generated sources for the interface and event class sources in the consumer module) to ascertain:
  - The exact name(s) of the method(s) to be implemented.
  - The precise Fully Qualified Class Name (FQCN) of all parameter types for these methods (e.g., `com.inditex.swdelivery.cdtool.eventmanager.deployment.v1.DeploymentEvent` instead of a similarly named class from a different package).
- "Create a new Java class in the agreed-upon package. This class MUST implement the identified generated interface."
- "The implementing class MUST override all methods from the interface, using the __exact method names, parameter types (using the precise FQCNs identified from the interface file), and return types__ as defined in the generated interface. Initially, the method bodies can be left blank (e.g., with a log statement and a TODO comment)."
- "Do NOT implement any methods other than those defined in the generated interface."
- Perform any other action that may have been requested by the user.

### Pipe configuration

- Perform the following `generic_search` to the existent mcp to generate the pipe folder configuration (The pipe folder HAS to be created at root level): "Setup a consumer's PIPE topic folders and consumer object". You MUST only collect the data of the `pipe` project and save the following info:
 - `pipe.yml` file configuration and possible values for each config.
 - Folder scaffolding and configuration values for consumer objects, both for region and clusters (be aware that only one of the region/cluster configuration can be configured at a time, but not both for the same topic).
 - platform-groups available values.
 - tenants available values.
 - environments available values.
 - Any additional information that may have been requested by the user.
- Create the pipe initial scaffolding. It is MANDATORY to ask the user which environments they want to configure and provide the available values.
- Create the `pipe.yml` file and check with the user the values to add. It is MANDATORY to provide the user with the available values.
- Taking into account the environments chosen by the user, create the remaining folders and configuration files.
- For each environment configuration file, ask the user the topics to configure as well as the region or cluster.
- Perform any other action that may have been requested by the user.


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