---
name: amiga-web-migrate-to-oxlint
description: "Migrate a project from @inditex/eslint-config and Prettier to @inditex/oxlint-config, Oxlint, and Oxfmt."
argument-hint: "Target project code root (where the package.json file is located), for example: code"
agent: agent
---

Migrate a JavaScript or TypeScript project from `@inditex/eslint-config` to `@inditex/oxlint-config`.

## Objective

- Remove unneeded ESLint/Prettier dependencies from `package.json`.
- Replace linting and formatting scripts with Oxlint/Oxfmt scripts.
- Add `@inditex/oxlint-config`, `oxlint`, and `oxfmt` as dev dependencies.
- Create a basic Oxlint config and a basic Oxfmt config. IMPORTANT: always use TypeScript files (`oxlint.config.ts` and `oxfmt.config.ts`) for the configuration, DO NOT use JSON files.
- Update README/documentation references from ESLint/Prettier to Oxlint/Oxfmt.

## Required information

Before editing files, use the current project configuration files (TypesScript configuration, ESLint configuration) and the tasks in the `package.json` file to gather the following information:

1. Where are the sources folder located, relative to the project code root. The default location is: `src`
2. Whether the original ESLint configuration uses the "@inditex/eslint-config/imports.js" config, or `prettier-plugin-organize-imports`. If that's the case, the migration to Oxfmt must include the `sortImports` config. If you ask the user and they don't provide an answer, the default should be not to sort the imports.
3. Which version of `node` the project is configured to use. This information should be available in the `.tool-versions` file, in the form of a `ivm-node <x.y.z>` entry.

If the information can't be easily inferred from the current project, use the AskQuestions or a similar tool (if available) to ask the user, and use the answers they provide to guide the migration. If the user doesn't provide an answer, use the default value.

Use the sources folder as the argument for all `oxlint` and `oxfmt` calls.

## Execution Steps

1. Resolve target project root.
   - If the prompt argument is present, use it as the project root.
   - Otherwise, use the current workspace root and look for a `package.json` file. If multiple are found, ask the user to choose which one to use as the project root.
   - If no `package.json` file is found, explain that a valid project root with a `package.json` file is required and exit without making changes.

2. Inspect migration inputs.
   - Read `package.json` scripts and dependencies.
   - Detect old lint/format tooling references (`eslint`, `@inditex/eslint-config`, `prettier`, `eslint-plugin-*`, `eslint-config-*`, `@typescript-eslint/*`) before removing anything.
   - Detect project type from dependencies/files to choose a baseline preset:
     - React + TypeScript -> `typescript` and `react-ts`
     - React only -> `javascript` and `react`
     - TypeScript only -> `typescript`
     - otherwise -> `javascript`

3. Update `package.json`.
   - Remove obsolete lint/format dependencies that are no longer used after migration.
   - Add missing dev dependencies:
     - `@inditex/oxlint-config`
     - `oxlint`
     - `oxfmt`
   - Replace or add scripts while preserving unrelated scripts:
     - `lint`: `oxlint ./<sourcesFolder> && oxfmt ./<sourcesFolder> --check`
     - `lint:fix`: `oxlint ./<sourcesFolder> --fix`
     - `lint:report`: `oxlint ./<sourcesFolder> --format json > eslint-report.json` (only if `lint:report` already exists)
     - `format`: `oxfmt ./<sourcesFolder>`
     - `format:check`: `oxfmt ./<sourcesFolder> --check`
     - `lint:hook`: `oxlint ./<sourcesFolder>` (only if `lint:hook` already exists)

4. Create config files.
   - Oxlint config:
     - File where to put the configuration: `oxlint.config.ts`
     - Include minimal defaults:
       - Oxlint extends `./node_modules/@inditex/oxlint-config/configs/<preset>.json` (based on detected project type, include as many presets as relevant, e.g. both `typescript` and `react-ts` for a React+TS project). Import the presets using `import { <preset>Config } from "@inditex/oxlint-config"` (based on the detected project type, include as many presets as relevant, e.g. both `typescript` and `react-ts` for a React+TS project, which would result in `import { reactTsConfig, typescriptConfig } from "@inditex/oxlint-config";`). Make sure the imported configuration presets are type casted to the `OxlintConfig` type imported from the `oxlint` package when used in the `extends` property (e.g. `extends: [typescriptConfig as OxlintConfig, reactTsConfig as OxlintConfig]`).
       - `categories.correctness` set to `error` for Oxlint config.
       - `ignorePatterns` including `node_modules`, `dist`, `build`, `coverage`
   - Use the following snippet as an example to guide you in the migration:

     ```ts
     import { reactTsConfig, typescriptConfig } from "@inditex/oxlint-config";
     import { defineConfig, type OxlintConfig } from "oxlint";

     export default defineConfig({
       extends: [typescriptConfig as OxlintConfig, reactTsConfig as OxlintConfig],
       categories: {
         correctness: "error",
       },
       ignorePatterns: ["node_modules", "dist", "build", "coverage"],
     });
     ```

   - Oxfmt config:
     - File where to put the configuration: `oxfmt.config.ts`
     - Include minimal defaults:
       - Oxfmt `printWidth: 120`
       - If `sortImports` is enabled, use `oxfmt.config.ts` and import/merge `importsSortConfig` from `@inditex/oxlint-config`.
     - Use the following snippet as an example to guide you in the migration:

       ```ts
       import { importsSortConfig } from "@inditex/oxlint-config";

       export default {
         ...importsSortConfig,
         printWidth: 120,
       };
       ```

5. Update `.tool-versions`
   - If the node version (`ivm-node` entry) is less than `24.11.1`, update it to `24.11.1`. Otherwise, keep the current value.

6. Update documentation.
   - Replace references to ESLint/Prettier commands, config files, and package names.
   - Update migration docs/readmes to describe Oxlint/Oxfmt commands and config files.
   - Keep non-linting sections unchanged.

7. Remove legacy configuration files:
   - ESLint config files, if present.
   - Prettier config files, if present.

8. Validate safely.
   - Install the new packages, if allowed.
   - Run the updated lint/format scripts if available.
   - If commands cannot be run, explain why and provide manual verification steps.

## Output Format

Return results in this order:

1. Decisions taken
   - Answer to question 1
   - Answer to question 2
   - Answer to question 3
   - Chosen preset (`javascript`, `typescript`, `react`, or `react-ts`)
2. Files changed
3. `package.json` summary
   - Removed dependencies
   - Added dependencies
   - Script updates
4. Documentation updates
5. Validation and follow-ups

## Guardrails

- Prefer the smallest edits that satisfy the migration.
- Do not remove non-lint dependencies.
- Do not rewrite unrelated scripts or docs.
- Keep package manager conventions already used by the project.
