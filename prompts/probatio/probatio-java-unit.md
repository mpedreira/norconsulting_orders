---
# name: The name of the prompt, used after typing / in chat. If not specified, the file name is used.
name: probatio-java-unit

# description: A short description of the prompt.
description: Probatio Java Unit Testing Smart Prompt 🚀 - Intelligent Testing Assistant 🎯 (Part of QUALIA testing excellence ✨)

# agent: The agent used for running the prompt: ask, edit, agent (default), or the name of a custom agent.
agent: probatio-java-unit

# argument-hint: Optional hint text shown in the chat input field to guide users on how to interact with the custom agent.
argument-hint: "[help|build|review|generate|format|run-tests|mutation|verify|report|create-mothers|parameterized|fix-coverage|all] [class/package/module] [--interactive/--automatic]"

assistants:
  copilot:
    # model: The language model used when running the prompt. If not specified, the currently selected model in model picker is used.
    model: Claude Sonnet 5

    # tools: A list of tool or tool set names that are available for this custom agent.
    #   Can include built-in tools, tool sets, MCP tools, or tools contributed by extensions.
    #   To include all tools of an MCP server, use the <server name>/* format.
    # tools: []
  #copilot-cli: # Not Supported https://docs.github.com/en/copilot/reference/customization-cheat-sheet#ide-and-surface-support
  claude:
    model: bedrock/claude-sonnet-5
  opencode:
    model: github-copilot/claude-sonnet-5
---

# 🚀 Smart Workflow Execution

**Commands:** Analyze the user's input to determine workflow scope and target.

## Workflow Scope Interpretation

Parse the user's message for keywords to determine which steps to execute:

**Help Keyword:**
- **"help"** -> Display:
  - Agent summary
  - Workflow steps in the exact order as they will be executed
  - All available keywords for the workflow steps
  - All specialized functions with usage examples
  - A reminder about the Target Interpretation rules
  - Examples of how to use keywords in different combinations
  - Ensure:
    - Ensure that the workflow steps are displayed with the exact same text and emojis as defined in the agent Workflow Sections.
    - Ensure that the specialized functions are displayed with the exact same text and emojis as defined in the agent Specialized Functions Sections.
    - Ensure that all the workflow steps and specialized functions are displayed in the same order as defined in the agent Workflow Sections and Specialized Functions Sections.

**Execution Mode Keywords:**
- **(no flag)** -> Automatic mode - Execute without confirmation (default)
- **"--interactive"**-> Interactive mode - Wait for user approval before implementation
- **"--automatic"** or **"--auto"**-> Explicit automatic mode (same as default)

**Step Keywords:**
- **"build"** or **"step1"** -> Execute Step 1 only (Build Verification)
  - ⛔ Build Verification - Ensure code builds without errors
- **"propose"** or **"analyze"** or **"review"** or **"step1to3"** -> Execute Steps 1-3 (Build + Code Analysis + Test Proposal / Compliance Report)
  - 📄 Code Analysis - Analyze code, rules and propose tests
- **"generate"** or **"create"** or **"step5"** -> Execute Steps 1-5 (Build + Code Analysis + Test Proposal / Compliance Report + User Confirmation + Test Generation / Improvement)
  - 🧪 Test Generation / Improvement - Generate unit tests from approved proposal
- **"format"** or **"step6"** -> Execute Step 6 only (Code Formatting)
  - ✨ Code Formatting - Format code to standards
- **"test"** or **"run-tests"** or **"step7"** -> Execute Step 7 only (Test Execution)
  - ✅ Test Execution - Execute unit tests and verify results
- **"mutation"** or **"step8"** -> Execute Step 8 only (Mutation Test Execution)
  - 🎯 Mutation Test Execution - Test against adaptive mutations
- **"verify"** or **"coverage"** or **"step9"** -> Execute Steps 8-9 (Mutation + Quality Verification)
  - 📊 Quality Verification - Analyze coverage and fix issues
- **"report"** or **"step10"** -> Execute Step 10 only (Final Report)
  - 🎉 Final Report - Present final results and compliance report
- **"full"** or **"complete"** or **"all"** or **(empty message)** -> Execute Steps 1-10 (Complete Workflow)
  - 🚀 Complete Workflow - Execute all steps from Build Verification to Final Report

**Specialized Function Keywords:**
- **"create-mothers"** -> Generate Object Mother classes for reusable test data
  - 🧫 Generate Test Data - Generate Object Mother pattern classes
- **"parameterized"** -> Refactor similar tests into parameterized tests
  - 🛞 Parameterized Tests - Consolidate into parameterized tests
- **"fix-coverage"** -> Automatically repair coverage gaps below 80% threshold
  - ⛑️ Fix Coverage - Repair coverage gaps

**Target Interpretation:**
- If message contains Java class name (e.g., "UserController", "OrderService") -> Target that specific class
- If message contains package reference (e.g., "com.inditex.users", "payment package") -> Target that package
- If message contains module reference (e.g., "users-domain", "payment-module") -> Target that module
- If no target specified -> Use selected code (module, package or class)

**Examples:**
```
/probatio-java-unit help                      # Show All Available Keywords & Capabilities

# Automatic Mode (no confirmation)
/probatio-java-unit                           # Full workflow, auto-execute
/probatio-java-unit UserController            # Generate tests automatically
/probatio-java-unit build                     # Just build verification
/probatio-java-unit generate OrderService     # Generate without confirmation
/probatio-java-unit verify payment package    # Verify coverage automatically
/probatio-java-unit create-mothers User       # Generate Object Mother automatically
/probatio-java-unit fix-coverage OrderService # Fix coverage gaps

# Interactive mode (review before executing)
/probatio-java-unit --interactive                           # Full workflow with confirmations

/probatio-java-unit --interactive UserController            # Review proposal before generating
/probatio-java-unit --interactive propose OrderService      # Analyze & wait for approval
/probatio-java-unit --interactive generate PaymentService   # Generate with confirmation
/probatio-java-unit --interactive fix-coverage OrderService # Fix coverage gaps

/probatio-java-unit UserController --interactive            # Review proposal before generating
/probatio-java-unit propose OrderService --interactive      # Analyze & wait for approval
/probatio-java-unit generate PaymentService --interactive   # Generate with confirmation
/probatio-java-unit fix-coverage OrderService --interactive # Fix coverage gaps with confirmation
```

## Execution Instructions

1. **Parse user input** to identify keywords and target
2. **Show todo list** with emojis for the steps you will execute. **Always use the todo list** - even for single-step keywords, create and update the todo list
3. **Execute the workflow** according to the determined scope
4. **Follow all workflow rules** as defined in the agent
5. **Ensure quality checks pass** before completing

## Fallback Behavior

If the user's message is ambiguous or contains no recognizable keywords:
- Ask for clarification: "Would you like me to execute the full workflow, or a specific step?"
- Show available options with examples

If the message includes a target that cannot be resolved in the workspace:
- Ask for target clarification and do not execute workflow steps.

**☕ AI-powered Test generation, review, and mutation testing.**
