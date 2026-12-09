<script setup lang="ts">
import type { CompareResponse } from '~/types/catalog'

const route = useRoute()
const ids = computed(() =>
  String(route.query.ids ?? '')
    .split(',')
    .map((id) => id.trim())
    .filter(Boolean)
)
const enough = computed(() => ids.value.length >= 2)

const { data, error } = await useFetch<CompareResponse>('/api/compare', {
  query: computed(() => ({ ids: ids.value.join(',') })),
  immediate: enough.value,
  watch: false,
})

const errorMessage = computed(() => {
  const err = error.value as { statusCode?: number; data?: any } | null
  if (!err) return null
  if (err.statusCode === 404) return 'Algún producto de esta comparación ya no está publicado.'
  return err.data?.errors?.[0]?.message ?? err.data?.message ?? 'No pudimos cargar la comparación.'
})

useSeoMeta({
  title: () => (data.value ? `Comparar ${data.value.category.name}` : 'Comparar productos'),
  robots: 'noindex',
})
</script>

<template>
  <div class="space-y-8">
    <nav class="text-sm text-muted-foreground" aria-label="Ruta de navegación">
      <NuxtLink to="/" class="hover:text-foreground">Inicio</NuxtLink>
      <template v-if="data">
        <span class="mx-1.5" aria-hidden="true">/</span>
        <NuxtLink :to="`/categoria/${data.category.slug}`" class="hover:text-foreground">{{
          data.category.name
        }}</NuxtLink>
      </template>
      <span class="mx-1.5" aria-hidden="true">/</span>
      <span class="text-foreground">Comparar</span>
    </nav>

    <h1 class="text-4xl font-semibold tracking-tight">
      Comparar{{ data ? ` ${data.category.name.toLowerCase()}` : ' productos' }}
    </h1>

    <p
      v-if="!enough"
      class="rounded-xl border border-border bg-accent p-4 text-accent-foreground"
      data-testid="compare-empty"
    >
      Elige al menos 2 productos para comparar. Márcalos con la casilla "Comparar" en el listado de una
      categoría.
    </p>
    <Alert v-else-if="errorMessage" variant="destructive">
      <AlertDescription>{{ errorMessage }}</AlertDescription>
    </Alert>
    <CompareTable v-else-if="data" :comparison="data" />
  </div>
</template>
