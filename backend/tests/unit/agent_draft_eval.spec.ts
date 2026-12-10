import { test } from '@japa/runner'
import { evaluateDraft, summarize, type EvalInput } from '#tests/evals/agent_draft_eval'

/**
 * La eval de los borradores del agente puntúa la respuesta cruda del modelo (antes del filtro del agente)
 * con criterios flexibles. Estos casos son respuestas malas a propósito: si la eval las aprobara, la eval
 * estaría mal.
 */
const input: EvalInput = {
  asin: 'B08BRCT4JH',
  title:
    'BESIGN LS03 Aluminum Laptop Stand, Ergonomic Detachable Computer Stand, Riser Holder Notebook Stand',
  featureBullets: [
    'Elevates your laptop 6 inches to eye level to improve posture and reduce neck strain',
    'Made of premium aluminum alloy that is sturdy and durable',
  ],
  rubricKeys: ['ergonomia', 'construccion', 'portabilidad', 'calidad_precio'],
}

function good() {
  return {
    asin: 'B08BRCT4JH',
    summary:
      'Soporte firme de aluminio que sube la pantalla a la altura de los ojos y se desarma para guardarlo.',
    idealFor: 'Quien trabaja a diario con laptop y teclado externo.',
    notFor: 'Quien necesita cambiar la altura con frecuencia.',
    pros: ['Estructura rígida, sin vibraciones', 'Se desmonta en piezas planas'],
    cons: ['La altura es fija'],
    keySpecs: { Material: 'Aluminio' },
    scores: { ergonomia: 9, construccion: 9, portabilidad: 6, calidad_precio: 8 },
  }
}

function failed(result: Awaited<ReturnType<typeof evaluateDraft>>) {
  return [...result.hard, ...result.quality].filter((c) => !c.ok).map((c) => c.name)
}

test.group('Eval de borradores del agente', () => {
  test('aprueba un borrador correcto', async ({ assert }) => {
    assert.deepEqual(failed(await evaluateDraft(good(), input)), [])
  })

  test('rechaza un ASIN que no es el del producto', async ({ assert }) => {
    const result = await evaluateDraft({ ...good(), asin: 'B000000000' }, input)
    assert.include(failed(result), 'asin')
  })

  test('rechaza notas fuera de 0 a 10', async ({ assert }) => {
    const result = await evaluateDraft(
      { ...good(), scores: { ...good().scores, ergonomia: 12 } },
      input
    )
    assert.include(failed(result), 'formato')
  })

  test('rechaza criterios que no están en la rúbrica', async ({ assert }) => {
    const scores: Record<string, number> = { ...good().scores, belleza: 7 }
    delete scores.calidad_precio
    const result = await evaluateDraft({ ...good(), scores }, input)
    assert.include(failed(result), 'criterios')
  })

  test('rechaza una respuesta que no es un borrador', async ({ assert }) => {
    const result = await evaluateDraft('Lo siento, no puedo ayudar con eso.', input)
    assert.includeMembers(failed(result), ['formato', 'asin', 'criterios'])
  })

  test('detecta frases copiadas del título o de las viñetas', async ({ assert }) => {
    const copied = { ...good(), pros: ['made of premium aluminum alloy that is sturdy'] }
    assert.include(failed(await evaluateDraft(copied, input)), 'palabras_propias')
  })

  test('detecta un borrador escrito en inglés', async ({ assert }) => {
    const english = {
      ...good(),
      summary: 'A sturdy stand that raises the screen to eye level and is easy to take apart.',
      idealFor: 'People who work with a laptop and an external keyboard every day.',
      notFor: 'Anyone who needs to change the height often.',
      pros: ['Rigid frame with no wobble', 'Packs flat for travel'],
      cons: ['The height is fixed'],
    }
    assert.include(failed(await evaluateDraft(english, input)), 'espanol')
  })

  test('no cuenta la preposición "a" como inglés', async ({ assert }) => {
    const spanish = {
      ...good(),
      summary: 'Sube a 15 cm y va a mano a todos lados.',
      idealFor: 'Uso a diario.',
      notFor: 'Quien va a cambiar a menudo.',
      pros: ['Rígido a tope', 'Ligero a mano'],
      cons: ['Altura fija a 15 cm'],
    }
    assert.notInclude(failed(await evaluateDraft(spanish, input)), 'espanol')
  })

  test('detecta contras de relleno', async ({ assert }) => {
    const filler = { ...good(), cons: ['Ninguno'] }
    assert.include(failed(await evaluateDraft(filler, input)), 'contras_reales')
  })

  test('detecta notas que no distinguen entre criterios', async ({ assert }) => {
    const flat = {
      ...good(),
      scores: { ergonomia: 7, construccion: 7, portabilidad: 7, calidad_precio: 7 },
    }
    assert.include(failed(await evaluateDraft(flat, input)), 'notas_distinguen')
  })

  test('resume el porcentaje de cumplimiento de reglas duras y de calidad', async ({ assert }) => {
    const results = [
      await evaluateDraft(good(), input),
      await evaluateDraft({ ...good(), asin: 'B000000000', cons: ['Ninguno'] }, input),
    ]
    const summary = summarize(results)
    assert.equal(summary.cases, 2)
    assert.equal(summary.hardRate, 0.5)
    assert.equal(summary.qualityRate, 0.5)
    assert.lengthOf(summary.failures, 1)
  })
})
