/**
 * Deja la base del E2E como recién sembrada antes de arrancar la API y el worker:
 * la crea si no existe y borra el esquema de pg-boss (migration:fresh no sabe borrar sus tipos).
 * Las migraciones y la semilla las corre después `node ace migration:fresh --seed`.
 */
import pg from 'pg'
import { db, E2E_DATABASE } from '../env.ts'

const admin = new pg.Client({ ...db, database: 'postgres' })
await admin.connect()
const exists = await admin.query('SELECT 1 FROM pg_database WHERE datname = $1', [E2E_DATABASE])
if (exists.rowCount === 0) {
  await admin.query(`CREATE DATABASE ${E2E_DATABASE} OWNER ${db.user}`)
}
await admin.end()

const e2e = new pg.Client(db)
await e2e.connect()
await e2e.query('DROP SCHEMA IF EXISTS pgboss CASCADE')
await e2e.end()
