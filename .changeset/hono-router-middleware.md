---
'react-router-hono': minor
---

The adapter now supports both Hono v4 and v5.

React Router v8 server middleware, loaders, and actions can now access the Hono context for the current request. Import `honoContext` from `react-router-hono` and call `context.get(honoContext)`.

Separate server and route bundles share the same `honoContext` key when they run in the same JavaScript environment.

In TypeScript, use `createRequestHandler<Env>` to preserve the types of your app's bindings and variables inside `getLoadContext`.

The build has moved from tsup to Rolldown. The package still includes TypeScript declarations for both ESM and CommonJS.
