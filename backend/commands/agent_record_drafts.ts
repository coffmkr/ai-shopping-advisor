import { BaseCommand, flags } from '@adonisjs/core/ace'
import type { CommandOptions } from '@adonisjs/core/types/ace'
import { access, mkdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import env from '#start/env'
import ClaudeLlmClient from '#adapters/llm/claude_llm_client'
import FixtureCatalogProvider from '#adapters/fixtures/fixture_catalog_provider'
import { filterSearchResults } from '#services/scout_filter'
import { CATEGORY_FIXTURES } from '#database/fixtures/categories'

/** Borradores por categoría: los mejores productos de cada búsqueda grabada, con los filtros del agente. */
const DRAFTS_PER_CATEGORY = 10

/**
 * Graba respuestas reales de Claude a los productos de las búsquedas grabadas de Canopy, para la eval de
 * los borradores del agente (tests/evals/). Guarda la respuesta CRUDA del modelo, sin validar, en
 * database/fixtures/claude/drafts-{categoría}.json. Necesita ANTHROPIC_API_KEY y hace una llamada por
 * producto (hasta 40). No vuelve a llamar si la grabación ya existe, salvo con --force: volver a grabar
 * tras cambiar el modelo o el prompt es la forma de evaluar ese cambio.
 *
 *   node ace agent:record-drafts
 */
export default class AgentRecordDrafts extends BaseCommand {
  static commandName = 'agent:record-drafts'
  static description = 'Graba borradores reales de Claude para la eval del agente'
  static options: CommandOptions = { startApp: true }

  @flags.boolean({ description: 'Vuelve a grabar aunque la grabación exista' })
  declare force: boolean

  @flags.string({ description: 'Graba solo esta categoría (slug)' })
  declare category?: string

  async run() {
    const apiKey = env.get('ANTHROPIC_API_KEY')?.release()
    if (!apiKey) {
      this.logger.error('Falta ANTHROPIC_API_KEY en el archivo de entorno de la raíz')
      this.exitCode = 1
      return
    }

    const model = env.get('AGENT_MODEL')
    const llm = new ClaudeLlmClient(apiKey, model)
    const provider = new FixtureCatalogProvider()
    const dir = this.app.makePath('database/fixtures/claude')
    await mkdir(dir, { recursive: true })

    for (const category of CATEGORY_FIXTURES) {
      if (this.category && category.slug !== this.category) continue
      const file = join(dir, `drafts-${category.slug}.json`)
      if (!this.force && (await exists(file))) {
        this.logger.info(`${category.slug}: ya grabado (usa --force para repetir)`)
        continue
      }

      const rubric = category.criteria.map((c) => ({ key: c.key, label: c.label }))
      const shortlist = filterSearchResults(await provider.searchProducts(category.searchTerm), {
        existingAsins: new Set(),
        limit: DRAFTS_PER_CATEGORY,
      })

      const cases = []
      for (const result of shortlist) {
        const product = await provider.getProduct(result.asin)
        if (!product) continue
        let raw: unknown
        try {
          raw = await llm.draftSheet({ product, category: { name: category.name }, rubric })
        } catch (error) {
          raw = { error: error instanceof Error ? error.message : String(error) }
        }
        cases.push({
          asin: product.asin,
          title: product.title,
          featureBullets: product.featureBullets,
          raw,
        })
        this.logger.info(`${category.slug}: ${product.asin} grabado`)
      }

      const recording = {
        model,
        recordedAt: new Date().toISOString().slice(0, 10),
        category: category.slug,
        rubricKeys: rubric.map((c) => c.key),
        cases,
      }
      await writeFile(file, `${JSON.stringify(recording, null, 2)}\n`)
      this.logger.success(`${category.slug}: ${cases.length} borradores en ${file}`)
    }
  }
}

async function exists(file: string) {
  return access(file).then(
    () => true,
    () => false
  )
}
