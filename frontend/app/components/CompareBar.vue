<script setup lang="ts">
import { MAX_COMPARE } from '~/composables/useCompareSelection'

const selection = useCompareSelection()
const count = computed(() => selection.ids.value.length)

// Mientras la barra flota abajo, el documento deja espacio al final para que no tape el aviso de afiliado.
useHead({ bodyAttrs: { class: computed(() => (count.value > 0 ? 'pb-24' : '')) } })
</script>

<template>
  <div v-if="count > 0" class="fixed inset-x-0 bottom-4 z-10 px-4" data-testid="compare-bar">
    <div
      class="mx-auto flex max-w-2xl items-center gap-3 rounded-full border border-border bg-card/95 py-2 pr-2 pl-5 shadow-xl shadow-foreground/10 backdrop-blur"
    >
      <p class="text-sm">
        <strong class="tabular-nums">{{ count }}</strong> de {{ MAX_COMPARE }}
        <span class="hidden sm:inline">productos para comparar</span>
      </p>
      <Button type="button" variant="link" size="sm" class="text-muted-foreground" @click="selection.clear()">
        Quitar todos
      </Button>
      <Button v-if="count >= 2" as-child class="ml-auto rounded-full px-4">
        <NuxtLink :to="selection.compareUrl.value">Comparar ahora</NuxtLink>
      </Button>
      <span v-else class="ml-auto pr-3 text-sm text-muted-foreground">Elige al menos 2</span>
    </div>
  </div>
</template>
