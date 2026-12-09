import { test, expect } from './fixtures.ts'
import { admin } from '../env.ts'

const CATEGORY = 'Teclados mecánicos'

test('curaduría: login → búsqueda del agente → revisión → publicación', async ({ page }) => {
  // Login del administrador de prueba de la semilla
  await page.goto('/admin/login')
  await page.getByLabel('Email').fill(admin.email)
  await page.getByLabel('Contraseña').fill(admin.password)
  await page.getByRole('button', { name: 'Entrar' }).click()
  await expect(page).toHaveURL(/\/admin$/)

  // Lanzar una búsqueda del agente y esperar a que el worker la termine
  await page.goto('/admin/busquedas')
  await page.getByLabel('Categoría').selectOption({ label: CATEGORY })
  await page.getByRole('button', { name: 'Lanzar búsqueda' }).click()

  const run = page.getByRole('listitem').filter({ hasText: CATEGORY }).filter({ hasNotText: 'semilla' })
  await expect(run.getByText('Completada')).toBeVisible({ timeout: 30_000 })
  const candidates = run.getByRole('link', { name: /candidatos/ })
  await expect(candidates).not.toHaveText(/^0 /)
  await candidates.click()

  // Revisar el primer candidato propuesto por esta búsqueda, corregir la ficha y publicarlo
  await expect(page).toHaveURL(/\/admin\/revision\?/)
  await page.getByRole('link', { name: /Revisar/ }).first().click()
  await expect(page).toHaveURL(/\/admin\/revision\/[0-9a-f-]{36}$/)
  await expect(page.getByRole('heading', { name: 'Ficha de recomendación' })).toBeVisible()
  const title = (await page.getByRole('heading', { level: 1 }).textContent())!.trim()

  await page
    .getByLabel('Por qué lo recomendamos')
    .fill('Teclado compacto con buena valoración, ideal para quien empieza con los mecánicos.')
  await page.getByRole('button', { name: 'Aprobar y publicar' }).click()
  await expect(page.getByText('Candidato aprobado.')).toBeVisible()

  // Publicado: aparece en el catálogo de su categoría
  await page.goto('/categoria/teclados-mecanicos')
  await expect(page.getByRole('link', { name: title }).first()).toBeVisible()
})
