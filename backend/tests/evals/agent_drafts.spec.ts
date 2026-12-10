import { test } from '@japa/runner'
import { existsSync, readFileSync } from 'node:fs'
import { CATEGORY_FIXTURES } from '#database/fixtures/categories'
import { evaluateDraft, summarize, type DraftResult } from '#tests/evals/agent_draft_eval'

/**
 * Eval del agente buscador sobre respuestas REALES de Claude, grabadas con `node ace agent:record-drafts`
 * (4 búsquedas grabadas, hasta 10 productos por categoría). Corre sin red en `make test` y en CI.
 *
 * Umbrales: el 100 % de los borradores cumple las reglas duras (si no, el agente pierde candidatos) y al
 * menos el 90 % cumple los criterios de calidad.
 */
const HARD_THRESHOLD = 1
const QUALITY_THRESHOLD = 0.9

interface Recording {
  model: string
  category: string
  rubricKeys: string[]
  cases: Array<{ asin: string; title: string; featureBullets: string[]; raw: unknown }>
}

const files = CATEGORY_FIXTURES.map(
  (c) => new URL(`../../database/fixtures/claude/drafts-${c.slug}.json`, import.meta.url)
)

test.group('Eval del agente: borradores reales de Claude', () => {
  test('cumple los umbrales de reglas duras y de calidad', async ({ assert }) => {
    // Las grabaciones van en el repositorio: si falta una, la eval falla en vez de saltarse en silencio.
    const missing = files.filter((file) => !existsSync(file)).map((file) => file.pathname)
    assert.isEmpty(
      missing,
      `Faltan grabaciones: ejecuta \`node ace agent:record-drafts\` con ANTHROPIC_API_KEY`
    )

    const results: DraftResult[] = []
    const models = new Set<string>()
    for (const file of files) {
      const recording = JSON.parse(readFileSync(file, 'utf8')) as Recording
      models.add(recording.model)
      for (const c of recording.cases) {
        results.push(
          await evaluateDraft(c.raw, {
            asin: c.asin,
            title: c.title,
            featureBullets: c.featureBullets,
            rubricKeys: recording.rubricKeys,
          })
        )
      }
    }

    const summary = summarize(results)
    console.log(
      `\n  Eval del agente (${[...models].join(', ')}): ${summary.cases} borradores · ` +
        `reglas duras ${pct(summary.hardRate)} · calidad ${pct(summary.qualityRate)}`
    )
    for (const failure of summary.failures) {
      const detail = failure.failed.map((c) => (c.detail ? `${c.name} (${c.detail})` : c.name))
      console.log(`    ${failure.asin}: ${detail.join('; ')}`)
    }

    assert.isAbove(summary.cases, 0)
    assert.isAtLeast(summary.hardRate, HARD_THRESHOLD)
    assert.isAtLeast(summary.qualityRate, QUALITY_THRESHOLD)
  }).timeout(10_000)
})

function pct(rate: number) {
  return `${Math.round(rate * 100)} %`
}
