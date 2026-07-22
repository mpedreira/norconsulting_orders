# Probatio - Go Unit Testing

**Intelligent Testing Assistant 🎯**
*(Toolkit part of QUALIA for testing excellence ✨)*

**🐹 AI-powered test generation, review, and mutation testing**

The **Probatio toolkit** includes specialized agents for different testing needs.

This is the **Go Unit Testing Agent 🤖 and Smart Prompt 🚀** - your specialist for generating and reviewing comprehensive unit tests.

---

## 🌟 What is Probatio - Go Unit?

A comprehensive AI-powered agent for generating and reviewing Go unit tests at Inditex. It combines:

- **🤖 Intelligent Agent** (`probatio-go-unit`) - Your AI unit testing specialist
- **🎮 Flexible Prompts** - Smart main prompt + specialized utilities
- **📏 Inditex Standards** - Enforces coding conventions and quality thresholds
- **🔬 Advanced Testing** - Go testing, testify/assert, testify/mock with mutation testing

**Create comprehensive, maintainable tests that meet coverage standards.**

---

## 🎯 Quick Start

```
/probatio-go-unit [keyword] [target]
```

**Smart Command Interpreter** - The main prompt intelligently interprets your input:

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
- Function name: `ProcessOrder`, `ValidateUser`
- File: `user.go`, `order_service.go`
- Package: `domain`, `handlers`, `domain/user`
- Module: `users-service`, `payment-module`
- *(empty)* - Use currently open file

**Examples:**
```bash
/probatio-go-unit help                      # Show All Available Keywords & Capabilities
/probatio-go-unit                           # Full workflow for open file
/probatio-go-unit build                     # Just build verification
/probatio-go-unit propose ValidateUser      # Analyze & propose for ValidateUser
/probatio-go-unit verify domain package     # Verify coverage for domain package
/probatio-go-unit generate user.go          # Generate tests for user.go
```

---

## 🛠️ Specialized Functions

Beyond the main workflow, the agent provides specialized functions. Invoke them using the smart prompt:

| Function | Keyword | What It Does |
|----------|---------|--------------|
| **Test Builders** | `create-builders` | 🧫 Generate test builder functions for reusable test data |
| **Table-Driven Tests** | `table-driven` | 🛞 Refactor similar tests into table-driven tests |
| **Fix Coverage** | `fix-coverage` | ⛑️ Automatically repair coverage gaps below 80% threshold |

**Examples:**
```bash
/probatio-go-unit create-builders User
/probatio-go-unit table-driven user_test.go
/probatio-go-unit fix-coverage order_service.go
```

---

## 🔄 Typical Workflows

### Scenario 1: Generate Tests from Scratch
Run `/probatio-go-unit` for full automation with all 10 steps.

### Scenario 2: Review Existing Tests
Run `/probatio-go-unit propose` - it will detect existing tests, enter REVIEW MODE, and provide a compliance report.

### Scenario 3: Fix Coverage Issues
After running tests with coverage < 80%, use `/probatio-go-unit fix-coverage` to automatically identify and fill gaps.

### Scenario 4: Refactor Similar Tests
Use `/probatio-go-unit table-driven` to consolidate duplicate test functions into table-driven tests.

---

## 🐹 AI-powered test generation, review, and mutation testing

**Probatio - Go Unit** - Comprehensive unit testing for Go applications.

Need help? Use `/probatio-go-unit` with keywords to explore the available workflows and options.
