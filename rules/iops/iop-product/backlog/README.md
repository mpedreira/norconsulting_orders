# AI-Powered Backlog Generation

This is a set of instructions and templates for Product Owners and development teams to streamline the process of backlog creation and management using an AI assistant like GitHub Copilot. It provides a structured approach with pre-defined instructions and templates to ensure consistency and quality in the generated artifacts within a local VS Code workspace.

## Overview

The core idea is to provide the AI agent with a set of detailed instructions and functional documentation, enabling it to generate well-formed Initiatives, Epics, and User Stories that align with your project's specific context and standards.

This template is designed to be used directly within a VS Code environment where the AI agent can access the local file system.

## Key Features

-   **Agent-driven Generation**: The agent's behavior is controlled by a `chatmode.md` file and supplementary markdown files located in `.github/instructions`.
-   **Structured Backlog**: Generated items are organized into a clear `backlog/` directory structure.
-   **Context-Awareness**: The agent uses the documentation in the `docs/` folder to understand the product's functional landscape.
-   **Customizable Templates**: Jira-ready templates for Initiatives, Epics, and User Stories are provided.

## Getting Started

1.  **Set Up Your Workspace**: Create a new, empty folder on your local machine and open it in VS Code.
2.  **Add the Agent Configuration**: Create a `.github` directory. Inside, copy both [chatmodes](./chatmodes) and [instructions](./instructions) folders. Incule [jira-rules](../../../atlassian/jira-rules.md) inside `instructions` folder.
3.  **Review the Configuration**: Familiarize yourself with `chatmode.md` and the files in `.github/instructions`. These files dictate the agent's workflow, rules, formats, and templates.
4.  **Customize for Your Project**: This is the most critical step. You must adapt the provided instructions and generate documentation to fit your project's needs.

## Customization

To make this template work for your project, you need to customize the following:

### 1. Functional Documentation

The agent's effectiveness is directly proportional to the quality of the context you provide.

-   **Add Your Docs**: Place your project's existing functional documentation into the `docs/functional-documentation/` directory.
-   **(Optional) Update the Master Overview**: Create an extra instrunctions file `.github/instructions/product-functional-overview.instructions.md` summarizing the basic and minimal information of your product. Reflect your domains, key entities, and business objectives. This info is automatically available in each agent interaction.

### 2. Jira and Workflow Instructions

-   **Ticket Templates**: Adjust the templates in `epics.instructions.md`, `initiatives.instructions.md`, and `user-story.instructions.md` if your team uses different formats or you need extra considerations.
-   **Jira Configuration**: Modify `.github/instructions/jira-creation.instructions.md` and `.github/instructions/jira.instructions.md` to provide your Jira project keys, custom field IDs, workflow statuses or any other customization.

### 3. Agent and Instructions

-   **`chatmode.md`**: This file, located in the `.github` directory, defines the agent's workflow, and its core instructions. You can customize this file to change the agent's behavior, the workflow, rules, the avalable tools and the AI model used. `Gemini 2.5 Pro` has been set by default. GPT-5 has been tested with also very good results. And maybe Claude Sonnet produce better results for in amore technical context like a BC. Simply try and decide which one is better for you. 

-   **Instruction Files**: You can add, remove, or modify the `.md` files in the `instructions` directory. For example, you could add a new file with specific rules for a new type of ticket.

## How to Use

Once you have customized the template, you can start generating backlog items.

**Example Workflow:**

1.  **Select the Agent Mode**: Open the GitHub Copilot Chat interface in VS Code. At the bottom of the conversation panel, click on the mode selector (it might show "Ask" by default) and choose the agent defined by your `chatmode.md` file (`Backlog` if it's no renamed).
2.  **Open the Chat**: With your custom agent selected, you can now start the conversation.
3.  **Make a Request**: Ask the agent to create a new backlog item. Be specific in your request.
4.  **Review and Validate**: The agent will ask clarifying questions and then present a Jira-ready description for your validation, following the rules defined in your instructions.
5.  **Iterate**: Ask the agent to break down the initiative into epics, and then the epics into user stories.
6. **Create in Jira**: If Jira MCP is configured, you can ask the agent to create the tickets directly into Jira. 

## Recommendations

-   **Start Small**: Begin by documenting one or two functional domains and creating a few backlog items.
-   **Be Explicit**: The more explicit your instructions and documentation, the better the results. Avoid ambiguity.
-   **Iterate on Instructions**: As you work with the agent, you will identify areas where your instructions can be improved. Treat your instruction files as living documents.
-   **Configure Jira MPC**: . Very easy to use. You can follow [Moya Documentation](https://moya.docs.inditex.dev/moya/latest/mcps/atlassian.html).

---

Happy backlog generating!

---



# AI Documentation Exporter

This is a set of instructions for Product Owners and development teams to extract the process of functional documentation and provide to AI-Powered Backlog Generation the context needed to create JIRA issues with deep knowledge.

# Overview

The agent will help you to create you functional knowledge source in your `docs/functional-documentation/` directory. Extracting for the URLs you provide the .md files.


## Getting Started

-   **Configure chrome-devtools MPC**: . You can follow [Chrome devtools mcp Documentation](https://github.com/ChromeDevTools/chrome-devtools-mcp). It will exctract the info inspecting the screen text from your websites.


## Agent and instructions

-   **`chatmode.md`**: This file, located in the `.github` directory, defines the agent's workflow, and its core instructions. You can customize this file to change the agent's behavior, the workflow, rules, the avalable tools and the AI model used. `Gemini 2.5 Pro` has been set by default. GPT-5 has been tested with also very good results.

**Example Workflow:**

1.  **Select the Agent Mode**: Open the GitHub Copilot Chat interface in VS Code. At the bottom of the conversation panel, click on the mode selector (it might show "Ask" by default) and choose the agent defined by your `chatmode.md` file (`Documentation` if it's no renamed).
2.  **Open the Chat**: With your custom agent selected, you can now start the conversation.
3.  **Make a Request**: Ask the agent to extract documentation. Be specific in your request.
4.  **Review and Validate**: The agent will ask clarifying questions, following the rules defined in your instructions. Related to URLs, navigation on the website and authentication methods .
5.  **Iterate**: Ask the agent to extract as many items as needed.

---

Make your functional base knowledge guide your issues!

---