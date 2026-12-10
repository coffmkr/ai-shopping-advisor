import { defineConfig, devices } from '@playwright/test'
import { API_PORT, WEB_PORT, ROOT, backendEnv } from './env.ts'

/**
 * Los dos flujos del producto en un navegador real contra la aplicación completa (Nuxt compilado, API,
 * worker de pg-boss y PostgreSQL). Solo se simulan los servicios externos: Canopy y Claude con respuestas
 * grabadas (AGENT_ADAPTERS=fixtures) y Amazon con una página falsa (ver tests/fixtures.ts).
 */
export default defineConfig({
  testDir: './tests',
  fullyParallel: false,
  workers: 1,
  // Sin reintentos: la curaduría no se puede repetir sobre la misma base, porque el agente omite los
  // ASIN que ya existen y la segunda búsqueda no traería candidatos nuevos.
  retries: 0,
  timeout: 60_000,
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: `http://localhost:${WEB_PORT}`,
    trace: 'retain-on-failure',
    locale: 'es-PE',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: [
    {
      // Base recién sembrada en cada ejecución; luego el worker del agente y la API.
      command:
        'node ../e2e/scripts/reset-db.ts && node ace migration:fresh --drop-types --seed && ' +
        "sh -c 'node ace agent:work & exec node ace serve'",
      cwd: `${ROOT}backend`,
      env: backendEnv,
      url: `http://localhost:${API_PORT}/api/health`,
      reuseExistingServer: false,
      timeout: 120_000,
      stdout: 'ignore',
      stderr: 'pipe',
    },
    {
      // Nuxt compilado como en producción, reenviando /api y /go a la API del E2E.
      command: 'npm run build && node .output/server/index.mjs',
      cwd: `${ROOT}frontend`,
      env: { API_INTERNAL_URL: `http://localhost:${API_PORT}`, PORT: String(WEB_PORT), HOST: 'localhost' },
      url: `http://localhost:${WEB_PORT}`,
      reuseExistingServer: false,
      timeout: 240_000,
      stdout: 'ignore',
      stderr: 'pipe',
    },
  ],
})
