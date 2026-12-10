import { beforeEach, describe, expect, it } from 'vitest'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import { flushPromises } from '@vue/test-utils'
import CompareBar from '~/components/CompareBar.vue'
import { useCompareSelection } from '~/composables/useCompareSelection'

/**
 * La barra flotante no debe tapar el aviso de afiliado del pie de página: mientras se ve, la página
 * deja espacio al final para que el aviso pueda subir por encima de ella.
 */
describe('CompareBar', () => {
  beforeEach(() => {
    useCompareSelection().clear()
  })

  async function settle() {
    await flushPromises()
    await new Promise((resolve) => setTimeout(resolve, 50))
  }

  it('deja espacio al final de la página mientras hay productos seleccionados', async () => {
    useCompareSelection().toggle('p1', 'soportes-laptop')
    await mountSuspended(CompareBar)
    await settle()

    expect(document.body.classList.contains('pb-24')).toBe(true)

    useCompareSelection().clear()
    await settle()

    expect(document.body.classList.contains('pb-24')).toBe(false)
  })
})
