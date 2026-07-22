# Probatio - Java Unit Testing

**Intelligent Testing Assistant 🎯**
*(Toolkit part of QUALIA for testing excellence ✨)*

**☕ AI-powered Test generation, review, and mutation testing**

The **Probatio toolkit** includes specialized agents for different testing needs.

This is the **Java Unit Testing Agent 🤖 and Smart Prompt 🚀** - your specialist for generating and reviewing comprehensive unit tests.

---

## 🌟 What is Probatio - Java Unit?

A comprehensive AI-powered agent for generating and reviewing Java unit tests at Inditex. It combines:

- **🤖 Intelligent Agent** (`probatio-java-unit`) - Your AI unit testing specialist
- **🎮 Flexible Prompts** - Smart main prompt + specialized utilities
- **📏 Inditex Standards** - Enforces coding conventions and quality thresholds
- **🔬 Advanced Testing** - JUnit 5, Mockito, AssertJ with mutation testing

**Create comprehensive, maintainable tests that meet coverage standards.**

---

## ⚠️ Model Configuration

The prompt is pinned to a specific model version in `probatio-java-unit.md` / `probatio-java-unit.prompt.md`:

```yaml
model: "Claude Sonnet 5"
```

**Important:** VS Code requires an **exact match** with the display name shown in the model picker. There is no family/alias support - `"Claude Sonnet"` alone will not work.

### If the model stops working after a Copilot update

1. Open GitHub Copilot Chat
2. Click the **model picker** (top of chat panel)
3. Find the current Claude Sonnet version and copy its exact display name
4. Update the `model:` field in `probatio-java-unit.md` / `probatio-java-unit.prompt.md`

> *Note:* The prompt file location can vary depending on the AI Context distribution model. You can find the exact location(s) in your ai-context file system tree using `tree -a -P "*probatio-java-unit*"`

```bash
+-- .aicontext
│   +-- ...
│   \-- ...
│   
\-- runtimes
    \-- root
        +-- .aicontext
        │   +-- ...
        │   +-- packages
        │   │   \-- moya
        │   │       +-- prompts
        │   │       │   \-- probatio-java-unit.md
        │   │       \-- ...
        │   \-- ...
        │   
        +-- .github
        │   +-- ...
        │   \-- prompts
        │       \-- probatio-java-unit.prompt.md
        │
        \-- ...
```

---

## 🤖 Workflow Steps

1. ⛔ Build Verification: Ensure the project builds successfully before generating or reviewing tests
2. 📄 Code Analysis: Review the rules defined in this document and analyze the Java code to be tested
3. 💡 Test Proposal / Compliance Report:
    * Generation Mode: Create a detailed test proposal for new tests
    * Review Mode: Create a compliance report analyzing existing tests against the rules
4. ⏳ User Confirmation:
    * Interactive Mode: Wait for user approval of the proposal or compliance report before proceeding
    * Automatic Mode: Proceed automatically without waiting for approval
5. 🧪 Test Generation / Improvement
    * Generation Mode: Generate new unit tests based on the approved proposal
    * Review Mode: Apply improvements to existing tests based on the compliance report
6. ✨ Code Formatting: Format the code with Amiga Java Format Plugin to ensure all generated/improved tests follow the coding standards
7. ✅ Test Execution: Execute the generated/improved tests and check results
8. 🎯 Mutation Test Execution: Execute mutation tests
    * If mutation is not configured: prompt the user to add the required configuration
9. 📊 Quality Verification: Analyze the results of mutation tests and coverage reports. If the tests do not meet the required quality thresholds, improve the tests and re-run (Steps 7-9)
10. 🎉 Final Report: Show the user the status of generated unit tests and quality reports

```mermaid
flowchart TD
    Start([🚀 Start]) --> Pre{{"⚙️ Pre-conditions"}}
    Pre -->|GENERATION| S1
    Pre -->|REVIEW| S1

    S1["1. ⛔ Build Verification"]
    S1 -->|❌ Fail| Stop([🛑 Stop - Fix build errors])
    S1 -->|✅ Pass| S2

    S2["2. 📄 Code Analysis"]
    S2 --> S3

    S3["3. 💡 Test Proposal / Compliance Report"]
    S3 --> S4

    S4{"4. ⏳ User Confirmation"}
    S4 -->|"🚀 Automatic Mode => proceed"| S5
    S4 -->|"🤝 Interactive Mode => wait approval"| S5

    S5["5. 🧪 Test Generation / Improvement"]
    S5 --> S6

    S6["6. ✨ Code Formatting"]
    S6 --> S7

    S7["7. ✅ Test Execution"]
    S7 -->|❌ Fail| Fix["🛠️ Fix & Retry"]
    Fix --> S7
    S7 -->|✅ Pass| S8

    S8["8. 🎯 Mutation Test Execution"]
    S8 --> S9

    S9{"9. 📊 Quality Verification"}
    S9 -->|"❌ Below threshold"| S5
    S9 -->|"✅ Meets threshold"| S10

    S10["10. 🎉 Final Report"]
    S10 --> End([✅ Done])

    style Start fill:#4CAF50,color:#fff
    style Stop fill:#f44336,color:#fff
    style End fill:#4CAF50,color:#fff
    style Pre fill:#FF9800,color:#fff
    style S4 fill:#2196F3,color:#fff
    style S9 fill:#2196F3,color:#fff
```
---

## 🎯 Quick Start

```
/probatio-java-unit [keyword] [target] # No mode flag - defaults to automatic mode

/probatio-java-unit [keyword] [target] [--interactive/--automatic]

/probatio-java-unit [--interactive/--automatic] [keyword] [target]
```

**Smart Command Interpreter** - The main prompt intelligently interprets your input:

### Execution Modes

| Mode | Behavior | When to Use |
|------|----------|-------------|
| **Automatic** (default) | Execute without confirmation | Standard workflow, fast iteration, CI/CD |
| **Interactive** | Wait for approval at Step 4 | Critical code, learning, complex domains |

**Mode Keywords:**
- **(no flag)** => Automatic mode (default)
- `--interactive` => Wait for approval
- `--automatic`/`--auto` => Explicit automatic mode

**Workflow Control Keywords:**

| Keyword | Steps | What It Does |
|---------|-------|--------------|
| `help` | - | 📖 Show All Available Keywords & Capabilities |
| `build` | 1 | ⛔ Build Verification |
| `propose` / `analyze` / `review` | 1-3 | 📄 Analyze & Propose Test Strategy |
| `generate` / `create` | 1-5 | 🧪 Generate Unit Tests |
| `format` | 6 | ✨ Apply Code Formatting |
| `test` / `run-tests` | 7 | ✅ Run Tests & Coverage |
| `mutation` | 8 | 🎯 Mutation Testing |
| `verify` / `coverage` | 8-9 | 📊 Verify Quality Thresholds |
| `report` | 10 | 🎉 Final Report |
| `all` / *(empty)* | 1-10 | ✅ Complete Workflow |

**Target Specification:**
- Class name: `UserController`, `OrderService`
- Package: `com.inditex.payment`, `payment package`
- Module: `users-domain`, `payment-module`
- *(empty)* - Use currently open file

**Examples:**
```bash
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

---

## 🛠️ Specialized Functions

Beyond the main workflow, the agent provides specialized functions. Invoke them using the smart prompt:

| Function | Keyword | What It Does |
|----------|---------|--------------|
| **Object Mothers** | `create-mothers` | 🧫 Generate Object Mother classes for reusable test data |
| **Parameterized Tests** | `parameterized` | 🛞 Refactor similar tests into parameterized tests |
| **Fix Coverage** | `fix-coverage` | ⛑️ Automatically repair coverage gaps below 80% threshold |

**Examples:**
```bash
/probatio-java-unit create-mothers User
/probatio-java-unit parameterized UserServiceTest
/probatio-java-unit fix-coverage OrderService
```

---

## 🔄 Typical Workflows

### Scenario 1: Generate Tests from Scratch (Automatic Mode)
Run `/probatio-java-unit` for full automation with all 10 steps, no confirmations.

### Scenario 2: Generate Tests with Review (Interactive Mode)
Run `/probatio-java-unit --interactive` to review the proposal before implementation.

### Scenario 3: Review Existing Tests (Automatic Mode)
Run `/probatio-java-unit propose` - it will detect existing tests, enter REVIEW MODE, and then provide a compliance report.

### Scenario 4: Review Existing Tests (Interactive Mode)
Run `/probatio-java-unit --interactive propose` or `/probatio-java-unit propose --interactive` - to review the compliance report and approve changes before applying them.

### Scenario 5: Fix Coverage Issues (Automatic Mode)
After running tests with coverage < 80%, use `/probatio-java-unit fix-coverage` to automatically identify and fill gaps.

### Scenario 6: Refactor Similar Tests (Automatic Mode)
Use `/probatio-java-unit parameterized` to consolidate duplicate test methods into parameterized tests.

---

## ☕ AI-powered Test generation, review, and mutation testing

**Probatio - Java Unit** - Comprehensive unit testing for Java applications.

Need help? Use `/probatio-java-unit` with keywords to explore the available workflows and options.
