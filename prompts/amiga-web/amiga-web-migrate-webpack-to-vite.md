---
name: amiga-web-migrate-webpack-to-vite
description: "Migrate an AMIGA Web SPA project from Webpack to Vite as bundler. Does NOT migrate tests (Jest stays), does NOT change package manager. Only the build/dev-server tooling changes."
argument-hint: "Target project path or package root, for example: code"
agent: agent
---

Migrate an AMIGA Web SPA project from **Webpack** to **Vite** (bundler only).

## Scope — What this prompt does and does NOT do

**IN SCOPE (bundler migration only):**
- Replace Webpack as bundler with Vite
- Replace Webpack dev server with Vite dev server
- Convert `config/webpack.config.js` → `vite.config.ts`
- Convert `config/index.html.ejs` (EJS template) → `index.html` (Vite entry, following snippet format)
- Move PostCSS config to root-level ESM format for Vite (plugins must be imported as function instances, not strings)
- Update `package.json` scripts (`build`, `build:snapshot`, `start`, `bundle:analyze`) with correct `--base` flags
- Replace Webpack-specific loaders/plugins with Vite equivalents (e.g. `@svgr/webpack` → `vite-plugin-svgr`)
- Add `"type": "module"` to `package.json`
- Rename all CJS config files in `config/` to `.cjs` extension (Jest configs, babel config)
- Update `tsconfig.json` for Vite compatibility (`module`, `moduleResolution`, `target`, `inlineSourceMap`)
- Update `src/polyfills.ts` for Vite compatibility (validatorjs fix if project uses it)
- Update `src/main.tsx` to import polyfills first
- Add/update `@types` declarations for Vite (including `@types/amiga.d.ts`)
- Migrate local development API mocks to MSW (browser worker)
- Copy favicon assets from the official snippet
- Remove Webpack-only devDependencies and add Vite ones
- Handle Module Federation migration if applicable (via `@amiga-fwk-web/vite`)

**OUT OF SCOPE — do NOT touch:**
- **Test runner**: Jest stays. Do NOT migrate to Vitest. Do NOT change test files, jest config, test scripts, or test dependencies.
- **Test mocks**: Keep current Jest/unit-test mocks as-is. Do NOT migrate test mocking to MSW in this phase.
- **Package manager**: pnpm stays. Do NOT change to npm or yarn.
- **Application code**: Do NOT refactor business logic, components, routes, or styles.
- **Framework version**: Keep the current `@amiga-fwk-web/*` version as-is. However, `@amiga-fwk-web/*` must be **>= 10.25.0** — Vite microfrontend support was not available before that version. If the project is on an older version, upgrade the framework first before running this migration.
- **Linting/formatting**: Keep ESLint config as-is.

## Objective

- Replace Webpack as the bundler with Vite across the target package.
- Follow the AMIGA Framework Web conventions as defined by the **Vite application snippet** (`doc-amigawebsnippets/snippets/examples/vite-hello-world`).
- Preserve application functionality, routing, styling, existing business logic, and **existing test infrastructure (Jest)**.
- Validate the migration by running `build`, `lint`, `types:check`, and `test` successfully.

## Important Constraints

- **Jest stays**: Do NOT migrate tests to Vitest. Keep all Jest config, test scripts, test files, and test dependencies unchanged.
- **MSW scope**: Use MSW only for local development runtime (`pnpm start`). Do NOT wire MSW into Jest/test execution.
- **Microfrontends**: This project may use Module Federation to expose microfrontend remotes. Vite MF support requires `@amiga-fwk-web/vite` helpers (`addModuleFederation`). Check the template at `cac-amigawebtemplates/templates/mfe-remote-vite` for reference. If MF migration is not feasible, document what remains Webpack-only.
- **MFE dual-mode development**: If the project exposes MFEs via Module Federation and previously self-consumed them via `<Remote>`, migrate to a **dual-mode development setup** with two scripts: `start` (direct imports, fast HMR) and `start:mfe` (federation + shadow DOM, realistic integration). The `<Remote>` self-consumption pattern is replaced with a conditional check on `import.meta.env.VITE_MFE_MODE` in the routing layer. See the new **Phase 4b — MFE Dual-Mode Development Setup** for full details.
- **Consuming external MFEs is supported**: If the project consumes MFEs from OTHER apps (e.g. `icmfimgia/GenerationBar`), the `AppWrapperMfe`/`<Remote>` pattern is correct and stays. The configmap must list these external remotes. The `index.html` polyfills differ depending on the external MFE's bundler:
  - **External MFE uses Webpack**: add webpack sharing polyfills + `window.linkTagInjectors` in `index.html` `<head>`.
  - **External MFE uses Vite**: add `bundler: "vite/originjs"` to that remote's configmap entry.
- **Do NOT change** unrelated framework versions, business logic, or library code.
- **Do NOT remove** any existing application features.
- **pnpm** is already the package manager — do not change it.

## Decision Defaults

Infer these defaults without asking the user unless a choice is truly blocking:

1. Package root: use the prompt argument; otherwise prefer `code` when it contains `package.json`.
2. Framework version: keep the current `@amiga-fwk-web/*` version — only add the new Vite-specific packages at matching versions.
3. PostCSS config: migrate to ESM root-level `postcss.config.js` using the same plugins the project currently uses.
4. SVG handling: replace `@svgr/webpack` with `vite-plugin-svgr` for `.icon.svg` files.
5. Monaco Editor: keep Monaco support — Vite does not need a Webpack plugin for it.

## Execution Steps

### Phase 1 — Preparation

1. **Resolve the target package root** (default: `code`).
2. **Read and understand the current configuration**:
   - `config/webpack.config.js` — entry points, loaders, plugins, dev server config.
   - `config/webpack.microfrontends.js` — Module Federation exposes/remotes (if present).
   - `config/postcss.config.js` — PostCSS plugins and options.
   - `config/index.html.ejs` — HTML template, meta tags, inline scripts, favicons.
   - `tsconfig.json` — compiler options, paths, module resolution.
   - `src/polyfills.ts` — current polyfills setup.
   - `src/main.tsx` — application entry point structure.
   - `@types/` — type declaration files.
   - `package.json` — scripts, dependencies, devDependencies, engines.
3. **Check the Vite snippet reference** at `doc-amigawebsnippets/snippets/examples/vite-hello-world/code/` for canonical file structures.
4. **Check `spa-sewingai/code/vite.config.ts`** as an advanced reference (it uses svgr, Monaco).
5. **Check `cac-amigawebtemplates/templates/mfe-remote-vite/`** for Module Federation + Vite reference if the project uses MF.

### Phase 2 — Add New Root-Level Configuration Files

6. **Create `vite.config.ts`** at the package root with:
   - Import from `vite` (use `defineConfig` from `vite`, NOT from `vitest/config` since we keep Jest).
   - `@vitejs/plugin-react` for JSX/Fast Refresh.
   - `vite-plugin-checker` for TypeScript checking.
   - `rollup-plugin-jsx-remove-attributes` to strip `data-testid` in production.
   - `vite-plugin-compression2` for gzip in production.
   - `browserslist-to-esbuild` for browser targeting.
   - `vite-plugin-svgr` for `.icon.svg` files (replacing `@svgr/webpack`).
   - AMIGA plugins: `amigaAssetsPlugin`, `amigaIndexPlugin`, `amigaConfigPlugin` from `@amiga-fwk-web/vite`.
   - `css.postcss` pointing to `./postcss.config.js`.
   - `resolve.alias` with `@` → `src/`, and any other aliases from the Webpack config.
   - If packages have missing `exports` entries (e.g. `@amiga-fwk-web/sewing/sizing.css`), add explicit `resolve.alias` entries pointing to `node_modules/...` paths.
   - `define` block for `process.env.NODE_ENV`, `process.env.AMIGA_FWK_WEB_APP_VERSION`.
   - `experimental.renderBuiltUrl` for dynamic context path support (only in build mode).
   - If Module Federation is needed, wrap config with `addModuleFederation` from `@amiga-fwk-web/vite`.
   - **CRITICAL for Module Federation `exposes`**: The expose path MUST point to the **exact file with extension** (e.g. `"./src/microfrontends/mfe-provider/index.ts"`), NOT a directory (e.g. `"./src/microfrontends/mfe-provider"`). The originjs federation plugin uses `resolve()` on this path to build a lookup key, but Rollup's `facadeModuleId` includes the resolved file extension. If they don't match, the plugin silently drops the `dynamicLoadingCss(...)` call from `remote-entry.js`, and **all CSS will be missing in the shadow DOM** at runtime.
   - Do NOT include a `test` block — Jest handles testing separately.

7. **Create `postcss.config.js`** at the package root (ESM format):
   - Migrate plugins from `config/postcss.config.js`.
   - **IMPORTANT**: Vite PostCSS requires plugin instances (imported functions called with options), NOT string names. Import each plugin and invoke it:
     ```js
     import postcssImport from "postcss-import";
     import postcssMixins from "postcss-mixins";
     // ... etc
     export default { plugins: [postcssImport(), postcssMixins({...}), ...] };
     ```
   - Keep the same plugins the project uses: `postcss-import`, `postcss-mixins` (with sewingiopdsweb mixins path), `postcss-preset-env` (stage 3, nesting-rules, custom-media-queries), `postcss-url`, `postcss-utilities`, `postcss-inline-svg`, `cssnano`.
   - Import browser targets from `./browserlist.js`.
   - Add the IDS custom media plugin if the project uses it (via dynamic import with try/catch).

8. **Create `browserlist.js`** at the package root:
   ```js
   export default "last 2 versions, not dead";
   ```

### Phase 3 — Create index.html

9. **Create `index.html`** at the package root (replacing `config/index.html.ejs`):
   - Use the **snippet's `index.html`** as the base template (`doc-amigawebsnippets/snippets/examples/vite-hello-world/code/index.html`).
   - Keep all `<meta>` tags, favicon links (using `__AMIGA_ASSETS__` paths), and the loading spinner CSS.
   - Use `<meta name="apple-mobile-web-app-capable" content="yes">` (not `mobile-web-app-capable`).
   - Use the snippet's inline unsupported browser message (simple inline styles, bilingual text).
   - **If the project uses Module Federation (MFE remote)**: Add a `<script>` block in `<head>` (BEFORE the module script) with polyfills for globals that the Shell normally provides but are absent in standalone/dev mode.
     - These polyfills are needed in TWO scenarios:
       1. **The app consumes external webpack-based MFEs** (e.g. `icmfimgia`): `load-remote.js` calls `__webpack_init_sharing__()` and accesses `__webpack_share_scopes__` + `window.linkTagInjectors` for CSS injection.
       2. **The app itself is consumed by a webpack-based Shell**: the Shell provides these globals, but in standalone mode they must be polyfilled.
     - If the app ONLY consumes Vite-based external MFEs (with `bundler: "vite/originjs"` in configmap), the webpack polyfills are NOT needed — only `window.linkTagInjectors` may be necessary.
     ```html
     <script>
       // Polyfill webpack sharing globals for AMIGA load-remote.js compatibility
       // when consuming webpack-based MFEs from a Vite host.
       // See: https://github.com/inditex/fwk-amigaweb/issues/4905
       if (typeof __webpack_init_sharing__ === "undefined") {
         window.__webpack_init_sharing__ = function() { return Promise.resolve(); };
       }
       if (typeof __webpack_share_scopes__ === "undefined") {
         window.__webpack_share_scopes__ = { default: {} };
       }
       // Ensure linkTagInjectors exists for MFE CSS injection
       if (!window.linkTagInjectors) {
         window.linkTagInjectors = {};
       }
     </script>
     ```
   - Add `<script type="module" src="./src/main.tsx"></script>` before `</body>`.
   - Remove Webpack-injected bundle references (`<% for (entry of htmlWebpackPlugin.files.js) %>` etc.).
   - Remove EJS template syntax (`<%= %>`, `<% %>`).
   - Remove the `window.AMIGA_FWK_WEB_CONTEXT_PATH` and custom state script blocks (handled by `amigaIndexPlugin`).

10. **Copy favicon assets from the snippet**:
    - Copy all files from `doc-amigawebsnippets/snippets/examples/vite-hello-world/code/src/assets/favicon/` to `src/assets/favicon/`.
    - This provides the standard AMIGA favicon set that `amigaAssetsPlugin` expects.

### Phase 4 — Update Existing Files

11. **Update `tsconfig.json`**:
    - Set `"target": "esnext"`.
    - Set `"module": "esnext"`.
    - Set `"moduleResolution": "bundler"`.
    - Add `"inlineSourceMap": true`.
    - Update `"lib"` to `["es2022", "dom"]`.
    - Keep `"jsx": "react"` (not `"react-jsx"` — match snippet).
    - Keep existing `paths` aliases, `strict`, and other settings.
    - Keep `"types"` including `"@testing-library/jest-dom"` (for Jest — do NOT change to vitest types).

12. **Update `src/polyfills.ts`**:
    - Only add Validatorjs setup if the project uses validatorjs:
      ```ts
      import "@amiga-fwk-web/polyfills";
      import Validator from "validatorjs";
      import validatorEnMessages from "validatorjs/src/lang/en";
      import validatorEsMessages from "validatorjs/src/lang/es";
      Validator.setMessages("en", validatorEnMessages);
      Validator.setMessages("es", validatorEsMessages);
      ```
    - If the project does NOT use validatorjs, keep polyfills.ts minimal (just `import "@amiga-fwk-web/polyfills"`).
    - Add global polyfill if needed:
      ```ts
      if (typeof (window as any).global === 'undefined') {
        (window as any).global = window;
      }
      ```

13. **Update `src/main.tsx`**:
    - Add `import "./polyfills";` as the **first import** (before any other imports including styles).
    - Keep existing application structure unchanged.
    - Change `globalThis.addEventListener` to `window.addEventListener` if present.

14. **Update `@types/global.d.ts`**:
    - Add Vite-specific declarations (merge with existing):
      ```ts
      declare module "*?raw";
      declare module "monaco-editor/esm/vs/*";
      ```
    - If the project uses svgr for `.icon.svg` files, add:
      ```ts
      declare module "*.icon.svg" {
        import React from "react";
        const SVGComponent: React.FC<React.SVGProps<SVGSVGElement>>;
        export default SVGComponent;
      }
      ```
    - Only add validatorjs declarations if the project uses validatorjs:
      ```ts
      declare module "validatorjs";
      declare module "validatorjs/src/lang/*";
      ```

15. **Ensure `@types/amiga.d.ts` exists**:
    - The snippet includes this file. If it doesn't exist, create it:
      ```ts
      declare module "@amiga-fwk-web/*";
      ```

16. **Update `package.json`**:
    - Add `"type": "module"` field.
    - **Replace ONLY build/dev scripts** with Vite equivalents (note the `--base` flag is REQUIRED for PaaS):
      ```json
      "build": "vite build --mode=production --base /__AMIGA_CONTEXT_PATH__/",
      "build:snapshot": "vite build --mode=development --base /__AMIGA_CONTEXT_PATH__/",
      "start": "vite --port <CURRENT_PORT> --base /<CURRENT_BASE_PATH>/",
      "bundle:analyze": "vite-bundle-visualizer"
      ```
    - **CRITICAL**: The `--base /__AMIGA_CONTEXT_PATH__/` flag is mandatory. `amigaIndexPlugin` uses this marker for dynamic context path support in PaaS deployments.
    - **Module Federation dev caveat**: `@amiga-fwk-web/vite` (originjs-based) only generates the `remote-entry.js` in build mode. `vite` (serve) does NOT expose the remote. For MFE projects, add a `start:mfe` script that runs **three processes** in parallel:
      1. `vite build --mode=development --watch` — continuously rebuilds to `dist/` (generates `remote-entry.js`)
      2. `vite preview --port <PREVIEW_PORT>` — serves `dist/` as a static server (the federation remote)
      3. `vite --port <DEV_PORT>` — the dev server with `VITE_MFE_MODE=true` (loads MFEs via `<Remote>`)

      ```json
      "start:mfe": "cross-env MSW_ENABLED=true vite build --mode=development --watch --base /<BASE_PATH>/ & BUILD_PID=$!; trap 'kill $BUILD_PID 2>/dev/null' EXIT INT TERM; vite preview --port <PREVIEW_PORT> --strictPort --base /<BASE_PATH>/ & PREVIEW_PID=$!; trap 'kill $BUILD_PID $PREVIEW_PID 2>/dev/null' EXIT INT TERM; cross-env VITE_MFE_MODE=true CONFIGMAP_LOCAL_PATH=resources/configmap_local_mfe.yml vite --port <DEV_PORT> --base /<BASE_PATH>/"
      ```

      **Key points**:
      - Use `&` (background) + `trap` — `vite build --watch` never exits.
      - `MSW_ENABLED=true` on the build ensures mocks are bundled into `dist/`.
      - `VITE_MFE_MODE=true` activates the conditional `<Remote>` loading in `app-routes.tsx`.
      - `CONFIGMAP_LOCAL_PATH=resources/configmap_local_mfe.yml` points to the MFE-specific configmap.
      - The preview port serves the built remote; the dev port is what you open in the browser.
      - Both `build` and `preview` MUST receive the same `--base` flag.
    - **Keep test scripts exactly as they are** (`test`, `test:base`, `test:unit`, `test:verify`, `test:watch`). Jest continues to run tests.
    - Update `test:base` script to reference `jest.config.cjs` instead of `jest.config.js`.
    - Keep: `lint`, `lint:fix`, `lint:report`, `types:check`, `format`, `prepare`, `verify`, `version:*`, `project:analysis`, `release:prepare`, `package`, `post:provisioning`, `bump:snapshot`.
    - Update `verify` and `verify:snapshot` only if their `build` step references Webpack directly.
    - **Add new devDependencies**:
      - `@amiga-fwk-web/vite`: at same version as other `@amiga-fwk-web/*` packages
      - `@vitejs/plugin-react`
      - `browserslist-to-esbuild`
      - `msw`
      - `rollup-plugin-jsx-remove-attributes`
      - `vite`
      - `vite-bundle-visualizer`
      - `vite-plugin-checker`
      - `vite-plugin-compression2`
      - `vite-plugin-svgr`
    - **Remove Webpack-only devDependencies** (bundler-specific only):
      - `webpack`, `webpack-cli`, `webpack-dev-server`, `webpack-bundle-analyzer`
      - `html-webpack-plugin`, `mini-css-extract-plugin`, `copy-webpack-plugin`, `compression-webpack-plugin`
      - `monaco-editor-webpack-plugin`
      - `@svgr/webpack`
      - `css-loader`, `postcss-loader`, `raw-loader`, `ts-loader`
      - `babel-loader` (Vite uses esbuild, not Babel for transforms)
      - `@amiga-fwk-web/webpack`
      - `ejs`
    - **Keep ALL Jest/Babel/test dependencies unchanged**:
      - `jest`, `jest-environment-jsdom`, `jest-canvas-mock`, `jest-html-reporter`, `jest-sonar`, `jest-bamboo-reporter`
      - `ts-jest`, `babel-jest`, `@types/jest`
      - `@amiga-fwk-web/jest`
      - `@babel/core`, `@babel/preset-env`, `@babel/preset-react`, `@babel/eslint-parser`
      - `babel-plugin-module-resolver`
      - `@testing-library/*` packages
      - `expect`
    - **If MSW is enabled for development mocks**:
      - Add `"msw": { "workerDirectory": ["public"] }` in `package.json`.
      - Run `pnpm exec msw init public --save` to generate `public/mockServiceWorker.js`.
      - Replace development-only `json-server` usage with MSW runtime handlers.
      - Remove legacy dev-mock dependencies no longer needed: `json-server`, `body-parser`, `cors`, `@types/cors`.
    - **Keep other shared dependencies**: `cross-env`, `lint-staged`, `postcss`, `cssnano`, etc.

17. **Migrate development mocks to MSW (dev-only)**:
    - Create `src/mocks/browser.ts`:
      ```ts
      import { setupWorker } from "msw/browser";
      import { handlers } from "./handlers";
      export const worker = setupWorker(...handlers);
      ```
    - Create `src/mocks/handlers.ts` with handlers equivalent to current local API mocks.
    - In `vite.config.ts`, define `process.env.MSW_ENABLED` for serve mode only.
    - In `src/main.tsx`, before app bootstrap:
      ```ts
      if (process.env.MSW_ENABLED) {
        const { worker } = await import("./mocks/browser");
        await worker.start({
          serviceWorker: { url: contextPath("/mockServiceWorker.js") },
          onUnhandledRequest: "bypass",
        });
      }
      ```
    - Keep test mocks untouched: do NOT import/start MSW in Jest setup files.
    - Reuse or move mock payloads from `config/server/mocks/*` into `src/mocks/data/*` ESM modules.
    - Once MSW is working, remove legacy `config/server/` json-server setup.

18. **Create `resources/` directory** and copy `configmap_local.yml`:
    - Create `resources/configmap_local.yml` (copy from `../paas/config_paas/configmap_local.yml`).
    - Or update the `amigaConfigPlugin` `configFile` path to point directly to `../paas/config_paas/configmap_local.yml`.
    - **Dual-mode dev**: If the project uses the dual-mode paradigm (Phase 4b), create TWO configmaps:
      - `resources/configmap_local.yml` — for `start` (direct mode). Does NOT need `remotes` since federation is bypassed.
      - `resources/configmap_local_mfe.yml` — for `start:mfe`. Includes a `remotes` section pointing to `http://localhost:<PREVIEW_PORT>/<BASE_PATH>` with `bundler: "vite/originjs"`.
    - Update `amigaConfigPlugin` to accept an env-var override: `configFile: process.env.CONFIGMAP_LOCAL_PATH ?? "./resources/configmap_local.yml"`.

    **Configmap remote entries — concerns:**

    a) **Configure external MFE remotes by bundler type**:
       If the app consumes MFEs from OTHER apps, those entries stay. The configuration depends on the external MFE's bundler:

       - **External MFE uses Webpack** (most common today): NO `bundler` key needed (Webpack is the default). But the Vite host app needs the webpack polyfills in `index.html` (see Step 9).
         ```yaml
         remotes:
           icmfimgia:                    # webpack-based external MFE
             baseUrl:
               localhost: http://localhost:8080/icmfimgia/web
         ```

       - **External MFE uses Vite**: Add `bundler: "vite/originjs"` to that remote's entry. Without this, the Shell defaults to Webpack loader, which injects a classic `<script>` tag instead of an ESM module import — causing `scope "<name>" is not registered` at runtime.
         ```yaml
         remotes:
           some-vite-mfe:
             bundler: "vite/originjs"     # required for Vite remotes
             baseUrl:
               localhost: http://localhost:3032/some-vite-mfe/web
         ```

    b) **For PaaS deployment (this app being consumed BY the Shell)**: The Shell's own configmap must add `bundler: "vite/originjs"` under this app's entry in the Shell's configmap. This is NOT in this app's configmaps — it's in the Shell project. Coordinate with the Shell team to add:
       ```yaml
       # In the SHELL's configmap (not this app's):
       remotes:
         icmfimgsrc:
           bundler: "vite/originjs"
           baseUrl: ...
       ```

       Update ALL configmap files under `paas/config_paas/` AND `resources/configmap_local.yml`.

### Phase 4b — MFE Dual-Mode Development Setup (if project uses Module Federation)

If the project exposes MFEs and previously self-consumed them via `<Remote>` or `AppWrapperMfe`, set up the dual-mode development paradigm. This provides two ways to run the app locally:

- **`start`** (direct mode): Imports MFE components directly — no shadow DOM, no federation, fast HMR. Best for day-to-day development.
- **`start:mfe`** (MFE mode): Loads MFEs via `<Remote>` + Module Federation inside shadow DOM — mirrors real Shell integration. Use for integration testing.

#### Step A — Create `app-routes.tsx` with conditional loading

Modify the main routing file to check `import.meta.env.VITE_MFE_MODE`:

```tsx
// Determine the route element based on the dev mode
const MfeRouteElement = import.meta.env.VITE_MFE_MODE
  ? // MFE mode: lazy-load Remote (federation + shadow DOM)
    React.lazy(async () => {
      const Remote = (await import("@amiga-fwk-web/components-microfrontends/remote")).default;
      return {
        default: () => (
          <Remote
            id="<service>-<purpose>"
            name="<REMOTE_NAME>"
            microfrontend="<expose-name>"
            initialProps={{ routerBasename: `${contextPath()}<service>/<purpose>` }}
          />
        ),
      };
    })
  : // Direct mode: mount the MFE's inner components directly (no shadow DOM, faster HMR)
    React.lazy(async () => {
      // Import the components that mfe-provider.tsx wraps, bypassing microfrontend() HOC
      const { MyMfeContent } = await import("@/microfrontends/mfe-provider/mfe-content");
      return { default: () => <MyMfeContent routerBasename={routerBasename} /> };
    });
```

Wrap in `<React.Suspense fallback={null}>` in the route definition.

#### Step B — Ensure direct-mode providers in `main.tsx`

In direct mode, the `microfrontend()` HOC is bypassed — its providers (notifications, auth bridges, etc.) don't wrap the components. If MFE code uses `useNotifications()` or similar hooks, ensure the corresponding providers exist in `main.tsx`'s provider tree. For example, `NotificationsProvider` must wrap `AuthSwitch` + `AppRoutes`.

#### Step C — Add `vite/client` to `tsconfig.json` types

For `import.meta.env.VITE_MFE_MODE` to be recognized by TypeScript, add `"vite/client"` to the `types` array:

```json
{
  "compilerOptions": {
    "types": ["vite/client", ...]
  }
}
```

#### Step D — Create `resources/configmap_local_mfe.yml`

This configmap is used ONLY by `start:mfe`. It adds the `remotes` section pointing to the preview server:

```yaml
amiga:
  commons:
    web:
      # ... same as configmap_local.yml ...
      remotes:
        <REMOTE_NAME>:
          bundler: "vite/originjs"
          baseUrl: http://localhost:<PREVIEW_PORT>/<BASE_PATH>
      # ... endpoints, etc. ...
```

The normal `resources/configmap_local.yml` should NOT have a `remotes` section — it's not needed for direct mode.

#### Step E — Verify Vite config requirements

Ensure `vite.config.ts` has:

1. `addModuleFederation` with **explicit file path** in exposes (e.g. `"./src/microfrontends/mfe-provider/index.ts"`, NOT `"./src/microfrontends/mfe-provider"`).
2. `amigaConfigPlugin` with `configFile: process.env.CONFIGMAP_LOCAL_PATH ?? "./resources/configmap_local.yml"` to support the env var override.

#### Step F — Clean the Vite dependency cache after changes

After modifying `node_modules` or switching between modes, always delete `.vite/` cache:

```bash
rm -rf node_modules/.vite
```

Vite pre-bundles dependencies into `.vite/deps/`. If you've made changes to `node_modules` (e.g. reverted a patch), stale cached code will cause runtime errors like `capturedDependencyLinks is not defined`.

### Phase 5 — Update Jest Config for ESM Compatibility

19. **Rename all CJS config files in `config/` to `.cjs`**:
    - Adding `"type": "module"` to `package.json` means Node treats `.js` as ESM. All CJS files using `require()` / `module.exports` MUST be renamed to `.cjs`.
    - Rename: `jest.config.js` → `.cjs`, `jest.env.js` → `.cjs`, `jest.esm.js` → `.cjs`, `jest.reacttesting.js` → `.cjs`, `jest.transformer.js` → `.cjs`, `jest.nullmapper.js` → `.cjs`, `jest.svgiconmapper.js` → `.cjs`, `babel.config.js` → `.cjs`.
    - **Special case**: `jest.polyfills.js` may use ESM `import` syntax. Convert it to CJS (`require()`) and rename to `.cjs`.

20. **Remove `@amiga-fwk-web/webpack` references from Jest configs**:
    - `jest.config.cjs` uses `require("@amiga-fwk-web/webpack")` for `inProject()`, `findFile()`, `requireFile()`. Replace these with direct `path.resolve(__dirname, ...)` calls:
      ```js
      // BEFORE:
      const { inProject } = require("@amiga-fwk-web/webpack");
      const { findFile, requireFile } = inProject();
      const esmDeps = requireFile("<root>/config/jest.esm.js", "<framework>/jest.esm.js");
      // transform: { "\\.(js)x?$": findFile("<root>/config/jest.transformer.js", "<framework>/jest.transformer.js") }

      // AFTER:
      const path = require("path");
      const configPath = (...parts) => path.resolve(__dirname, ...parts);
      const esmDeps = require("./jest.esm.cjs");
      // transform: { "\\.(js)x?$": configPath("jest.transformer.cjs") }
      ```
    - `jest.transformer.cjs` also uses `@amiga-fwk-web/webpack`. Replace `findFile` with direct requires:
      ```js
      // BEFORE: const babelConfig = require(findFile("<root>/config/babel.config.js", ...));
      // AFTER:  const babelConfig = require("./babel.config.cjs");
      ```

21. **Update all internal cross-references** between jest config files to use `.cjs` extensions (setupFiles, setupFilesAfterEnv, moduleNameMapper, etc.).

### Phase 6 — Cleanup Webpack-only Files (MANDATORY)

22. **Remove old Webpack configuration files** (after successful validation):
    - `config/webpack.config.js`
    - `config/webpack.context.js`
    - `config/webpack.microfrontends.js`
    - `config/webpack.babel-loader-exclude.js`
    - `config/index.html.ejs`
    - `config/postcss.config.js` (replaced by root-level one)
    - `config/browserslist.js` (replaced by root-level one, if it exists)
    - `config/application-configmap.yml` (Webpack dev-server loaded it by convention; Vite uses `resources/configmap_local.yml` via `amigaConfigPlugin`)
    - Do NOT remove Jest config files (`config/jest.*`) or `config/babel.config.cjs`.

23. **If MSW migration was applied, remove legacy json-server mock server**:
    - Remove `config/server/`.
    - Ensure there are no references to `json-server`, `body-parser`, `cors` in scripts/dependencies.

  24. **Update `sonar-project.properties`** — add new infrastructure files to coverage exclusions:
    - If `sonar-project.properties` has a `sonar.coverage.exclusions` line, append: `src/mocks/**,src/main.tsx,src/polyfills.ts`
    - These are runtime/mock files that cannot be unit tested and will otherwise cause Sonar to report 0% coverage on new code.

  25. **Verify no active Webpack references remain**:
    - Search for `webpack.config`, `webpack.microfrontends`, `@amiga-fwk-web/webpack`, and `webpack-dev-server` across source/config files.
    - Remove or update stale comments/docs that still reference deleted Webpack files.
    - Ignore occurrences in lockfiles and generated artifacts (`dist/`) unless cleanup is explicitly requested.

### Phase 7 — Validation

  26. **Install dependencies**: Run `pnpm install`.
  27. **Type check**: Run `pnpm types:check` and fix any TypeScript errors.
  28. **Build**: Run `pnpm build:snapshot` and verify it completes without errors.
  29. **Lint**: Run `pnpm lint` and fix any linting errors.
  30. **Tests**: Run `pnpm test` and fix any test failures (Jest must still work).
  31. **Dev server**: Run `pnpm start` and verify the app loads correctly in the browser.

## Common Issues and Fixes

### PostCSS "Invalid PostCSS Plugin" error
Vite's PostCSS loader requires plugin **instances** (functions called with options), NOT string names. Use:
```js
import postcssImport from "postcss-import";
export default { plugins: [postcssImport()] }; // NOT: { plugins: ["postcss-import"] }
```

### Missing package `exports` specifier (e.g. `@amiga-fwk-web/sewing/sizing.css`)
Webpack ignores package `exports` maps, but Vite strictly enforces them. If a CSS `@import` references a path not in the package's `exports`, add an explicit `resolve.alias` in `vite.config.ts`:
```ts
resolve: {
  alias: {
    "@amiga-fwk-web/sewing/sizing.css": path.resolve(__dirname, "node_modules/@amiga-fwk-web/sewing/sizing.css"),
  },
},
```

### Favicon "ENOENT" during build
`amigaAssetsPlugin` expects favicon files to exist in `src/assets/favicon/`. Copy them from the **official snippet**: `doc-amigawebsnippets/snippets/examples/vite-hello-world/code/src/assets/favicon/`.

### "global is not defined"
Add to `src/polyfills.ts`:
```ts
if (typeof (window as any).global === 'undefined') {
  (window as any).global = window;
}
```

### node-fetch errors
Add `isomorphic-fetch` and alias in vite config:
```ts
resolve: { alias: { "node-fetch": "isomorphic-fetch" } }
```

### "Cannot set properties of undefined (setting 'arraySize')"
Ensure Validatorjs is configured in `polyfills.ts` before any framework import.

### `export * as` module compatibility
Vite represents `export * as` modules using a special Module class. Update type checks if needed.

### Jest breaks after adding `"type": "module"` to package.json
This is EXPECTED. All CJS config files (`.js` with `require()`/`module.exports`) MUST be renamed to `.cjs`. Also remove `@amiga-fwk-web/webpack` imports from Jest configs and replace `findFile`/`requireFile` with direct `path.resolve` / `require` calls. See Phase 5 for details.

### PostCSS config with `require()` calls
The root `postcss.config.js` must use ESM (`import`) since `"type": "module"`. If a plugin needs `require()`, rename to `.cjs` or use `createRequire`.

### MSW installation fails in corporate registry (401/404)
If `pnpm install` cannot fetch `msw` from the configured registry, stop the MSW migration and keep the current development mock mechanism temporarily. Do not leave the project in a broken state.
Once registry access is fixed, re-apply the MSW steps and validate `types:check`, `build`, and `test` again.

### MFE CSS missing in shadow DOM (styles not rendering inside `<Remote>`)
The originjs federation plugin's `dynamicLoadingCss()` mechanism registers CSS files in `window["css__<name>__<expose>"]`, which `load-remote.js` reads to inject `<link>` tags into the shadow root. If CSS is missing:

1. **Check the expose path in `addModuleFederation`**: It MUST be the explicit file path with extension (e.g. `"./src/microfrontends/mfe-provider/index.ts"`). If it points to a directory, the plugin's `resolve()` produces a path WITHOUT the extension, which doesn't match Rollup's `facadeModuleId` (which DOES include it). The mismatch causes the CSS placeholder to remain unresolved, and the AST walker silently removes it.

2. **Verify the remote-entry.js content**: After building, inspect `dist/assets/remote-entry.js`. The moduleMap entry should contain a `b(["file1.css","file2.css"],!0,"expose-name")` call BEFORE the `import()`. If only `O("...js")` appears without the `b(...)` call, the CSS registration was dropped.

3. **Clear Vite dep cache**: Run `rm -rf node_modules/.vite` after any `node_modules` changes.

### MFE `capturedDependencyLinks is not defined`
Stale code in Vite's dependency pre-bundle cache (`.vite/deps/`). Fix: `rm -rf node_modules/.vite` and restart.

### MFE `scope "<name>" is not registered`
The configmap entry for this remote is missing `bundler: "vite/originjs"`. Without it, `load-remote.js` uses the Webpack loader (classic `<script>` tag) instead of ESM module import, and the remote scope is never registered.

### Consuming external webpack MFEs: `__webpack_init_sharing__ is not defined`
When a Vite host app consumes a webpack-based external MFE, `load-remote.js` calls webpack globals that don't exist in a Vite app. Add these polyfills in `index.html` `<head>`:
```html
<script>
  if (typeof __webpack_init_sharing__ === "undefined") {
    window.__webpack_init_sharing__ = function() { return Promise.resolve(); };
  }
  if (typeof __webpack_share_scopes__ === "undefined") {
    window.__webpack_share_scopes__ = { default: {} };
  }
  if (!window.linkTagInjectors) {
    window.linkTagInjectors = {};
  }
</script>
```

### Consuming external webpack MFEs: `Cannot set properties of undefined (setting '<name>')`
This error at `setup-link-tag-injector.js` means `window.linkTagInjectors` is not initialized. Add `window.linkTagInjectors = {}` to the polyfill script block in `index.html` (see above).

## Reference Projects

- **Official migration guide**: `fwk-amigaweb/docs/src/modules/ROOT/pages/general-info/migration-guides/switching-to-vite-vitest.adoc`
- **Vite snippet (canonical)**: `doc-amigawebsnippets/snippets/examples/vite-hello-world/code/`
- **Advanced SPA with svgr + Monaco**: `spa-sewingai/code/`
- **SPA with MF + Vite**: `cac-amigawebtemplates/templates/mfe-remote-vite/files/code/`
- **SPA with MF + Vite + external webpack MFE consumption**: `spa-intelligentimagesearch/code/`
- **SPA with MF + Vite + dual-mode dev (start / start:mfe)**: `spa-icmfrmppurchaseprograms/code/`
- **SPA playground**: `spa-dsplayground/code/`
