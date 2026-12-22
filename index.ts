import type { Context, Env } from 'hono';
import type { RouterContext, ServerBuild } from 'react-router';
import { createContext, createRequestHandler as _createRequestHandler, RouterContextProvider } from 'react-router';

// Separate server and route bundles need the same key. Request data stays in the provider.
const contextSymbol = Symbol.for('react-router-hono.honoContext');
const registry = globalThis as typeof globalThis & { [contextSymbol]?: RouterContext<Context> };
export const honoContext = (registry[contextSymbol] ??= createContext<Context>());

export interface GetLoadContextFunction<E extends Env = any> {
  (c: Context<E>): Promise<RouterContextProvider> | RouterContextProvider;
}

export interface RequestHandler<E extends Env = any> {
  (c: Context<E>): Promise<Response>;
}

export function createRequestHandler<E extends Env = any>({
  build,
  getLoadContext,
  mode = process.env.NODE_ENV,
}: {
  build: ServerBuild | (() => ServerBuild | Promise<ServerBuild>);
  getLoadContext?: GetLoadContextFunction<E>;
  mode?: string;
}): RequestHandler<E> {
  const handleRequest = _createRequestHandler(build, mode);

  const dispatch = (c: Context<E>, context: RouterContextProvider) => {
    context.set(honoContext, c);
    return handleRequest(c.req.raw, context);
  };

  if (getLoadContext) {
    return async (c) => dispatch(c, await getLoadContext(c));
  }

  return (c) => dispatch(c, new RouterContextProvider());
}
