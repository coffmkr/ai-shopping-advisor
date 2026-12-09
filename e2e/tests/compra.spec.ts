import { test, expect, countClicks } from './fixtures.ts'

test('compra: categoría → comparador → ficha → clic registrado hacia Amazon', async ({
  page,
  affiliateRedirects,
}) => {
  await page.goto('/')
  await page.getByRole('link', { name: /Soportes para laptop/ }).first().click()
  await expect(page.getByRole('heading', { level: 1, name: 'Soportes para laptop' })).toBeVisible()

  // Elegir dos productos para comparar
  const toggles = page.getByLabel('Comparar')
  await toggles.nth(0).check()
  await toggles.nth(1).check()
  await page.getByTestId('compare-bar').getByRole('link', { name: 'Comparar ahora' }).click()

  await expect(page).toHaveURL(/\/comparar\?ids=/)
  const table = page.getByRole('table')
  await expect(table).toBeVisible()
  // Cada criterio resalta el mejor producto
  await expect(table.locator('[data-best="true"]').first()).toContainText('Mejor')

  // Del comparador a la ficha del primer producto
  await table.locator('thead').getByRole('link').first().click()
  await expect(page).toHaveURL(/\/producto\//)
  const slug = new URL(page.url()).pathname.split('/').pop()!
  const before = await countClicks(slug, 'detail')

  const buy = page.getByTestId('buy-button')
  await expect(buy).toHaveAttribute('rel', 'sponsored nofollow noopener')
  const [amazon] = await Promise.all([page.waitForEvent('popup'), buy.click()])
  await amazon.waitForLoadState()

  // La API redirige con 302 al link de afiliado construido en el servidor, y registra el clic
  expect(affiliateRedirects).toHaveLength(1)
  expect(affiliateRedirects[0].status).toBe(302)
  expect(affiliateRedirects[0].location).toMatch(/^https:\/\/www\.amazon\.com\/dp\/[A-Z0-9]{10}\?tag=[\w-]+$/)
  await expect.poll(() => countClicks(slug, 'detail')).toBe(before + 1)
})
