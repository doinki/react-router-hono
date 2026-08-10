# react-router-hono

Requires `react-router@8`, `hono@4`, and Node.js `>=22.22.0`.

```js
import { Hono } from 'hono';
import { createRequestHandler } from 'react-router-hono';

const app = new Hono();

app.use(
  createRequestHandler({
    build: () => import('./build/server/index.js'),
  }),
);
```
