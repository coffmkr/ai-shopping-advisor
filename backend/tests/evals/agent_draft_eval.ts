import { agentDraftValidator } from '#validators/agent_draft'

/**
 * Eval de los borradores del agente buscador. Puntúa la respuesta CRUDA del modelo (antes del filtro del
 * agente, que descarta lo inválido) con criterios flexibles, nunca comparando texto exacto:
 *
 * - Reglas duras (las mismas que aplica el agente): formato válido, ASIN del producto recibido y notas
 *   exactamente para los criterios de la rúbrica. Si fallan, el agente pierde ese candidato.
 * - Calidad: palabras propias (no copia frases del título ni de las viñetas), español, contras reales y
 *   notas que distinguen entre criterios.
 */
export interface EvalInput {
  asin: string
  title: string
  featureBullets: string[]
  rubricKeys: string[]
}

export interface Check {
  name: string
  ok: boolean
  detail?: string
}

export interface DraftResult {
  asin: string
  hard: Check[]
  quality: Check[]
}

/** Secuencia mínima de palabras seguidas que cuenta como copia literal. */
const COPY_WORDS = 6

const SPANISH = new Set(
  'el la los las de del que y en un una para con por se es al lo su sus muy más sin como pero o'.split(
    ' '
  )
)
const ENGLISH = new Set(
  'the and of to with for is are it its this that your you on in an a be or as at by from'.split(
    ' '
  )
)
const FILLER_CONS = /^(ninguno|ninguna|nada|n\/a|no aplica|sin contras|completar)\b/i

export async function evaluateDraft(raw: unknown, input: EvalInput): Promise<DraftResult> {
  const draft = await agentDraftValidator.validate(raw).catch(() => null)
  const record = (typeof raw === 'object' && raw !== null ? raw : {}) as Record<string, unknown>

  const scoreKeys = Object.keys((record.scores as object | undefined) ?? {}).sort()
  const expected = [...input.rubricKeys].sort()
  const hard: Check[] = [
    { name: 'formato', ok: draft !== null },
    { name: 'asin', ok: record.asin === input.asin, detail: String(record.asin ?? '') },
    {
      name: 'criterios',
      ok: scoreKeys.length === expected.length && scoreKeys.every((key, i) => key === expected[i]),
      detail: scoreKeys.join(','),
    },
  ]

  if (!draft) {
    const quality = ['palabras_propias', 'espanol', 'contras_reales', 'notas_distinguen'].map(
      (name) => ({ name, ok: false, detail: 'sin borrador válido' })
    )
    return { asin: input.asin, hard, quality }
  }

  const written = [draft.summary, draft.idealFor, draft.notFor, ...draft.pros, ...draft.cons]
  const source = [input.title, ...input.featureBullets]
  const copied = written.find((text) => source.some((s) => sharesRun(text, s, COPY_WORDS)))

  const words = tokens(written.join(' '))
  const spanish = words.filter((w) => SPANISH.has(w)).length
  const english = words.filter((w) => ENGLISH.has(w)).length

  const fillerCon = draft.cons.find((con) => FILLER_CONS.test(con.trim()) || tokens(con).length < 2)
  const distinctScores = new Set(Object.values(draft.scores)).size

  const quality: Check[] = [
    { name: 'palabras_propias', ok: !copied, detail: copied },
    { name: 'espanol', ok: spanish > english, detail: `es=${spanish} en=${english}` },
    { name: 'contras_reales', ok: !fillerCon, detail: fillerCon },
    {
      name: 'notas_distinguen',
      ok: input.rubricKeys.length < 2 || distinctScores > 1,
      detail: Object.values(draft.scores).join(','),
    },
  ]
  return { asin: input.asin, hard, quality }
}

export function summarize(results: DraftResult[]) {
  const rate = (pick: (r: DraftResult) => Check[]) =>
    results.length === 0
      ? 0
      : results.filter((r) => pick(r).every((c) => c.ok)).length / results.length

  return {
    cases: results.length,
    /** Proporción de borradores que cumplen todas las reglas duras. */
    hardRate: rate((r) => r.hard),
    /** Proporción de borradores que cumplen todos los criterios de calidad. */
    qualityRate: rate((r) => r.quality),
    /** Borradores con algún criterio fallido, con el detalle de cada uno. */
    failures: results
      .map((r) => ({ asin: r.asin, failed: [...r.hard, ...r.quality].filter((c) => !c.ok) }))
      .filter((r) => r.failed.length > 0),
  }
}

function tokens(text: string) {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .split(/[^a-z0-9ñ]+/)
    .filter(Boolean)
}

/** ¿Comparten `a` y `b` una secuencia de al menos `n` palabras seguidas? */
function sharesRun(a: string, b: string, n: number) {
  const wa = tokens(a)
  const wb = tokens(b).join(' ')
  for (let i = 0; i + n <= wa.length; i++) {
    if (` ${wb} `.includes(` ${wa.slice(i, i + n).join(' ')} `)) return true
  }
  return false
}
