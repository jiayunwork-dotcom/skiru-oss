/// <reference types="vitest" />
import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { sentryVitePlugin } from '@sentry/vite-plugin'

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    // Source maps are generated below so the Sentry plugin can upload them for
    // release symbolication. Upload rounds are selected with SENTRY_RELEASE and
    // can be pointed at a local Sentry double with SENTRY_URL. The release map
    // guard (last step of `npm run build`) deletes the emitted *.map files and
    // strips every sourceMappingURL link before `dist` is published.
    ...(process.env.SENTRY_AUTH_TOKEN ? [sentryVitePlugin({
      org: process.env.SENTRY_ORG,
      project: process.env.SENTRY_PROJECT,
      authToken: process.env.SENTRY_AUTH_TOKEN,
      url: process.env.SENTRY_URL,
      release: process.env.SENTRY_RELEASE ? { name: process.env.SENTRY_RELEASE } : undefined,
      telemetry: false,
    })] : []),
  ],
  define: {
    __APP_VERSION__: JSON.stringify(process.env.npm_package_version ?? '0.0.0'),
    'import.meta.env.VITE_PREMIUM': JSON.stringify(process.env.VITE_PREMIUM ?? 'false'),
  },
  build: {
    // Maps are required for the Sentry upload round; clean-dist-maps removes the
    // files and their references from the shipped output afterwards.
    sourcemap: true,
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: './src/test/setup.ts',
    exclude: ['node_modules', 'e2e'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'text-summary'],
      exclude: [
        'node_modules/',
        'e2e/',
        'src/test/',
        '**/*.d.ts',
        '**/*.test.{ts,tsx}',
        '**/types.ts',
      ],
    },
  },
})
