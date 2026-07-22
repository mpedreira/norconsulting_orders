---
name: amiga-web-add-msw
description: "Add MSW (Mock Service Worker) support to an existing React SPA"
argument-hint: "Path to the SPA's src/ folder (defaults to code/src/)"
agent: agent
---

Add full MSW support to the existing SPA following a standard pattern. The target SPA root is: **$ARGUMENTS** (default: `code/src/`).

## What to implement

### 1. Mock files

Create the following files if they do not already exist. Never overwrite existing files.

NOTE: for `src/components/msw-provider/msw-provider.tsx` there are two possible implementations,
depending on whether `@inditex/sewingiopdsweb-react-components` is already listed as a dependency
of the project in `package.json`.

Use the canonical template implementation from:

- Repository root: `https://github.com/inditex/cac-amigawebtemplates/tree/main/templates/simple-spa/files/code`

Before copying any template file, verify that GitHub MCP is available and can read file contents from `inditex/cac-amigawebtemplates`:

- Perform a GitHub MCP read operation against at least one referenced file path and confirm you received the file content (not only metadata or path results).
- If GitHub MCP is unavailable, not configured, lacks permissions, or cannot return file content, stop and ask the user for confirmation before continuing with a fallback approach (for example, using direct GitHub URLs).
- If the user does not confirm fallback, abort the operation.

Copy file contents from these references:

- `src/mocks/handlers/index.ts`: `templates/simple-spa/files/code/src/mocks/handlers/index.ts`
- `src/mocks/handlers/utils.ts`: `templates/simple-spa/files/code/src/mocks/handlers/utils.ts`
- `src/mocks/browser.ts`: `templates/simple-spa/files/code/src/mocks/browser.ts`
- `src/mocks/node.ts`: `templates/simple-spa/files/code/src/mocks/node.ts`
- `src/mocks/init.ts`: `templates/simple-spa/files/code/src/mocks/init.ts`
- `src/components/msw-provider/msw-provider.tsx`: `templates/simple-spa/files/code/src/components/msw-provider/msw-provider.tsx`
- `src/components/msw-provider/msw-provider.css`: `templates/simple-spa/files/code/src/components/msw-provider/msw-provider.css`
- `src/components/msw-provider/msw-provider.test.tsx`: `templates/simple-spa/files/code/src/components/msw-provider/msw-provider.test.tsx`
- `src/utils/test/setup-mock-server.ts`: `templates/simple-spa/files/code/src/utils/test/setup-mock-server.ts`

If the project does not include `@inditex/sewingiopdsweb-react-components` as a dependency, adapt the `msw-provider.tsx` implementation by using instead components from `@amiga-fwk-web/components-feedback`:

```tsx
import FeedbackState from "@amiga-fwk-web/components-feedback/feedback-state-v2";
import Loader from "@amiga-fwk-web/components-feedback/loader";
```

and replacing the use of `<Loader>` from `@inditex/sewingiopdsweb-react-components` with:

```tsx
<FeedbackState className="msw-loader-page" header={<Loader size="large" />} />
```

### 2. Wire up `MSWProvider` in the root application component

Read the root application component (typically `src/app.tsx`). Find the outermost JSX element returned by the root `Application` component. Wrap it with `<MSWProvider>` so it becomes the outermost provider in the tree, **before** any other providers.

Add the import at the top of the file:

```ts
import MSWProvider from "@/components/msw-provider/msw-provider";
```

Example — before:

```tsx
const Application = () => <SomeOuterProvider>...</SomeOuterProvider>;
```

After:

```tsx
const Application = () => (
  <MSWProvider>
    <SomeOuterProvider>...</SomeOuterProvider>
  </MSWProvider>
);
```

In some projects, `src/app.tsx` may not exist, and the root component may be defined in `src/main.tsx` or another file. If the root component cannot be found, ask the user to identify where the root application component is defined and modify that file accordingly.

Do **not** call `initializeMSW()` directly anywhere. Only change what is necessary.

### 3. Wire up the test mock server in `vitest.setup.ts`

Read `vitest.setup.ts`. If the line `import "@/utils/test/setup-mock-server";` is not already present, add it alongside the other setup imports.

### 4. Vite config (`vite.config.ts`)

Read `vite.config.ts`. If `process.env.MSW_ENABLED` is not already defined in the `define` block, add it:

```ts
"process.env.MSW_ENABLED": JSON.stringify(inServeMode || process.env.MSW_ENABLED === "true"),
```

If the variables `inServeMode` and `inBuildMode` are not present, derive them from the config callback parameters:

```ts
const inServeMode = command === "serve";
```

### 5. `package.json` — add `msw` dependency

Add `msw` to `package.json` in `devDependencies`. Use version `"^2.0.0"`. Also ensure `undici` is present (needed by `setup-mock-server.ts`); default version `"^6.0.0"` if absent.

Also ensure the `build:local` script sets `MSW_ENABLED=true`:

```
"build:local": "MSW_ENABLED=true vite build --mode=development ..."
```

Only add the flag if it is missing; do not change anything else in the script.

Finally, run `npm install` to install the dependencies, and then initialise `msw` by running: `npx msw init ./public --save` (the command should run in the same directory where `vite.config.ts` is).

## Validation checklist

After all changes, verify:

- [ ] `src/mocks/` contains `browser.ts`, `node.ts`, `init.ts`, `handlers/index.ts`, `handlers/utils.ts`
- [ ] `src/components/msw-provider/msw-provider.tsx`, `msw-provider.css`, and `msw-provider.test.tsx` exist
- [ ] `src/utils/test/setup-mock-server.ts` exists
- [ ] `public/mockServiceWorker.js` exists
- [ ] `vitest.setup.ts` imports `setup-mock-server`
- [ ] Root application component wraps its tree with `<MSWProvider>` as the outermost provider
- [ ] `main.tsx` is unchanged
- [ ] `vite.config.ts` exposes `process.env.MSW_ENABLED`
- [ ] `package.json` includes `msw` in `devDependencies`
- [ ] `package.json` includes a `msw` section pointing the `workerDirectory` to `public`

## Final report

- Provide a summary of the brand new files added, including their paths and a brief description of their purpose.
- Provide a summary of the modifications made to existing files, including the file paths and a brief description of the changes made. Mark any files which were modified in a potentilly breaking way (e.g. changes to `main.tsx` or `vite.config.ts`) and explain why these changes are necessary for MSW support. If any modification might cause known issues, provide recommendations for how to mitigate these issues (e.g. code review, testing, etc.).
- Provide a separate list of all the steps that deviated from the standard implementation outlined in this prompt, along with justifications for each deviation.
- Provide a "next steps" section with recommendations for adding mock handlers, such as how to structure the `handlers/index.ts` file, best practices for writing handlers, etc.
- Look for a different REST API mocking approach already present in the codebase (e.g. custom mock implementations, other libraries) and explain how to port existing mocks to MSW if applicable.

## Guardrails

- Do not proceed if the project is not a React SPA
- Do not directly proceed with these changes if the target SPA already has MSW support (e.g. `src/mocks/` or `MSWProvider` already exist, or `msw` is listed as a dependency in `package.json`). Aks the user to confirm if they want to proceed and potentially overwrite existing files. If they do not confirm, abort the operation. If they confirm, add the new files but warn that manual merging may be required for any existing files/handlers.
- Do not directly proceed if the project does not use Vite (e.g. if `vite.config.ts` does not exist) and Vitest. If either of these conditions is true, inform the user that this prompt is designed for applications that use Vite + Vitest, and ask for confirmation to go on with the execution. If the user chooses to continue, adapt the Vite/Vitest specific changes to the technology used by the project (most likely Webpack/Jest).
- When modifying files, only add the necessary code for MSW support. Do not make any other changes or improvements to the codebase. The goal is to add MSW support with minimal changes to existing code.
- When adding new files, use the exact file structure and code snippets provided in this prompt. Do not deviate from the specified implementation, as this ensures consistency across projects and simplifies future maintenance.
