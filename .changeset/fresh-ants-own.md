---
'react-router-hono': minor
---

Support React Router v8

React Router v8 removes `AppLoadContext` and enables middleware by default, so the request handler now receives a `RouterContextProvider` as its load context. Update `GetLoadContextFunction` to match.

BREAKING CHANGE: Requires react-router 8 or later and Node.js 22.22.0 or later. `getLoadContext` must now return a `RouterContextProvider` instance instead of a plain object.
