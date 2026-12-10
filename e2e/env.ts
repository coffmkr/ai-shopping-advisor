/**
 * Entorno de las pruebas E2E. Lee las mismas variables que la semilla (archivo de entorno de la raíz o, si no
 * existe, `.env.example`) y fija lo propio del E2E: base de datos aislada, puertos que no chocan con
 * `make start` y adaptadores del agente con respuestas grabadas (ninguna llamada a Canopy, Claude ni Amazon).
 */
import { existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

export const ROOT = fileURLToPath(new URL('..', import.meta.url))

const rootEnv = `${ROOT}.env`
process.loadEnvFile(existsSync(rootEnv) ? rootEnv : `${ROOT}.env.example`)

export const API_PORT = 3334
export const WEB_PORT = 3100
export const E2E_DATABASE = 'advisor_e2e'

export const db = {
  host: process.env.DB_HOST ?? 'localhost',
  port: Number(process.env.DB_PORT ?? 55432),
  user: process.env.DB_USER ?? 'advisor',
  password: process.env.DB_PASSWORD ?? '',
  database: E2E_DATABASE,
}

/** Variables con las que arrancan la API y el worker del E2E. */
export const backendEnv: Record<string, string> = {
  NODE_ENV: 'development',
  PORT: String(API_PORT),
  HOST: 'localhost',
  DB_DATABASE: E2E_DATABASE,
  AGENT_ADAPTERS: 'fixtures',
  // Sin claves: aunque el modo fixtures ya no las usa, así nunca se llama a un servicio real.
  CANOPY_API_KEY: '',
  ANTHROPIC_API_KEY: '',
  LOG_LEVEL: 'warn',
}

export const admin = {
  email: process.env.ADMIN_EMAIL ?? '',
  password: process.env.ADMIN_PASSWORD ?? '',
}
