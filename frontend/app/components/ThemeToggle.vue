<script setup lang="ts">
import { Moon, Sun } from '@lucide/vue'

// `value` es el tema que se ve ahora (resuelto desde la preferencia o el sistema); al elegir, la preferencia
// se guarda en el navegador y prevalece sobre la del sistema.
const colorMode = useColorMode()
const isDark = computed(() => colorMode.value === 'dark')
const label = computed(() => (isDark.value ? 'Cambiar a tema claro' : 'Cambiar a tema oscuro'))

function toggle() {
  colorMode.preference = isDark.value ? 'light' : 'dark'
}
</script>

<template>
  <!-- En el servidor no se conoce la preferencia del sistema: se reserva el hueco y se pinta en el cliente. -->
  <ClientOnly>
    <Button type="button" variant="ghost" size="icon" :aria-label="label" :title="label" @click="toggle">
      <Sun v-if="isDark" aria-hidden="true" />
      <Moon v-else aria-hidden="true" />
    </Button>
    <template #fallback>
      <span class="inline-block size-8" aria-hidden="true" />
    </template>
  </ClientOnly>
</template>
