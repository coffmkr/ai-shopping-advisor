import { readFile } from 'node:fs/promises'
import {
  CatalogProvider,
  CatalogProviderError,
  type ProviderProductDetail,
  type ProviderSearchResult,
  type SearchOptions,
} from '#ports/catalog_provider'
import { mapProductDetail, mapSearchResults } from '#adapters/canopy/canopy_mapper'
import { CATEGORY_FIXTURES } from '#database/fixtures/categories'

/**
 * Adaptador del puerto CatalogProvider con respuestas grabadas de Canopy (database/fixtures/canopy/).
 * Se usa con AGENT_ADAPTERS=fixtures, el modo de las pruebas E2E: no hace ninguna llamada de red.
 * El término de búsqueda se resuelve a la grabación de la categoría que lo usa.
 */
export default class FixtureCatalogProvider extends CatalogProvider {
  async searchProducts(term: string, options: SearchOptions = {}): Promise<ProviderSearchResult[]> {
    let results = mapSearchResults(await this.#searchFixture(term))
    if (options.maxPriceUsd) {
      const max = options.maxPriceUsd
      results = results.filter((r) => r.priceUsd === null || r.priceUsd <= max)
    }
    return options.limit ? results.slice(0, options.limit) : results
  }

  async getProduct(asin: string): Promise<ProviderProductDetail | null> {
    const detail = await fixture(`product-${asin}.json`).catch(() => null)
    if (detail) return mapProductDetail(detail)

    // Sin grabación del detalle: se construye desde el resultado de alguna búsqueda grabada
    for (const category of CATEGORY_FIXTURES) {
      const result = mapSearchResults(await fixture(`search-${category.slug}.json`)).find(
        (r) => r.asin === asin
      )
      if (result) return { ...result, featureBullets: [], specs: {} }
    }
    return null
  }

  async #searchFixture(term: string) {
    const category = CATEGORY_FIXTURES.find((c) => c.searchTerm === term)
    if (!category) {
      throw new CatalogProviderError(`No hay búsqueda grabada para "${term}"`, false)
    }
    return fixture(`search-${category.slug}.json`)
  }
}

async function fixture(name: string): Promise<unknown> {
  const url = new URL(`../../../database/fixtures/canopy/${name}`, import.meta.url)
  return JSON.parse(await readFile(url, 'utf8'))
}
