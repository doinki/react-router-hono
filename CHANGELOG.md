# react-router-hono

## 0.3.0

### Minor Changes

- [`b0803a7`](https://github.com/doinki/react-router-hono/commit/b0803a729a4fe70c30c12f444d98799b31aaf7c0) Thanks [@doinki](https://github.com/doinki)! - The adapter now supports both Hono v4 and v5.

  React Router v8 server middleware, loaders, and actions can now access the Hono context for the current request. Import `honoContext` from `react-router-hono` and call `context.get(honoContext)`.

  Separate server and route bundles share the same `honoContext` key when they run in the same JavaScript environment.

  In TypeScript, use `createRequestHandler<Env>` to preserve the types of your app's bindings and variables inside `getLoadContext`.

  The build has moved from tsup to Rolldown. The package still includes TypeScript declarations for both ESM and CommonJS.

## 0.2.0

### Minor Changes

- 19783c5: Support React Router v8

  React Router v8 removes `AppLoadContext` and enables middleware by default, so the request handler now receives a `RouterContextProvider` as its load context. Update `GetLoadContextFunction` to match.

  BREAKING CHANGE: Requires react-router 8 or later and Node.js 22.22.0 or later. `getLoadContext` must now return a `RouterContextProvider` instance instead of a plain object.

## 0.1.0

### Minor Changes

- bb3c668: 🎉
