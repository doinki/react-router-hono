import { defineConfig } from 'rolldown';
import { dts } from 'rolldown-plugin-dts';

const shared = { input: 'index.ts', external: ['hono', 'react-router'] };

export default defineConfig([
  {
    ...shared,
    platform: 'node',
    transform: { target: 'node22.22' },
    output: [
      { dir: 'dist', format: 'esm', sourcemap: true, cleanDir: true },
      { dir: 'dist', format: 'cjs', entryFileNames: '[name].cjs', sourcemap: true },
    ],
  },
  {
    ...shared,
    plugins: [dts({ dtsOnly: true, typecheck: true })],
    output: [
      { dir: 'dist', entryFileNames: '[name].d.ts' },
      { dir: 'dist', entryFileNames: '[name].d.cts' },
    ],
  },
]);
