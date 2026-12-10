import { test as base, expect } from '@playwright/test'
import pg from 'pg'
import { db } from '../env.ts'

export interface AffiliateRedirect {
  status: number
  location: string | null
}

/**
 * Prueba con la red externa cortada: solo responde localhost.
 * - Las peticiones a /go/{id} llegan de verdad a la API (que registra el clic); la redirección 302 se
 *   captura y, en lugar de seguirla hacia Amazon, se responde con una página falsa.
 * - Cualquier otra petición fuera de localhost (imágenes del CDN de Amazon, etc.) se aborta.
 */
export const test = base.extend<{ affiliateRedirects: AffiliateRedirect[] }>({
  affiliateRedirects: async ({ context }, use) => {
    const redirects: AffiliateRedirect[] = []
    await context.route('**/*', async (route) => {
      const url = new URL(route.request().url())
      if (url.hostname !== 'localhost') return route.abort()
      if (!url.pathname.startsWith('/go/')) return route.continue()

      const response = await route.fetch({ maxRedirects: 0 })
      redirects.push({ status: response.status(), location: response.headers()['location'] ?? null })
      return route.fulfill({ status: 200, contentType: 'text/html', body: '<h1>Amazon (simulado)</h1>' })
    })
    await use(redirects)
  },
})

export { expect }

/** Clics registrados de un producto y origen, leídos directamente de la base del E2E. */
export async function countClicks(productSlug: string, source: string) {
  const client = new pg.Client(db)
  await client.connect()
  try {
    const result = await client.query(
      `SELECT count(*)::int AS n FROM click_events c JOIN products p ON p.id = c.product_id
       WHERE p.slug = $1 AND c.source = $2`,
      [productSlug, source]
    )
    return result.rows[0].n as number
  } finally {
    await client.end()
  }
}
