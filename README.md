# react-router-hono

Run a [React Router](https://reactrouter.com/) app on [Hono](https://hono.dev/). Serve static files, handle API requests, and share data from Hono middleware with React Router loaders, actions, and server middleware.

[npm](https://www.npmjs.com/package/react-router-hono) · [Changelog](./CHANGELOG.md) · [Issues](https://github.com/doinki/react-router-hono/issues)

## Quick start

Start with a React Router 8 app in [Framework Mode](https://reactrouter.com/start/framework/installation) with server rendering enabled. You'll need Node.js 22.22.0 or later and Hono 4 or 5.

This example uses Hono 4 for compatibility with `react-router-hono@0.2.0`. That release predates Hono 5 support and the `honoContext` export.

```sh
pnpm add react-router-hono hono@4 @hono/node-server
```

Create `server.mjs` in your app's root directory. Register the React Router handler last so Hono can serve your API routes and static files first.

```js
// server.mjs
import { serve } from '@hono/node-server';
import { serveStatic } from '@hono/node-server/serve-static';
import { Hono } from 'hono';
import { createRequestHandler } from 'react-router-hono';
import * as build from './build/server/index.js';

const app = new Hono();

app.get('/api/health', (c) => c.json({ ok: true }));
app.use(serveStatic({ root: './build/client' }));

app.use(async (c, next) => {
  c.set('requestId', crypto.randomUUID());
  await next();
});

app.use(createRequestHandler({ build }));

serve({ fetch: app.fetch, port: Number(process.env.PORT ?? 3000) });
```

Build the app and start the server from the same directory.

```sh
pnpm exec react-router build
NODE_ENV=production node server.mjs
```

Open [localhost:3000](http://localhost:3000) to see your app. The [health endpoint](http://localhost:3000/api/health) should return `{"ok":true}`.

## Access the Hono context

Import `honoContext` from `react-router-hono` and call `context.get(honoContext)` in a loader, action, or [server middleware](https://reactrouter.com/how-to/middleware). Loaders and actions can read the context even if the route doesn't export `middleware`.

This loader reads the request ID that Hono sets in `server.mjs`. The `Context<Env>` annotation lets TypeScript check your bindings and variables.

```ts
// app/root.tsx
import type { Context } from 'hono';
import { honoContext } from 'react-router-hono';
import type { Route } from './+types/root';

type Env = { Variables: { requestId: string } };

export function loader({ context }: Route.LoaderArgs) {
  const c: Context<Env> = context.get(honoContext);
  return { requestId: c.get('requestId') };
}
```

To send the request ID back in a response header, add this middleware to the same route module.

```ts
export const middleware: Route.MiddlewareFunction[] = [
  async ({ context }, next) => {
    const c: Context<Env> = context.get(honoContext);
    const response = await next();
    response.headers.set('X-Request-Id', c.get('requestId'));
    return response;
  },
];
```

Only requests that pass through the Hono app have a Hono context. Prerendering and the standalone `react-router dev` server bypass the adapter.

## API

### `createRequestHandler({ build, getLoadContext, mode })`

Creates a Hono handler that passes each request to React Router and sends its response back to the client.

| Option           | Description                                                                                                  |
| ---------------- | ------------------------------------------------------------------------------------------------------------ |
| `build`          | **Required.** A React Router `ServerBuild` or a function that returns one, synchronously or asynchronously.  |
| `getLoadContext` | Optional. Receives the Hono context and returns a `RouterContextProvider` or a promise that resolves to one. |
| `mode`           | Optional. The server mode passed to React Router. Defaults to `process.env.NODE_ENV`.                        |

### `honoContext`

The key for retrieving the current Hono context from React Router. Server and route bundles share this key when they run in the same JavaScript environment. Each request gets its own `RouterContextProvider` by default.

## Provide custom context values

Use `getLoadContext` to pass typed values to routes without importing Hono in each one. Return a **new provider for every request** to keep data isolated. The adapter adds `honoContext` to that provider.

To pass the request ID as a string, define a key that the handler and routes can both import.

```ts
// app/context.ts
import { createContext } from 'react-router';

export const requestIdContext = createContext<string>();
```

Create a handler in the app's root directory. Passing `Env` to `createRequestHandler` gives `getLoadContext` a typed Hono context.

```ts
// handler.ts
import { RouterContextProvider } from 'react-router';
import { createRequestHandler } from 'react-router-hono';
import { requestIdContext } from './app/context';

type Env = { Variables: { requestId: string } };

export default createRequestHandler<Env>({
  build: () => import('virtual:react-router/server-build'),
  getLoadContext(c) {
    const context = new RouterContextProvider();
    context.set(requestIdContext, c.get('requestId'));
    return context;
  },
});
```

Custom keys must refer to the same object in the handler and the routes. To build them together, set `handler.ts` as the server entry in your existing Vite configuration.

```ts
// vite.config.ts
import { reactRouter } from '@react-router/dev/vite';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [reactRouter()],
  environments: {
    ssr: {
      build: {
        rolldownOptions: { input: './handler.ts' },
      },
    },
  },
});
```

Use `rolldownOptions` with Vite 8 and `@react-router/dev` 8.2 or later. With Vite 7 or `@react-router/dev` 8.0–8.1, use [`rollupOptions`](https://github.com/remix-run/react-router/pull/15278) instead.

In `server.mjs`, replace the imports of `createRequestHandler` and `build` with `import handler from './build/server/index.js'`. Replace `app.use(createRequestHandler({ build }))` with `app.use(handler)`. Keep the rest of the server unchanged.

Import `requestIdContext` from `./context` in `app/root.tsx` and call `context.get(requestIdContext)` to read the ID as a `string`. Rebuild the app and restart the server.

## Troubleshooting

- **An action can't read the request body.** The adapter forwards `c.req.raw`. If Hono middleware also needs the body, read a clone with `await c.req.raw.clone().text()` or pass the validated data through the context.
- **Headers or cookies are missing.** Set them in Hono middleware after `await next()` so they apply to the response from React Router.
- **React Router rejects a custom provider during development.** Start your custom Vite server with [`node --conditions=development`](https://vite.dev/config/ssr-options#ssr-resolve-externalconditions) so Node and Vite load the same `RouterContextProvider` class.
- **Hono 4 compatibility.** Hono [4.0.1](https://github.com/honojs/hono/releases/tag/v4.0.1) fixes a duplicate `render` type declaration in 4.0.0. If you use `@hono/node-server` 2.1.13, install Hono 4.6.7 or later for [`defineWebSocketHelper`](https://github.com/honojs/node-server/blob/v2.1.13/src/websocket.ts).
