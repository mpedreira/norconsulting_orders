# Probatio - Python Unit Testing

**Intelligent Testing Assistant 🎯**
*(Toolkit part of QUALIA for testing excellence ✨)*

**🐍 AI-powered test generation, review, and mutation testing**

The **Probatio toolkit** includes specialized agents for different testing needs.

This is the **Python Unit Testing Agent 🤖 and Smart Prompt 🚀** - your specialist for generating and reviewing comprehensive unit tests.

---

## 🌟 What is Probatio - Python Unit?

A comprehensive AI-powered agent for generating and reviewing Python unit tests at Inditex. It combines:

- **🤖 Intelligent Agent** (`probatio-python-unit`) - Your AI unit testing specialist
- **🎮 Flexible Prompts** - Smart main prompt + specialized utilities
- **📏 Inditex Standards** - Enforces coding conventions and quality thresholds
- **🔬 Advanced Testing** - pytest, pytest-mock, unittest.mock with mutation testing

**Create comprehensive, maintainable tests that meet coverage standards.**

---

## 🎯 Quick Start

```
/probatio-python-unit [keyword] [target]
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
- Class name: `UserService`, `OrderController`
- Function: `validate_email`, `process_order`
- Module: `user.py`, `order_service.py`
- Package: `domain`, `services`, `domain/user`
- *(empty)* - Use currently open file

**Examples:**
```bash
/probatio-python-unit help                      # Show All Available Keywords & Capabilities
/probatio-python-unit                           # Full workflow for open file
/probatio-python-unit build                     # Just build verification
/probatio-python-unit propose UserService       # Analyze & propose for UserService
/probatio-python-unit verify domain package     # Verify coverage for domain package
/probatio-python-unit generate user.py          # Generate tests for user.py
```

---

## 🛠️ Specialized Functions

Beyond the main workflow, the agent provides specialized functions. Invoke them using the smart prompt:

| Function | Keyword | What It Does |
|----------|---------|--------------|
| **Object Mothers** | `create-mothers` | 🧫 Generate Object Mother helper functions for reusable test data |
| **Parameterized Tests** | `parameterized` | 🛞 Refactor similar tests into parameterized tests |
| **Fix Coverage** | `fix-coverage` | ⛑️ Automatically repair coverage gaps below 80% threshold |

**Examples:**
```bash
/probatio-python-unit create-mothers User
/probatio-python-unit parameterized test_user.py
/probatio-python-unit fix-coverage user_service.py
```

---

## 🔄 Typical Workflows

### Scenario 1: Generate Tests from Scratch
Run `/probatio-python-unit` for full automation with all 10 steps.

### Scenario 2: Review Existing Tests
Run `/probatio-python-unit propose` - it will detect existing tests, enter REVIEW MODE, and provide a compliance report.

### Scenario 3: Fix Coverage Issues
After running tests with coverage < 80%, use `/probatio-python-unit fix-coverage` to automatically identify and fill gaps.

### Scenario 4: Refactor Similar Tests
Use `/probatio-python-unit parameterized` to consolidate duplicate test methods into parameterized tests.

---

## 🐍 AI-powered test generation, review, and mutation testing

**Probatio - Python Unit** - Comprehensive unit testing for Python applications.

Need help? Use `/probatio-python-unit` with keywords to explore the available workflows and options.
