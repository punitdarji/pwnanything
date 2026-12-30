import { defineConfig } from 'vitest/config';
import { testTimeouts } from './pwnanything-plugin/vitest.shared';
import { IntegrationSequencer } from './tests/integration-sequencer.mjs';

// Single-config aggregation for the whole monorepo. Picks up:
//   - tests/**                                          — relocated skill tests (out-of-plugin so they
//                                                         do not ship via the marketplace bundle)
//   - pwnanything-plugin/src/**                 — skill TS source tests
//   - pwnanything-plugin/packages/dashboard/**  — dashboard utils tests
//
// The `@pwnanything/core` package owns its own vitest.config.ts and is
// invoked separately via `pnpm --filter @pwnanything/core test`; its
// files are excluded here to avoid double-counting.
export default defineConfig({
  test: {
    ...testTimeouts,
    maxWorkers: 4,
    sequence: { sequencer: IntegrationSequencer },
    include: [
      'tests/**/*.test.{js,mjs,ts}',
      'pwnanything-plugin/src/**/*.test.{js,mjs,ts}',
      'pwnanything-plugin/packages/dashboard/**/*.test.{js,mjs,ts,tsx}',
    ],
    exclude: [
      '**/node_modules/**',
      '**/dist/**',
      'pwnanything-plugin/packages/core/**',
    ],
  },
});
