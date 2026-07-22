---
name: amiga-web-migrate-to-pnpm
description: "Migrate an Amiga Web / JS-TS SPA project from npm to pnpm with direct-dependency, peer-dependency, and CLI preflight checks, hook updates, documentation changes, and validation."
argument-hint: "Target project path or package root, for example: code"
agent: agent
---

Migrate an Amiga Web / JavaScript / TypeScript SPA project from `npm` to `pnpm`.

## Objective

- Replace `npm` usage with `pnpm` across the target package without changing unrelated framework or library versions.
- Migrate scripts, hooks, lockfiles, `.tool-versions`, `.npmrc`, and package-manager documentation safely.
- Detect and add missing direct dependencies that `pnpm` will require for source imports, build-consumed stylesheet imports, TypeScript types, CLIs, formatter or reporter packages, and config-required peer dependencies such as parsers, plugins, and shared-tooling binaries.
- Preserve existing repository conventions when they are already compatible with `pnpm`.
- Validate the migration with the package's real verification flow and report follow-up items that remain out of scope.

## Decision Defaults

Infer these defaults without asking the user unless a choice is truly blocking or cannot be determined safely:

1. Package root: use the prompt argument; otherwise prefer `code` when it contains `package.json`, or the only detected package root.
2. Hook strategy: keep the current hook layout and only move to `.hooks` when the repository already uses it or the user requests it.
3. Script style: preserve the predominant repo convention; if there is no clear convention, use `pnpm <script>`.

If the user provides explicit migration constraints, treat them as higher priority than these defaults.

## Execution Steps

1. Resolve the target package root.
   - If the prompt argument is present, use it as the package root.
   - Otherwise, inspect the current workspace for `package.json` files.
   - In AMIGA repositories, prefer `code/` when it contains the package.
   - If multiple package roots are possible and the correct one cannot be inferred safely, ask the user to choose.
   - If no valid `package.json` is found, explain that a package root is required and stop without making changes.

2. Inspect the current `npm` footprint before changing anything.
   - Review at least:
     - `package.json`
     - `tsconfig.json` and any extended tsconfig files that define the TypeScript program surface
     - `package-lock.json` and `npm-shrinkwrap.json`
     - `.tool-versions`
     - `.npmrc`
     - `.husky/`, `.hooks/`, or equivalent hook configuration
     - imports in every file included by the active tsconfig program, including app entrypoints, polyfills, bootstrap files, tests, and support files
         - build-consumed stylesheets and style entrypoints, including CSS, PostCSS, SCSS, and files reached via `@import`, `@use`, or `@forward`
     - `README.md`, `AGENTS.md`, `.github/copilot-instructions.md`, `.github/instructions/**`, and `.github/prompts/**` inside the package root
   - Catalogue every `npm`, `npx`, and `npm run` reference across the package root.
   - Catalogue every CLI binary and explicitly named package referenced by scripts, hooks, and `lint-staged`.
   - Resolve each referenced CLI binary to the package that provides it, and record whether that package is declared directly or only appears transitively or through a `peerDependency`.
   - Inspect lint, format, build, test, and commit-related config files for shared configs, parsers, plugins, formatters, and reporters that may rely on undeclared `peerDependencies`.
   - Compare direct imports from files included by tsconfig against direct dependencies in `package.json`.
   - Compare package-root references from build-consumed stylesheets against direct dependencies in `package.json`.
   - Normalize subpath imports to their package roots when doing that comparison.
   - Compare `compilerOptions.types` against direct `@types/*` declarations.
   - Treat missing direct dependencies as a preflight issue to fix in bulk before validation.

3. Confirm risky decisions before editing.
   - Decide whether each `npx` usage should become `pnpm exec` or `pnpm dlx`.
   - Confirm whether the current hook layout should be preserved or migrated.
   - Check whether `.tool-versions`, `engines`, or `.npmrc` require pnpm-specific adjustments.
   - Check whether scripts, hooks, `lint-staged`, or tool config packages rely on binaries, parsers, plugins, formatters, or reporters that must be declared directly, especially when they currently arrive only through `peerDependencies`.
   - If a decision can be inferred safely, state the inference and continue.
   - If a decision is truly blocking, ask only that specific question.

4. Update `package.json` and package-manager files.
   - Rewrite scripts, `lint-staged`, and `engines` entries as needed while preserving unrelated behavior.
   - When `project:analysis` exists, rewrite it to:

```json
"project:analysis": "pnpm dlx --package @amiga-fwk-web/cli amiga-fwk-web project-analysis -o ./dist/project_analysis.yml"
```

   - Rewrite forwarded-argument patterns explicitly. Examples:
     - `npm run lint -- --fix` -> `pnpm lint --fix`
     - `npm run lint -- --format @scope/formatter` -> `pnpm lint --format @scope/formatter`
     - `npm run test:base -- --run --coverage` -> `pnpm test:base --run --coverage`
    - If using shorthand `pnpm <script>`, do not keep the extra `--`.
    - Add direct package declarations for:
      - packages imported directly by files included by tsconfig
          - packages referenced directly by build-consumed stylesheets or other non-TypeScript files resolved by the build tool
      - type libraries referenced by `compilerOptions.types`
      - CLI binaries used by scripts, hooks, or `lint-staged`
      - parser, plugin, shared-config, formatter, or reporter peer dependencies required by lint, build, test, or commit tooling configuration
      - explicitly named formatter or reporter packages used by commands
    - Put runtime imports in `dependencies` and test-only or tooling-only imports in `devDependencies` when appropriate.
    - Do not rely on npm flattening, umbrella packages, lockfile entries, or ambient declaration shims to satisfy direct imports under `pnpm`.
    - If a script invokes a CLI directly, declare the package that provides that binary directly even when a shared config package currently exposes it only via `peerDependencies`. Example: if `lint` runs `eslint`, declare `eslint` directly rather than assuming `@inditex/eslint-config` or another shared config will make it available.
   - Add or update `.tool-versions` using the AMIGA convention:

```text
ivm-node 22.17.1
ivm-pnpm 10.24.0
```

   - Create `pnpm-workspace.yaml` in the package root when it does not already exist, using:

```yaml
lockfileIncludeTarballUrl: true
minimumReleaseAge: 1440 # 24 hours
minimumReleaseAgeExclude: ["@amiga-fwk-web/*", "@inditex/*", "@amiga-js*", "@inditex-api/*"]
```

   - Review `.npmrc` and keep registry or auth settings while adapting or removing incompatible npm-specific options.
   - Preserve an existing `prepare` script that configures Git hooks. The canonical AMIGA pattern is:

```json
"prepare": "git config core.hooksPath code/.hooks"
```

5. Update hook entrypoints, docs, and package-manager artifacts.
   - Update hook scripts that still call `npm` or `npx`.
   - Update package-root documentation references from `npm` to `pnpm`, including `README.md`, `AGENTS.md`, `.github/**`, and other local docs.
   - Do not edit workflow files under `.github/workflows/`; instead, report them as follow-up items if they still reference `npm`.
   - Delete `package-lock.json` and clean `node_modules` only after the pnpm configuration is already in place.

6. Apply AMIGA Web-specific checks.
    - Preserve existing `@amiga-fwk-web/*` versions unless a migration fix makes a direct declaration necessary.
    - Preserve Vite base paths, modes, and build semantics.
    - Review these scripts with extra care when present: `build`, `build:snapshot`, `lint`, `lint:report`, `verify`, `verify:snapshot`, `release:prepare`, `project:analysis`, `prepare`, `test:verify`.
    - If source code or build-consumed stylesheets import `@amiga-fwk-web/<module>` directly, declare that package directly even if `@amiga-fwk-web/all` is already present.
   - For `project:analysis`, prefer `pnpm dlx --package @amiga-fwk-web/cli amiga-fwk-web project-analysis -o ./dist/project_analysis.yml` instead of keeping `@amiga-fwk-web/cli` installed only for that script.
   - After rewriting `project:analysis`, search for remaining uses of `@amiga-fwk-web/cli` in scripts, hooks, config, and source imports. If no other real use remains, remove `@amiga-fwk-web/cli` from direct dependencies.
    - If an AMIGA Web CLI tool is already in dependencies, use `pnpm exec`. If it is transient, use `pnpm dlx`.
    - For ESLint-based flows, ensure `eslint` itself and any parser, plugin, shared config, formatter, or reporter referenced by scripts or config are declared directly instead of relying on transitive or peer installation side effects.

7. Validate safely and completely.
   - Search for residual `npm `, `package-lock`, old hook-path references, and suspicious pnpm migrations such as `pnpm .* -- --`.
   - Validate against a clean install state so stale or previously flattened `node_modules` contents do not hide missing direct declarations.
   - Confirm that every direct import, build-resolved stylesheet package reference, `compilerOptions.types` entry, CLI binary, and named formatter or reporter package is declared directly.
   - Confirm that every script-invoked CLI resolves from a directly declared package, not only from a transitive install or a shared config package's `peerDependencies`.
   - Confirm that `@amiga-fwk-web/cli` is not kept as a direct dependency unless it is still used outside the `pnpm dlx --package @amiga-fwk-web/cli ...` `project:analysis` script.
   - Confirm that `pnpm-workspace.yaml` exists in the package root.
   - Confirm that `.tool-versions` contains `ivm-pnpm`.
   - Run validation from the package root in this order when the scripts exist:
     1. `pnpm i`
     2. `pnpm build` if the package defines a build script; for Vite-based AMIGA Web SPAs this is mandatory
     3. the lint command actually used by the repository verification flow, for example `pnpm lint:report` when `verify` depends on it
     4. `pnpm test`
     5. `pnpm project:analysis` when it is part of the verification flow
   - If a failure is a direct consequence of the migration, fix it and re-run the affected validation steps.
   - If a command cannot be executed, explain why and include manual verification steps.

## Output Format

Return results in this order:

1. Summary of Migration
2. Checkpoints and Decisions
3. Changes Applied
4. Validation Executed
5. Open Decisions or Follow-ups

## Guardrails

- Limit the migration to the package manager change. Do not refresh unrelated framework or library versions.
- Preserve dependency versions unless a change is required to make the `pnpm` migration work.
- Do not fix unrelated technical debt or reorganize the repository structure.
- Do not migrate CI or GitHub workflow files.
- Do not switch from `.husky` to `.hooks` without justification from the repository state or the user.
- Do not assume transitive dependencies, umbrella packages, flattened installs, or shared-config `peerDependencies` will remain valid under `pnpm` or in CI.
- Do not finish the task without running `pnpm build` when a build script exists, unless you clearly explain why execution was not possible.
