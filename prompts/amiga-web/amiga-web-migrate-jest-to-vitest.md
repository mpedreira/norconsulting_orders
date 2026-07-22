---
name: amiga-web-migrate-jest-to-vitest
description: "Migrate an AMIGA Web SPA project from Jest to Vitest as test runner. Supports projects already on Vite and projects still on Webpack. Does NOT change the bundler, does NOT change the package manager."
argument-hint: "Target project code root (where the package.json file is located), for example: code"
agent: agent
---

Migrate an AMIGA Web SPA project from **Jest** to **Vitest** (test runner only).

## Scope — What this prompt does and does NOT do

**IN SCOPE (test runner migration only):**
- Replace Jest as test runner with Vitest
- Create `vitest.setup.ts` from existing `config/jest.*.js` setup files
- Create Vitest configuration (either embedded in `vite.config.ts` or in a standalone `vitest.config.mts`)
- Create Vitest equivalents for Jest config helpers (polyfills, env, ESM deps)
- Migrate all `*.test.tsx` / `*.test.ts` files from Jest APIs to Vitest APIs
- Update `package.json` scripts (`test`, `test:base`, `test:unit`, `test:verify`, `test:watch`)
- Update `tsconfig.json` types to include Vitest globals
- Update ESLint config to use Vitest plugin instead of Jest plugin
- Replace Jest dependencies with Vitest equivalents in `package.json`
- Update Stryker/mutation testing config if present (`@stryker-mutator/jest-runner` → `@stryker-mutator/vitest-runner`)
- Migrate test utility wrappers and custom render helpers

**OUT OF SCOPE — do NOT touch:**
- **Bundler**: Do NOT migrate from Webpack to Vite. Do NOT change `webpack.config.js`, build scripts, or bundler dependencies. If the project uses Webpack, keep it. If it uses Vite, keep it.
- **Package manager**: Keep the current package manager (pnpm, npm). Do NOT change it.
- **Application code**: Do NOT refactor business logic, components, routes, or styles.
- **Framework version**: Keep the current `@amiga-fwk-web/*` version as-is.
- **Linting/formatting**: Only update test-specific ESLint rules. Do NOT change other lint config.
- **Development mocks / MSW**: Do NOT add or migrate MSW. Keep existing mock API setup as-is.

## Objective

- Replace Jest as the test runner with Vitest across the target package.
- Follow the AMIGA Framework Web conventions as defined by the **Vite application snippet** (`doc-amigawebsnippets/snippets/examples/vite-hello-world`).
- Preserve all existing test functionality, coverage reporting, and CI integration.
- Validate the migration by running `test`, `lint`, and `types:check` successfully.

## Important Constraints

- **Two scenarios supported**: The project may use either Webpack or Vite as bundler. The migration approach differs slightly:
  - **Vite-based project**: Embed Vitest config in the existing `vite.config.ts` under the `test` property. Import `defineConfig` from `vitest/config` instead of `vite`.
  - **Webpack-based project**: Create a standalone `vitest.config.mts` file. The project does NOT have a `vite.config.ts`. Vitest works independently of the bundler — it uses Vite internally for test transformation only.
- **Do NOT change `"type": "module"`** in `package.json` unless it is already set. If the project is on Webpack and does NOT have `"type": "module"`, use `.mts` extension for Vitest config files. If it already has `"type": "module"`, use `.ts`.
- **Babel is NOT needed for Vitest**: Vitest uses Vite's transform pipeline (esbuild) instead of Babel/`ts-jest`. Remove Babel-related test dependencies only if they are not used by the bundler.
- **`@amiga-fwk-web/webpack` references in Jest config**: These MUST be removed. The Jest config files typically use `inProject()`, `findFile()`, `requireFile()` from `@amiga-fwk-web/webpack`. Vitest does not need any of this — it uses native ESM and Vite's resolver.
- **Keep `@testing-library/*` packages**: They are test-runner-agnostic and work with both Jest and Vitest.
- **Do NOT change** unrelated framework versions, business logic, or library code.
- **Do NOT remove** any existing test coverage or assertions.

## Execution Steps

### Phase 1 — Preparation

1. **Resolve the target package root** (default: `code`).
2. **Determine the bundler** being used:
   - If `vite.config.ts` exists at the package root → **Vite-based project**.
   - If `config/webpack.config.js` exists → **Webpack-based project**.
   - If both exist, the project is in a mixed state — prefer embedding in `vite.config.ts`.
3. **Read and understand the current Jest configuration**:
   - `config/jest.config.js` (or `.cjs`) — the main Jest config: test environment, transforms, module name mappers, setup files, reporters, coverage config.
   - `config/jest.env.js` (or `.cjs`) — environment variables and global mocks for test env.
   - `config/jest.polyfills.js` (or `.cjs`) — polyfills loaded before tests (core-js, fetch, ResizeObserver, Intl, etc.).
   - `config/jest.reacttesting.js` (or `.cjs`) — `@testing-library/jest-dom` setup, `@testing-library/user-event` import.
   - `config/jest.esm.js` (or `.cjs`) — list of ESM-only packages that need transformation.
   - `config/jest.transformer.js` (or `.cjs`) — Babel transformer config with module-resolver aliases.
   - `config/jest.nullmapper.js` (or `.cjs`) — maps CSS/images/MD to empty exports.
   - `config/jest.svgiconmapper.js` (or `.cjs`) — maps `.icon.svg` to a React SVG component.
   - `config/babel.config.js` (or `.cjs`) — Babel presets and plugins used by `jest.transformer.js`.
4. **Read `package.json`**: scripts, dependencies, devDependencies, `type` field, `engines`.
5. **Read `tsconfig.json`**: types, paths, module resolution.
6. **Read `.eslintrc` or `eslint.config.*`**: check for `eslint-plugin-jest` rules.
7. **Check the Vitest snippet reference** at `doc-amigawebsnippets/snippets/examples/vite-hello-world/code/` for canonical file structures.
8. **Scan test files** (`src/**/*.test.{ts,tsx}`) to understand usage patterns — identify all `jest.*` calls that will need replacing with `vi.*` equivalents (see Phase 8 for the full mapping table).

### Phase 2 — Create Vitest Configuration

#### Scenario A: Vite-based project (has `vite.config.ts`)

9a. **Update `vite.config.ts`**:
   - Change the import from `import { defineConfig } from "vite"` to `import { defineConfig } from "vitest/config"`.
   - Add the `test` block with Vitest configuration:
     ```ts
     test: {
       environment: "jsdom",
       environmentOptions: {
         url: "http://localhost",
       },
       globals: true,
       setupFiles: path.resolve(__dirname, "vitest.setup.ts"),
       include: ["src/**/*.test.{ts,tsx}"],
       exclude: ["**/node_modules/**"],
       pool: "forks",
       testTimeout: 20000,
       hookTimeout: 20000,
       server: {
         deps: {
           inline: [
             // Migrate from jest.esm.js — convert string names to regex patterns
             /@amiga-fwk-web\/.+/,
             /@inditex\/sewingiopdsweb-.+/,
             // ... other ESM deps from jest.esm.js
             "vitest-canvas-mock",
           ],
         },
       },
       reporters: ["default", "json", "vitest-sonar-reporter"],
       outputFile: {
         json: "reports/test-report/test-report.json",
         "vitest-sonar-reporter": "reports/sonar-report.xml",
       },
       coverage: {
         provider: "v8",
         include: ["src/**/*.{ts,tsx}"],
         exclude: ["**/*.test.{ts,tsx}", "src/main.tsx"],
         reporter: ["text", "html", "lcov"],
         reportsDirectory: "reports/vitest-coverage",
       },
     },
     ```

#### Scenario B: Webpack-based project (no `vite.config.ts`)

9b. **Create `vitest.config.mts`** at the package root:
   ```ts
   import path from "node:path";
   import { fileURLToPath } from "node:url";
   import { defineConfig } from "vitest/config";
   import react from "@vitejs/plugin-react";

   const __dirname = fileURLToPath(new URL(".", import.meta.url));

   export default defineConfig({
     plugins: [react()],
     resolve: {
       alias: {
         "@": path.resolve(__dirname, "src"),
         "#": path.resolve(__dirname, "test"),
         config: path.resolve(__dirname, "config"),
       },
     },
     test: {
       environment: "jsdom",
       environmentOptions: {
         url: "http://localhost",
       },
       globals: true,
       setupFiles: [
         "./config/vitest.env.ts",
         "./config/vitest.polyfills.ts",
         "./config/vitest.setup.ts",
       ],
       include: ["src/**/*.test.{ts,tsx}"],
       exclude: ["**/node_modules/**"],
       pool: "forks",
       testTimeout: 20000,
       hookTimeout: 20000,
       server: {
         deps: {
           inline: [
             // Migrate from jest.esm.js
           ],
         },
       },
       reporters: ["default", "json", "vitest-sonar-reporter"],
       outputFile: {
         json: "reports/test-report/test-report.json",
         "vitest-sonar-reporter": "reports/sonar-report.xml",
       },
       coverage: {
         provider: "v8",
         include: ["src/**/*.{ts,tsx}"],
         exclude: ["**/*.test.{ts,tsx}", "src/main.tsx"],
         reporter: ["text", "html", "lcov"],
         reportsDirectory: "reports/vitest-coverage",
       },
     },
     css: {
       modules: {},
     },
   });
   ```

   **NOTE for Webpack projects**: `@vitejs/plugin-react` is needed as a devDependency for JSX support in tests, even though the app uses Webpack for bundling. Vitest uses Vite internally for test file transformation.

### Phase 3 — Create Vitest Setup Files

10. **Create `vitest.setup.ts`** (or `config/vitest.setup.ts` for Webpack projects):
    Consolidate the functionality from `jest.reacttesting.js`, `jest.env.js`, and `jest.polyfills.js`:

    ```ts
    import { afterEach, vi } from "vitest";
    import { cleanup } from "@testing-library/react";

    // ── Extend expect() matchers with testing-library DOM matchers ──
    import "@testing-library/jest-dom/vitest";

    // ── Import user-event ──
    import "@testing-library/user-event";

    // ── Intl polyfills (if project uses them) ──
    import "@formatjs/intl-numberformat/polyfill";
    import "@formatjs/intl-numberformat/locale-data/en";
    import "@formatjs/intl-numberformat/locale-data/es";
    // Canvas mock for Lottie-related tests
    import "vitest-canvas-mock";

    // ── Resize observer polyfill ──
    import { ResizeObserver as ResizeObserverPolyfill } from "@juggle/resize-observer";
    if (typeof window !== "undefined") {
      if (!window.ResizeObserver) {
        window.ResizeObserver = ResizeObserverPolyfill;
      }
    }

    // ── DOM polyfills ──
    if (typeof Element !== "undefined") {
      Element.prototype.scrollIntoView = vi.fn();
    }
    if (typeof document !== "undefined") {
      document.queryCommandSupported = () => false;
      Element.prototype.scrollTo = vi.fn();
    }

    // ── Environment variables ──
    process.env.NODE_ENV = "test";
    (globalThis as Record<string, unknown>).AMIGA = {
      APP_VERSION: "vX.Y.Z",
      PUBLISHING_ENDPOINTS: false,
    };

    // ── Silence console output during tests ──
    globalThis.console = {
      ...globalThis.console,
      log: vi.fn(),
      debug: vi.fn(),
      info: vi.fn(),
      warn: vi.fn(),
      error: vi.fn(),
    };

    // ── window.matchMedia mock (jsdom does not implement it) ──
    Object.defineProperty(window, "matchMedia", {
      writable: true,
      value: vi.fn().mockImplementation((query: string) => ({
        matches: false,
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      })),
    });

    // ── Auto-cleanup after each test ──
    afterEach(() => {
      cleanup();
    });
    ```

    **IMPORTANT**: Adapt this file to the project's actual needs. If the project:
    - Does NOT use Lottie animations → remove `vitest-canvas-mock` import
    - Does NOT use `@formatjs/intl-numberformat` → remove those polyfill imports
    - Does NOT silence console → remove the console override
    - Has additional global mocks in `jest.env.js` (e.g., `vi.mock("@amiga-fwk-web/config/use-config")`) → include them
    - Uses `fake-indexeddb` → add `import "fake-indexeddb/auto"`

    **Do NOT carry over legacy polyfills** from `jest.polyfills.js` such as `core-js/stable`, `isomorphic-fetch`, `regenerator-runtime/runtime`, or `intersection-observer`. These are unnecessary in Node 22 + Vitest (which uses esbuild). Keeping them causes CI failures when the package is not in `devDependencies`. Only keep Intl polyfills if the project actually uses `@formatjs/*`.

### Phase 4 — Migrate ESM Dependencies List

11. **Convert `config/jest.esm.js` to Vitest's `server.deps.inline`**:
    - Jest uses `transformIgnorePatterns` with a negation regex to allow transforming ESM-only packages.
    - Vitest uses `server.deps.inline` which is simpler — just list the packages or regex patterns.
    - Convert the string array from `jest.esm.js` to regex patterns:

    ```js
    // jest.esm.js (BEFORE):
    module.exports = [
      "@amiga-fwk-web",
      "@inditex[/+]sewingiopdsweb-.+",
      "react-markdown",
      "uuid",
      // ...
    ];

    // vitest.config (AFTER) — server.deps.inline:
    [
      /@amiga-fwk-web/,
      /@inditex\/sewingiopdsweb-.+/,
      /react-markdown/,
      /uuid/,
      "vitest-canvas-mock",
      // ...
    ]
    ```

    **TIP**: Start with a broad pattern (`/@amiga-fwk-web/`) and add specific packages only when Vitest reports ESM loading errors. Vitest is generally better at handling ESM than Jest.

### Phase 5 — Update package.json

12. **Update test scripts**:
    ```json
    "test": "npm run test:unit",
    "test:base": "vitest --passWithNoTests --config ./vitest.config.mts",
    "test:unit": "cross-env VITEST_MIN_THREADS=1 VITEST_MAX_THREADS=4 npm run test:base -- --run --coverage",
    "test:verify": "cross-env VITEST_MIN_THREADS=1 VITEST_MAX_THREADS=$(${TOTAL_CPUS:-2}-1) npm run test:base -- --run --coverage",
    "test:watch": "npm run test:base",
    "test:ui": "npm run test:base -- --ui"
    ```

    **For Vite-based projects**, `--config` is not needed since `vite.config.ts` contains the test config:
    ```json
    "test:base": "vitest --passWithNoTests",
    ```

    **IMPORTANT**: Keep the same `VITEST_MIN_THREADS` / `VITEST_MAX_THREADS` pattern used across AMIGA projects. These env vars control Vitest's thread pool parallelism.

13. **Add new devDependencies**:
    ```json
    "@vitejs/plugin-react": "^4.3.4",
    "@vitest/coverage-v8": "^4.1.5",
    "@vitest/ui": "^4.1.5",
    "vitest": "^4.1.5",
    "vitest-canvas-mock": "0.3.3",
    "vitest-sonar-reporter": "3.0.0"
    ```

    **For Vite-based projects**: `@vitejs/plugin-react` is likely already present — do not duplicate it. If the project doesn't already have `"type": "module"` and you add Vitest to a Webpack project, also add `vite` as a devDependency (Vitest requires it as a peer dependency).

    If the project already has `@amiga-fwk-web/vitest`, keep it — it provides AMIGA-specific test helpers.

14. **Remove Jest-only devDependencies** (only if NOT used by other tooling):
    - `jest`
    - `jest-environment-jsdom`
    - `jest-canvas-mock`
    - `jest-html-reporter`
    - `jest-sonar`
    - `jest-bamboo-reporter`
    - `ts-jest`
    - `babel-jest`
    - `@types/jest`
    - `@amiga-fwk-web/jest`
    - `expect` (Jest's expect package — Vitest has its own built-in `expect`)
    - **Babel dependencies — depends on the bundler**:
      - **If the project is on Vite**: Remove ALL Babel deps that were exclusively used by Jest's transform pipeline — Vite uses esbuild, not Babel:
        - `@babel/cli`, `@babel/core`, `@babel/preset-env`, `@babel/preset-react`
        - `@babel/eslint-parser` (only if `.eslintrc` uses `@typescript-eslint/parser` instead — check `"parser"` field)
        - `babel-plugin-module-resolver` (Vitest uses Vite's `resolve.alias` natively)
        - `babel-plugin-jsx-remove-data-test-id` (Vite uses `rollup-plugin-jsx-remove-attributes` instead)
        - Also **delete `config/babel.config.cjs`** — it is not referenced by Vite or Vitest.
        - **Keep** `babel-plugin-react-compiler` if the project uses the React Compiler (check ESLint plugins and `vite.config.ts`).
      - **If the project is on Webpack**: Keep `@babel/core`, `@babel/preset-env`, `@babel/preset-react`, `babel-plugin-module-resolver`, `@babel/eslint-parser`, and `config/babel.config.js` — Webpack still uses them for its build pipeline.
    - **Keep `eslint-plugin-jest`**: `@inditex/eslint-config` (v1.x and v2.x) declares `eslint-plugin-jest` as a **peerDependency** and registers `jest` as a plugin internally. Removing it will break `npm install` (peer dep warning) and `eslint` (plugin not found). Instead, disable all `jest/*` rules in the test files override (see Phase 7).
    - **Keep**: `@testing-library/jest-dom` (v6+ supports Vitest via `@testing-library/jest-dom/vitest`), `@testing-library/react`, `@testing-library/user-event`, `jsdom`.

15. **Update Stryker mutation testing config** (if present):
    - Replace `@stryker-mutator/jest-runner` with `@stryker-mutator/vitest-runner` in devDependencies.
    - Update `stryker.conf.cjs` (or `stryker.config.*`):
      ```js
      // BEFORE:
      plugins: ["@stryker-mutator/jest-runner"],
      testRunner: "jest",
      jest: { configFile: "./config/jest.config.js" },

      // AFTER:
      plugins: ["@stryker-mutator/vitest-runner"],
      testRunner: "vitest",
      vitest: { configFile: "./vitest.config.mts" },
      ```
    - Create a `vitest.stryker.config.mts` that extends the base config but disables coverage and adds `.stryker-tmp` to excludes.

### Phase 6 — Update TypeScript Configuration

16. **Update `tsconfig.json` types**:
    - Remove `"@types/jest"` from `types` array (if present).
    - Add `"vitest/globals"` to `types` array (enables global `describe`, `it`, `expect`, `vi` etc. without imports).
    - Add `"@testing-library/jest-dom/vitest"` to `types` array (enables type checking for custom matchers).
    - Example:
      ```json
      "types": ["node", "vitest/globals", "@testing-library/jest-dom/vitest"]
      ```
    - If the project uses Vite, also keep `"vite/client"` in the types array.
    - **NOTE**: `vitest/globals` does NOT expose `Mock` or `MockedFunction` as global types. Create `@types/vitest.d.ts` to declare them globally (see Common Issues section).

### Phase 7 — Update ESLint Configuration

17. **Update ESLint config for Vitest**:
    - `@inditex/eslint-config` extends `eslint-plugin-jest` internally and enables `jest/*` rules. Since the project now uses Vitest, ALL `jest/*` rules must be disabled in a test files override.
    - **Do NOT remove `eslint-plugin-jest` from devDependencies** — it is a peerDependency of `@inditex/eslint-config` (see step 17).
    - Add `@vitest/eslint-plugin` to devDependencies.
    - In the test files override, disable **every** `jest/*` rule inherited from `@inditex/eslint-config` and add Vitest rules:
      ```json
      {
        "files": ["**/*.{test,testIT,spec}.{ts,tsx,js,jsx}"],
        "plugins": ["@vitest"],
        "rules": {
          "@vitest/prefer-strict-equal": "error",
          "@vitest/no-conditional-tests": "warn",
          "jest/expect-expect": "off",
          "jest/no-alias-methods": "off",
          "jest/no-commented-out-tests": "off",
          "jest/no-deprecated-functions": "off",
          "jest/no-disabled-tests": "off",
          "jest/no-done-callback": "off",
          "jest/no-duplicate-hooks": "off",
          "jest/no-export": "off",
          "jest/no-focused-tests": "off",
          "jest/no-identical-title": "off",
          "jest/no-if": "off",
          "jest/no-interpolation-in-snapshots": "off",
          "jest/no-jasmine-globals": "off",
          "jest/no-standalone-expect": "off",
          "jest/no-test-return-statement": "off",
          "jest/prefer-comparison-matcher": "off",
          "jest/prefer-equality-matcher": "off",
          "jest/prefer-spy-on": "off",
          "jest/prefer-strict-equal": "off",
          "jest/prefer-to-be": "off",
          "jest/prefer-to-contain": "off",
          "jest/prefer-to-have-length": "off",
          "jest/prefer-todo": "off",
          "jest/require-to-throw-message": "off",
          "jest/require-top-level-describe": "off",
          "jest/valid-describe-callback": "off",
          "jest/valid-expect": "off",
          "jest/valid-title": "off"
        }
      }
      ```

### Phase 8 — Migrate Test Files

18. **Global search-and-replace across all `*.test.{ts,tsx}` files**:

    Since `globals: true` is set in the Vitest config, `describe`, `it`, `expect`, `beforeEach`, `afterEach`, `beforeAll`, `afterAll` work without imports (same as Jest). The main changes are:

    | Jest API | Vitest API | Notes |
    |---|---|---|
    | `jest.fn()` | `vi.fn()` | |
    | `jest.mock("module")` | `vi.mock("module")` | Vitest hoists `vi.mock()` calls automatically |
    | `jest.mock("module", () => ...)` | `vi.mock("module", () => ...)` | Same pattern, different prefix |
    | `jest.spyOn(obj, "method")` | `vi.spyOn(obj, "method")` | |
    | `jest.useFakeTimers()` | `vi.useFakeTimers()` | |
    | `jest.useRealTimers()` | `vi.useRealTimers()` | |
    | `jest.advanceTimersByTime(ms)` | `vi.advanceTimersByTime(ms)` | |
    | `jest.runAllTimers()` | `vi.runAllTimers()` | |
    | `jest.runOnlyPendingTimers()` | `vi.runOnlyPendingTimers()` | |
    | `jest.clearAllMocks()` | `vi.clearAllMocks()` | |
    | `jest.resetAllMocks()` | `vi.resetAllMocks()` | |
    | `jest.restoreAllMocks()` | `vi.restoreAllMocks()` | |
    | `jest.mocked(fn)` | `vi.mocked(fn)` | |
    | `jest.requireActual("module")` | `await vi.importActual("module")` | **ASYNC** — must await it |
    | `jest.requireMock("module")` | Use `import` + `vi.mocked()` | No direct equivalent — see Common Issues |
    | `jest.setTimeout(ms)` | `vi.setConfig({ testTimeout: ms })` | Or use `testTimeout` in config |
    | `jest.genMockFromModule("m")` | Not available — use `vi.mock()` | Manual migration needed |

    **CRITICAL — `vi.mock()` factories for default exports**:
    Vitest requires mock factories to return objects. If the original module uses a default export, the factory must return `{ default: ... }`. Jest was lenient about this; Vitest is not.

    ```ts
    // WRONG — Jest allowed this, Vitest does NOT:
    vi.mock("./component", () => () => <div>Mock</div>);

    // CORRECT:
    vi.mock("./component", () => ({ default: () => <div>Mock</div> }));
    ```

    **CRITICAL — partial mocks must include all consumed exports**:
    If a `vi.mock()` factory returns a partial object, any named export accessed from the mock that is NOT in the returned object will throw an error. Ensure all consumed exports are included, or use `importOriginal` to spread the original module.

    **CRITICAL — `jest.requireActual` migration**:
    The most error-prone migration is `jest.requireActual()` → `vi.importActual()` because the latter is **async**.

    ```ts
    // BEFORE (Jest):
    jest.mock("react-router-dom", () => ({
      ...jest.requireActual("react-router-dom"),
      useNavigate: jest.fn(),
    }));

    // AFTER (Vitest):
    vi.mock("react-router-dom", async () => ({
      ...(await vi.importActual("react-router-dom")),
      useNavigate: vi.fn(),
    }));
    ```

    Note the factory function becomes `async` and `vi.importActual()` is `await`ed.

    Alternatively, Vitest supports a shorter pattern using `importOriginal`:
    ```ts
    vi.mock("react-router-dom", async (importOriginal) => ({
      ...(await importOriginal()),
      useNavigate: vi.fn(),
    }));
    ```

19. **Migrate manual `__mocks__` directories**:
    - Jest uses `__mocks__` directories next to files for automatic mocking. Vitest supports the same pattern but also supports `__mocks__` at the project root level.
    - If the project has `test/__mocks__/` or `src/__mocks__/` directories, they should continue to work.
    - If mocks use `module.exports` (CJS), convert them to ESM (`export default` / `export const`).

20. **Handle snapshot tests**:
    - Vitest uses the same snapshot format as Jest. Existing `__snapshots__` directories will be regenerated on first run.
    - Run tests with `--update` flag once after migration to regenerate snapshots: `vitest --run --update`.

21. **Handle `jest.mock()` hoisting differences**:
    - Both Jest and Vitest hoist mock calls to the top of the file.
    - **Vitest difference**: In Vitest, `vi.mock()` factory functions cannot reference variables defined outside the factory unless those variables are also hoisted (e.g., `vi.hoisted()`).
    - If a test defines a variable and uses it inside `vi.mock()`, use `vi.hoisted()`:
      ```ts
      // BEFORE (Jest — works because Jest hoists more aggressively):
      const mockFn = jest.fn();
      jest.mock("./module", () => ({ myFn: mockFn }));

      // AFTER (Vitest — must use vi.hoisted):
      const { mockFn } = vi.hoisted(() => ({ mockFn: vi.fn() }));
      vi.mock("./module", () => ({ myFn: mockFn }));
      ```

### Phase 9 — Cleanup Jest Files

22. **Remove old Jest configuration files** (after successful validation):
    - `config/jest.config.js` (or `.cjs`)
    - `config/jest.env.js` (or `.cjs`)
    - `config/jest.polyfills.js` (or `.cjs`)
    - `config/jest.reacttesting.js` (or `.cjs`)
    - `config/jest.esm.js` (or `.cjs`)
    - `config/jest.transformer.js` (or `.cjs`)
    - `config/jest.nullmapper.js` (or `.cjs`)
    - `config/jest.svgiconmapper.js` (or `.cjs` or `.jsx`)
    - Keep `config/babel.config.js` if it is still used by the bundler (Webpack).

23. **Update `sonar-project.properties`** (if present):
    - Update coverage report path from `reports/jest-coverage` to `reports/vitest-coverage`.
    - Update test report path from `reports/jest-sonar` to `reports/sonar-report.xml` (or whatever path is configured in `vitest-sonar-reporter`).

24. **Verify no active Jest references remain**:
    - Search for `jest.fn`, `jest.mock`, `jest.spyOn`, `jest.config`, `jest.env`, `jest.polyfills` across source and config files.
    - Search for `from "jest"` or `require("jest")` imports.
    - Ignore occurrences in lockfiles, `node_modules/`, and `@testing-library/jest-dom` (which is correctly named despite supporting Vitest).

### Phase 10 — Validation

25. **Install dependencies**: Run `npm install` (or `pnpm install`).
26. **Type check**: Run `npm run types:check` (or equivalent) and fix any TypeScript errors.
27. **Tests**: Run `npm run test` and fix any test failures.
    - **Common first-run issues**:
      - ESM module loading errors → add the package to `server.deps.inline`
      - `ReferenceError: jest is not defined` → missed a `jest.` → `vi.` replacement
      - `vi.mock() factory cannot access variable` → use `vi.hoisted()`
      - `jest.requireActual is not a function` → replace with `await vi.importActual()`
      - Snapshot mismatches → run with `--update` to regenerate
28. **Lint**: Run `npm run lint` and fix any linting errors (e.g. `jest/*` rules triggering on Vitest code).
29. **Mutation tests** (if applicable): Run `npm run test:mutation` and verify Stryker works with the Vitest runner.

## Common Issues and Fixes

### `Mock` and `MockedFunction` types are not global in Vitest
**`vitest/globals`** declares `vi`, `describe`, `it`, `expect`, etc. as globals, but does **NOT** export `Mock` or `MockedFunction` as global types. These types are only available via `import { Mock, MockedFunction } from "vitest"` (re-exported from `@vitest/spy`).

**Solution**: Create a global type declaration file `@types/vitest.d.ts` at the package root:
```ts
import type { Mock as VitestMock, MockedFunction as VitestMockedFunction } from "vitest";

declare global {
  type Mock = VitestMock;
  type MockedFunction<T extends (...args: never[]) => unknown> = VitestMockedFunction<T>;
}
```
Then add `Mock` and `MockedFunction` to the ESLint globals in the test files config to avoid `no-undef` errors:
```js
languageOptions: {
  globals: {
    Mock: "readonly",
    MockedFunction: "readonly",
  },
},
```

### `vi.mock()` factory must return an object for default exports
Vitest (unlike Jest) requires `vi.mock()` factories that mock default exports to return `{ default: ... }`. Jest was lenient and allowed returning a function directly.

```ts
// WRONG — fails with "vi.mock() is not returning an object"
vi.mock("./my-component", () => () => <div>Mock</div>);
vi.mock("./my-hook", () => () => ({ value: 42 }));
vi.mock("./my-module", () => vi.fn());

// CORRECT — wrap default export in { default: ... }
vi.mock("./my-component", () => ({ default: () => <div>Mock</div> }));
vi.mock("./my-hook", () => ({ default: () => ({ value: 42 }) }));
vi.mock("./my-module", () => ({ default: vi.fn() }));
```

### Missing named exports in partial mocks
Vitest is stricter than Jest: if a `vi.mock()` factory returns a partial object, accessing an **undefined** named export from the mocked module will throw `No "ExportName" export is defined on the mock`. Jest silently returned `undefined`.

**Solution**: Ensure the mock factory returns all exports that the source module (or importing modules) consume. If you only need to mock some exports, use `importOriginal`:
```ts
vi.mock("my-module", async (importOriginal) => ({
  ...(await importOriginal()),
  myOverriddenExport: vi.fn(),
}));
```

### Multiline `jest` references missed by sed
The bulk `sed` replacement `s/jest\./vi./g` misses `jest` when it appears at the end of a line (e.g., `global.fetch = jest` with `.fn()` on the next line). **Always do a final manual scan**: `grep -rn "jest" src/ --include="*.test.*"` and filter out `jest-dom`, comments, and string literals.

### `mockImplementation()` with no arguments
In Vitest's stricter TypeScript types, `vi.spyOn(obj, "method").mockImplementation()` without arguments causes a type error `Expected 1 arguments, but got 0`. Use `.mockImplementation(() => {})` or remove the intermediate `.mockImplementation()` when chaining with `.mockReturnValue()`/`.mockResolvedValue()`.

### `jest.requireMock()` replacement
`jest.requireMock("module")` has no direct Vitest equivalent. Instead, import the module normally and use `vi.mocked()` to access the mock:
```ts
// BEFORE (Jest):
jest.requireMock("./use-search-images").default.mockReturnValue({ searchImages: vi.fn() });

// AFTER (Vitest):
import useSearchImages from "./use-search-images";
vi.mocked(useSearchImages).mockReturnValue({ searchImages: vi.fn() });
```



## Reference Projects

- **Official migration guide**: `fwk-amigaweb/docs/src/modules/ROOT/pages/general-info/migration-guides/switching-to-vite-vitest.adoc`
- **Vitest testing guide**: `fwk-amigaweb/docs/src/modules/ROOT/pages/testing/vitest.adoc`
- **Vitest snippet (canonical)**: `doc-amigawebsnippets/snippets/examples/vite-hello-world/code/`
- **SPA fully migrated to Vitest (Vite-based)**: `spa-icmfrmppurchaseprograms/code/`
- **SPA fully migrated to Vitest (Vite-based, Module Federation)**: `spa-intelligentimagesearch/code/`
- **SPA fully migrated to Vitest (Vite-based, with Stryker)**: `spa-dsplayground/code/`
- **SPA still on Jest (Webpack-based, reference for "before" state)**: `spa-dsshellplayground/code/`
- **Vitest migration guide (official Vitest docs)**: https://vitest.dev/guide/migration.html#migrating-from-jest
