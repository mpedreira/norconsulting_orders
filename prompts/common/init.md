---
mode: agent
---
Please analyze this codebase and create a .github/instructions/project.instructions.md file containing:

1. Build/lint/test commands - especially for running a single test
2. Code style guidelines including imports, formatting, types, naming conventions, error handling, etc.
3. High-level functionality overview - what the code does, how it works, and its main components, describe it in no more than 3 paragraphs.

Research notes:

- Look for build scripts like Makefiles, package.json, pyproject.toml, pom.xml, etc.
- Look for documentation files like *.md or*.adoc files to get context about how the project is structured and its intended use.
- Look for the most relevant source files inside code/ directory to perform a research regarding the functional aspects of the project.
- If there are Cursor rules (in .cursor/rules/ or .cursorrules) or Copilot rules (in .github/copilot-instructions.md), make sure to include them.

Usage notes:

- The file you create will be given to agentic coding agents (such as yourself) that operate in this repository. Make it about 20 lines long.
- If there's already a .github/instructions/project.instructions.md, improve it.
- Be sure to prefix the file with the following text:

---

applyTo: '**'
---

# project.instructions.md

This file provides guidance to AI Assistant when working with code in this repository.
