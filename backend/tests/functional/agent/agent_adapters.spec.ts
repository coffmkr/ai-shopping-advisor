import { test } from '@japa/runner'
import app from '@adonisjs/core/services/app'
import { Secret } from '@adonisjs/core/helpers'
import env from '#start/env'
import { CatalogProvider } from '#ports/catalog_provider'
import { LlmClient } from '#ports/llm_client'
import CanopyCatalogProvider from '#adapters/canopy/canopy_catalog_provider'
import BasicDraftLlmClient from '#adapters/llm/basic_draft_llm_client'
import FixtureCatalogProvider from '#adapters/fixtures/fixture_catalog_provider'

/**
 * AGENT_ADAPTERS elige qué adaptadores se conectan a los puertos del agente cuando la aplicación arranca
 * como proceso (servidor y worker). "fixtures" es el modo de las pruebas E2E: respuestas grabadas de Canopy
 * y borrador determinista, sin red.
 */
test.group('Adaptadores del agente', (group) => {
  let original: string | undefined
  group.each.setup(() => {
    original = process.env.AGENT_ADAPTERS
    return () => {
      env.set('AGENT_ADAPTERS', (original ?? 'live') as 'live' | 'fixtures')
    }
  })

  test('por defecto usa Canopy real', async ({ assert, cleanup }) => {
    // Crear el adaptador real exige una clave; el CI no tiene ninguna. Este test solo comprueba qué
    // adaptador se elige, no llama a Canopy, así que basta con una clave ficticia mientras dura.
    const originalKey = env.get('CANOPY_API_KEY')
    env.set('CANOPY_API_KEY', new Secret('clave-ficticia-de-test'))
    cleanup(() => env.set('CANOPY_API_KEY', originalKey as Secret<string>))

    env.set('AGENT_ADAPTERS', 'live')
    assert.instanceOf(await app.container.make(CatalogProvider), CanopyCatalogProvider)
  })

  test('en modo fixtures usa respuestas grabadas y el borrador determinista', async ({
    assert,
  }) => {
    env.set('AGENT_ADAPTERS', 'fixtures')
    const provider = await app.container.make(CatalogProvider)
    const llm = await app.container.make(LlmClient)

    assert.instanceOf(provider, FixtureCatalogProvider)
    assert.instanceOf(llm, BasicDraftLlmClient)

    const results = await provider.searchProducts('mechanical keyboard')
    assert.isAbove(results.length, 0)
    const detail = await provider.getProduct(results[0].asin)
    assert.equal(detail?.asin, results[0].asin)
  })

  test('en modo fixtures respeta el precio máximo y rechaza términos sin grabación', async ({
    assert,
  }) => {
    env.set('AGENT_ADAPTERS', 'fixtures')
    const provider = await app.container.make(CatalogProvider)

    const cheap = await provider.searchProducts('mechanical keyboard', { maxPriceUsd: 30 })
    assert.isTrue(cheap.every((r) => r.priceUsd === null || r.priceUsd <= 30))
    await assert.rejects(() => provider.searchProducts('término sin grabación'))
  })
})
