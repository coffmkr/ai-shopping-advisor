<script setup lang="ts">
import { ArrowRight } from '@lucide/vue'
import type { CategoriesResponse } from '~/types/catalog'

const { data, error } = await useFetch<CategoriesResponse>('/api/categories')

useSeoMeta({
  title: 'AI Shopping Advisor — productos recomendados para tu escritorio',
  description: 'Pocos productos, bien elegidos y explicados: soportes, teclados y accesorios para home office.',
})
</script>

<template>
  <div class="space-y-14">
    <section
      class="relative overflow-hidden rounded-3xl border border-border bg-gradient-to-br from-accent via-card to-background px-6 py-12 sm:px-12 sm:py-16"
    >
      <p class="mb-4 text-sm font-medium tracking-wide text-primary uppercase">Guía de compras curada</p>
      <h1 class="max-w-3xl text-4xl leading-[1.1] font-semibold tracking-tight sm:text-5xl">
        Productos recomendados para tu escritorio
      </h1>
      <p class="mt-5 max-w-2xl text-lg text-muted-foreground">
        No te mostramos miles de opciones: elegimos pocas, te explicamos por qué y para quién es cada una, y
        puedes compararlas antes de comprar en Amazon.
      </p>
    </section>

    <Alert v-if="error" variant="destructive">
      <AlertDescription>No pudimos cargar el catálogo. Inténtalo de nuevo en unos minutos.</AlertDescription>
    </Alert>

    <section v-if="data" class="space-y-5">
      <h2 class="text-2xl font-semibold tracking-tight">Categorías</h2>
      <ul class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <li v-for="category in data.categories" :key="category.slug">
          <NuxtLink
            :to="`/categoria/${category.slug}`"
            class="group flex h-full items-center justify-between gap-3 rounded-xl border border-border bg-card p-5 transition hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md hover:shadow-foreground/5"
          >
            <span>
              <span class="block font-serif text-lg font-semibold">{{ category.name }}</span>
              <span class="text-sm text-muted-foreground">{{ category.productCount }} recomendados</span>
            </span>
            <ArrowRight
              class="size-5 text-muted-foreground transition group-hover:translate-x-0.5 group-hover:text-primary"
              aria-hidden="true"
            />
          </NuxtLink>
        </li>
      </ul>
    </section>

    <section v-if="data?.featured.length" class="space-y-5">
      <h2 class="text-2xl font-semibold tracking-tight">Destacados</h2>
      <div class="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <ProductCard v-for="product in data.featured" :key="product.id" :product="product" />
      </div>
    </section>
  </div>
</template>
