---
description: "Instructions for persisting documentation in AMIGA Tech Docs. Useful in the Documentation agent."
---

### Using GitHub MCP (flow)

Process:

1. **User selects** `.md` file or files inside the `docs/` folder to persist the full content
2. **User provides the GitHub repository** where to persist the files (the AMIGA Tech docs repo URL)
3. **User confirm the element** to be updated for each file
- **Step 3.1: Present the options where to link the new file or files.**
        **MANDATORY:** Always check and present options before proceeding.
        
        1. Check from AMIGA Tech docs repo the `docs/src/modules/ROOT/partials/home-data.yml`
        2. List ALL existing modules found in `docs/src/modules/` directory
        3. Display ALL available options to the user in a clear format
        4. Wait for user confirmation before proceeding to Step 3.2
        
        **Note:** Each repository may have different sections/modules. The example below shows `Documentación Funcional` and `Documentación Técnica`, but these are ONLY examples. The actual repository may have completely different sections like `Knowledge Center`, `Getting Started`, `Features`, etc.

        **Example structure of `home-data.yml`** (structure may vary per repository):
       ```yaml
       quick_links:
              groups:
              - label: Documentación Funcional  # EXAMPLE ONLY
                elements:
                     - title: Visión del Producto
                       to: /icprlcip/{page-component-display-version}/functional/vision.html
                       description: Objetivos y propuesta de valor
                       icon: overview.svg
              - label: Documentación Técnica  # EXAMPLE ONLY
               elements:
                     - title: Arquitectura
                       to: /icprlcip/{page-component-display-version}/technical/architecture.html
                       description: Componentes y stack tecnológico
                       icon: configuration.svg
       ```
       
        **What to present to user:**
        - List of existing modules found in `docs/src/modules/` (e.g., ROOT, knowledge-center, getting-started, features, etc.)
        - Current navigation structure from each module's `nav.adoc` file
        - Ask user to select which module to use for the new documentation

- **Step 3.2: Propose one menu name and entry point** for each selected file. Present the user to confirm or change it. Display all the available Menu entries based on actual modules found. 

        **MANDATORY:** Never proceed without user confirmation.
        
        1. For each `.md` file to persist, propose:
           - Menu title/name for the navigation
           - Target module (from the list discovered in Step 3.1)
           - Final filename for the `.adoc` file
        
        2. Present in table format for user validation:
       ```markdown
              Available Modules: [list all found modules, e.g., knowledge-center, getting-started, features]
              
              |Doc to persist|Proposed Menu Name|Target Module|Output Filename|
              |---|---|---|---|
              | end-to-end.md| Process E2E| knowledge-center | end-to-end.adoc |
              | current-implementation.md| Current Implementation| features | current-implementation.adoc |
       ```
        
        3. Ask user: "Do you confirm these names and locations, or would you like to change any?"
        
        4. **STOP and WAIT** for user response before proceeding to Step 4
        
        **If user wants a new module:**
        - Confirm the new module name with user.
        - Create: `docs/src/modules/{new-module}/pages/` and `docs/src/modules/{new-module}/partials/nav.adoc`
        - **IMPORTANT:** Update ROOT/nav.adoc to include in a new line the new module entry. Respect uppercase/lowercase conventions from previous entries.
        ```adoc
              * include::{anotherprevious-module}:partial$nav.adoc[]
              * include::{new-module}:partial$nav.adoc[]
        ```

4. **Agent persists the files** in the AMIGA Tech doc GitHub repo following these steps:

- **Step 4.1: Clone GitHub AMIGA tech-doc repo and Checkout Locally**
       Since GitHub repos require GPG-signed commits, use Git locally. **IMPORTANT:** Clone to OS-specific temporary directory that will be cleaned up automatically after process ends.

       Example commands:
       ```bash
       cd /tmp && git clone https://github.com/inditex/app-icpxxxx.git
       cd /tmp/app-icpxxxx && git checkout internal/docs-persist-20260112Txxxx
       mkdir -p docs/src/modules/functional/pages
       ```

- **Step 4.2: Create Branch** internal/docs-persist-20260112Txxxx
       Use Git CLI Local to create a new branch for the changes.

       Example command:
       ```bash
       git checkout -b internal/docs-persist-20260112Txxxx
       ```

       If any troubleshotting use `mcp_github_create_branch` to create a branch from `develop`

       Example payload:
       ```json
       {
       "owner": "inditex",
       "repo": "app-icpxxxx",
       "branch": "internal/docs-persist-20260112Txxxx",
       "from_branch": "develop"
       }
       ```
       If any problem occurs, use Git CLI

- **Step 4.3: Convert MD to ADOC and Create Files**
       
       **IMPORTANT:** Follow conversion instructions from `conversion/adoc.conversion.instructions.md`
       
       For each selected `.md` file in local `docs/` folder:
       
       **4.3.1 - Convert and create .adoc file**
       
       Follow the conversion process detailed in `conversion/adoc.conversion.instructions.md`.
       The converted file must be created at: `/tmp/converted-docs/{filename}.adoc`
       
       **4.3.2 - Copy to GitHub repo**
       ```bash
       # Create directory and copy file
       mkdir -p /tmp/app-icpxxxx/docs/src/modules/{module}/pages
       cp /tmp/converted-docs/{filename}.adoc /tmp/app-icpxxxx/docs/src/modules/{module}/pages/
       ```
       
       **4.3.3 - Update navigation file**
       
       Create updated `nav.adoc` using `create_file` tool, then copy to repository:
       
       ```bash
       cp /tmp/nav-updated.adoc /tmp/app-icpxxxx/docs/src/modules/{module}/partials/nav.adoc
       ```

       **Navigation entry format:**
       ```adoc
       * xref:module-name:overview.adoc[MODULE TITLE]
       ** xref:module-name:existing-doc.adoc[Existing Document]
       ** xref:module-name:new-document.adoc[New Document Title]
       ```

- **Step 4.4: Commit with GPG Signature**
       Using 'execute/runInTerminal' agent tool and Git CLI. Commit and push the changes with GPG signature asking permissions if needed to the user to execute in the terminal the commands by yourself. 

       Example commands:
       ```bash
       cd /tmp/app-icpxxxx
       git add docs/src/modules/functional/pages/*.adoc
       git commit -S -m "feat(documentation-agent): Export documentation to AMIGA Tech docs repo"
       git push origin internal/docs-persist-20260112Txxxx
       ```

5. **Create Pull Request**
- **Step 5.1: Create Pull Request**  using PR body elaborated with emojis, structured sections, checkemarks, code blocks, participants, etc.
       USE gh CLI to create Pull Requests que funcionó correctamente

       ```bash
       gh pr create --title "docs: Exported documentation from Documentation Agent" \
       --body "This PR exports functional documentation from the Documentation Agent...
       **Generated by**: Documentation Agent  \n**Export Date**: 2026-01-12 ..." \
       --base develop --head internal/docs-persist-20260112Txxxx
       ```

       If error use MCP Github tools to create a PR against `develop`. 

       Exampe payload:
       ```json
       {
       "owner": "inditex",
       "repo": "app-icpxxxx",
       "title": "docs: Exported documentation from Documentation Agent",
       "head": "internal/docs-persist-20260112Txxxx",
       "base": "develop",
       "body": "This PR exports functional documentation from the Documentation Agent...
       **Generated by**: Documentation Agent  \n**Export Date**: 2026-01-12 ..."
       }
       ```
       
- **Step 5.2: Add label to Pull Request**
       Use gh CLI or GitHub API to add the `kind/documentation` label to the created PR.

       Example gh CLI command:       
       ```bash
       gh pr edit <PR_NUMBER> --add-label "kind/documentation"
       ```
       

### GitHub MCP Tools Used

- `mcp_github_create_branch` - Create feature branch
- `mcp_github_create_pull_request` - Create PR against develop
- Git CLI - For GPG-signed commits (required by repo rules)