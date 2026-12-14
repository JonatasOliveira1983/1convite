import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    environment: 'node',
    globals: true,
    setupFiles: ['./src/test/setup.ts'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html', 'lcov'],
      exclude: [
        'node_modules/',
        'src/test/',
        '**/*.d.ts',
        '**/*.config.*',
        'src/index.js',
        'src/database/',
        'import-bible.js',
      ],
    },
    include: ['src/**/*.{test,spec}.js'],
    testTimeout: 15000,
    hookTimeout: 15000,
  },
})