import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['tests/**/*.test.js'],
    environment: 'node',
    reporters: ['verbose'],
    coverage: {
      provider: 'v8',
      include: ['src/**/*.js'],
      reporter: ['text', 'html', 'json-summary', 'lcov'],
      reportsDirectory: 'coverage',
      // Umbral como red de seguridad contra regresiones (no como objetivo):
      // si la cobertura baja de estos valores, `npm run coverage` falla y el CI se pone en rojo.
      thresholds: { statements: 95, branches: 95, functions: 95, lines: 95 },
    },
  },
});
