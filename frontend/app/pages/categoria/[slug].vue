<script setup lang="ts">
import type { CategoryProductsResponse } from '~/types/catalog'

const route = useRoute()
const slug = computed(() => String(route.params.slug))

const { data, error } = await useFetch<CategoryProductsResponse>(
  () => `/api/categories/${slug.value}/products`
)

if (error.value?.statusCode === 404) {
  throw createError({ statusCode: 404, statusMessage: 'Categoría no encontrada', fatal: true })
}

useSeoMeta({
  title: () => (data.value ? `${data.value.category.name} recomendados` : 'Categoría'),
})
</script>

<template>
  <div v-if="data" class="space-y-8 pb-20">
    <nav class="text-sm text-muted-foreground" aria-label="Ruta de navegación">
      <NuxtLink to="/" class="hover:text-foreground">Inicio</NuxtLink>
      <span class="mx-1.5" aria-hidden="true">/</span>
      <span class="text-foreground">{{ data.category.name }}</span>
    </nav>
    <header class="space-y-2">
      <h1 class="text-4xl font-semibold tracking-tight">{{ data.category.name }}</h1>
      <p class="text-muted-foreground">
        {{ data.products.length }} productos recomendados, ordenados por la nota del asesor.
      </p>
    </header>

    <p v-if="!data.products.length" class="rounded-xl border border-dashed border-border p-6 text-muted-foreground">
      Todavía no hay productos recomendados en esta categoría.
    </p>

    <div class="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      <ProductCard
        v-for="product in data.products"
        :key="product.id"
        :product="product"
        :criteria="data.criteria"
      >
        <template #actions>
          <ClientOnly>
            <CompareToggle :product-id="product.id" :category-slug="data.category.slug" />
          </ClientOnly>
        </template>
      </ProductCard>
    </div>
    <ClientOnly>
      <CompareBar />
    </ClientOnly>
  </div>
  <Alert v-else-if="error" variant="destructive">
    <AlertDescription>No pudimos cargar la categoría. Inténtalo de nuevo en unos minutos.</AlertDescription>
  </Alert>
</template>
