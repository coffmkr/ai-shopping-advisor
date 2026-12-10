import { beforeEach, describe, expect, it } from 'vitest'
import { reactive, nextTick } from 'vue'
import { mockNuxtImport, mountSuspended } from '@nuxt/test-utils/runtime'
import ThemeToggle from '~/components/ThemeToggle.vue'

// Estado del módulo @nuxtjs/color-mode: `value` es el tema resuelto y `preference` la elección guardada.
const colorMode = reactive({ preference: 'system', value: 'light' })

mockNuxtImport('useColorMode', () => () => colorMode)

async function mountToggle() {
  const wrapper = await mountSuspended(ThemeToggle)
  await nextTick()
  return wrapper
}

describe('ThemeToggle', () => {
  beforeEach(() => {
    colorMode.preference = 'system'
    colorMode.value = 'light'
  })

  it('con el tema claro ofrece cambiar a oscuro y al activarlo guarda la preferencia oscura', async () => {
    const wrapper = await mountToggle()
    const button = wrapper.find('button')

    expect(button.attributes('aria-label')).toBe('Cambiar a tema oscuro')
    await button.trigger('click')

    expect(colorMode.preference).toBe('dark')
  })

  it('con el tema oscuro ofrece cambiar a claro y al activarlo guarda la preferencia clara', async () => {
    colorMode.value = 'dark'
    const wrapper = await mountToggle()
    const button = wrapper.find('button')

    expect(button.attributes('aria-label')).toBe('Cambiar a tema claro')
    await button.trigger('click')

    expect(colorMode.preference).toBe('light')
  })

  it('es un botón nativo, operable con teclado', async () => {
    const wrapper = await mountToggle()
    const button = wrapper.find('button')

    expect(button.exists()).toBe(true)
    expect(button.attributes('type')).toBe('button')
    expect(button.attributes('tabindex')).not.toBe('-1')
  })
})
