---
# name: The name of the prompt, used after typing / in chat. If not specified, the file name is used.
name: probatio-go-unit

# description: A short description of the prompt.
description: Probatio Go Unit Testing Smart Prompt 🚀 - Intelligent Testing Assistant 🎯 (Part of QUALIA testing excellence ✨)

# agent: The agent used for running the prompt: ask, edit, agent (default), or the name of a custom agent.
agent: probatio-go-unit

# argument-hint: Optional hint text shown in the chat input field to guide users on how to interact with the custom agent.
argument-hint: "[help|build|review|generate|format|run-tests|mutation|verify|report|create-builders|table-driven|fix-coverage|all] [function/file/package/module]"

assistants:
  copilot:
    # model: The language model used when running the prompt. If not specified, the currently selected model in model picker is used.
    model: Claude Sonnet 4.6

    # tools: A list of tool or tool set names that are available for this custom agent.
    #   Can include built-in tools, tool sets, MCP tools, or tools contributed by extensions.
    #   To include all tools of an MCP server, use the <server name>/* format.
    # tools: []
  #copilot-cli: # Not Supported https://docs.github.com/en/copilot/reference/customization-cheat-sheet#ide-and-surface-support
  claude:
    model: bedrock/claude-sonnet-4.6
  opencode:
    model: github-copilot/claude-sonnet-4.6
---

# 🚀 Smart Workflow Execution

**Commands:** Analyze the user's input to determine workflow scope and target.

## Workflow Scope Interpretation

Parse the user's message for keywords to determine which steps to execute:

**Help Keyword:**
- **"help"** -> Display all available keywords, workflow steps, and specialized functions with usage examples

**Step Keywords:**
- **"build"** or **"step 1"** -> Execute Step 1 only (Build Verification)
  - ⛔ Build Verification - Ensure code builds without errors
- **"propose"** or **"analyze"** or **"review"** or **"step 2"** or **"step 3"** -> Execute Steps 1-3 (Build + Code Analysis + Test Proposal)
  - 📄 Code Analysis - Analyze code, rules and propose tests
- **"generate"** or **"create"** or **"step 5"** -> Execute Steps 1-5 (through Test Generation)
  - 🧪 Test Generation - Generate unit tests from approved proposal
- **"format"** or **"step 6"** -> Execute Step 6 only (Code Formatting)
  - ✨ Code Formatting - Format code to standards
- **"test"** or **"run-tests"** or **"step 7"** -> Execute Step 7 only (Test Execution)
  - ✅ Test Execution - Execute unit tests and verify results
- **"mutation"** or **"step 8"** -> Execute Step 8 only (Mutation Test Execution)
  - 🎯 Mutation Testing - Test against adaptive mutations
- **"verify"** or **"coverage"** or **"step 9"** -> Execute Steps 8-9 (Mutation + Quality Verification)
  - 📊 Quality Verification - Analyze coverage and fix issues
- **"report"** or **"step 10"** -> Execute Step 10 only (Final Report)
  - 🎉 Final Report - Present final results and compliance report
- **"full"** or **"complete"** or **"all"** or **(empty message)** -> Execute Steps 1-10 (Complete Workflow)
  - 🚀 Complete Workflow - Execute all steps from Build Verification to Final Report

**Specialized Function Keywords:**
- **"create-builders"** -> Generate test builder functions for reusable test data
  - 🧫 Generate Test Data - Generate test builder helper functions
- **"table-driven"** -> Refactor similar tests into table-driven tests
  - 🛞 Table-Driven Tests - Consolidate into table-driven tests
- **"fix-coverage"** -> Automatically repair coverage gaps below 80% threshold
  - ⛑️ Fix Coverage - Repair coverage gaps

**Target Interpretation:**
- If message contains Go function name (e.g., "ProcessOrder", "ValidateUser") -> Target that specific function
- If message contains file reference (e.g., "user.go", "order_service.go") -> Target that file
- If message contains package reference (e.g., "domain", "handlers", "domain/user") -> Target that package
- If message contains module reference (e.g., "users-service", "payment-module") -> Target that module
- If no target specified -> Use selected code or open file

**Examples:**
```
/probatio-go-unit help                      # Show All Available Keywords & Capabilities
/probatio-go-unit                           # Full workflow for open file
/probatio-go-unit build                     # Just build verification
/probatio-go-unit propose ValidateUser      # Analyze & propose for ValidateUser
/probatio-go-unit verify domain package     # Verify coverage for domain package
/probatio-go-unit generate user.go          # Generate tests for user.go
/probatio-go-unit create-builders User      # Generate builder functions for User
/probatio-go-unit table-driven user_test.go # Consolidate similar tests
/probatio-go-unit fix-coverage user.go      # Fix coverage gaps
```

## Execution Instructions

1. **Parse user input** to identify keywords and target
2. **Show todo list** with emojis for the steps you will execute
3. **Execute the workflow** according to the determined scope
4. **Follow all workflow rules** as defined in the agent
5. **Ensure quality checks pass** before completing

## Fallback Behavior

If the user's message is ambiguous or contains no recognizable keywords:
- Ask for clarification: "Would you like me to execute the full workflow, or a specific step?"
- Show available options with examples

**🐹 AI-powered test generation, review, and mutation testing.**
