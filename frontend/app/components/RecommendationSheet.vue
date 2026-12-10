<script setup lang="ts">
import { Check, X } from '@lucide/vue'
import type { ProductSheet } from '~/types/catalog'

const props = defineProps<{ product: ProductSheet }>()

const reviewedOn = computed(() =>
  props.product.reviewedAt
    ? new Date(props.product.reviewedAt).toLocaleDateString('es-PE', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      })
    : null
)
</script>

<template>
  <article class="grid gap-10 md:grid-cols-[2fr_3fr]">
    <div class="md:sticky md:top-24 md:self-start">
      <div class="rounded-2xl border border-border bg-photo p-8">
        <img
          v-if="product.imageUrl"
          :src="product.imageUrl"
          :alt="product.title"
          class="mx-auto max-h-80 w-full object-contain"
        />
      </div>
    </div>

    <div class="space-y-8">
      <header class="space-y-4">
        <p class="text-sm text-muted-foreground">
          <NuxtLink :to="`/categoria/${product.category.slug}`" class="hover:text-foreground">{{
            product.category.name
          }}</NuxtLink>
          <span v-if="product.brand"> · {{ product.brand }}</span>
        </p>
        <h1 class="text-3xl leading-tight font-semibold tracking-tight sm:text-4xl">{{ product.title }}</h1>
        <div class="flex flex-wrap items-center gap-1.5">
          <PriceTierTag :tier="product.priceTier" />
          <BadgeList :badges="product.badges" />
        </div>
        <Button as-child size="lg" class="h-11 px-6 text-base">
          <a :href="product.goUrl" data-testid="buy-button" rel="sponsored nofollow noopener" target="_blank"
            >Ver en Amazon</a
          >
        </Button>
      </header>

      <section>
        <h2 class="mb-2 text-xl font-semibold">Por qué lo recomendamos</h2>
        <p class="text-lg leading-relaxed">{{ product.summary }}</p>
      </section>

      <section class="grid gap-4 sm:grid-cols-2">
        <div class="rounded-xl border border-success/30 bg-success/10 p-4">
          <h2 class="mb-1 font-sans text-sm font-semibold text-success">Ideal para</h2>
          <p class="text-sm">{{ product.idealFor }}</p>
        </div>
        <div class="rounded-xl border border-destructive/30 bg-destructive/10 p-4">
          <h2 class="mb-1 font-sans text-sm font-semibold text-destructive">No es para ti si</h2>
          <p class="text-sm">{{ product.notFor }}</p>
        </div>
      </section>

      <Separator />

      <section class="grid gap-6 sm:grid-cols-2">
        <div>
          <h2 class="mb-3 text-xl font-semibold">Pros</h2>
          <ul class="space-y-2 text-sm">
            <li v-for="pro in product.pros" :key="pro" class="flex gap-2">
              <Check class="mt-0.5 size-4 shrink-0 text-success" aria-label="Pro" />{{ pro }}
            </li>
          </ul>
        </div>
        <div>
          <h2 class="mb-3 text-xl font-semibold">Contras</h2>
          <ul class="space-y-2 text-sm">
            <li v-for="con in product.cons" :key="con" class="flex gap-2">
              <X class="mt-0.5 size-4 shrink-0 text-destructive" aria-label="Contra" />{{ con }}
            </li>
          </ul>
        </div>
      </section>

      <Separator />

      <section>
        <h2 class="mb-3 text-xl font-semibold">Nota del asesor</h2>
        <ScoreList :criteria="product.criteria" :scores="product.scores" />
      </section>

      <section>
        <h2 class="mb-3 text-xl font-semibold">Especificaciones clave</h2>
        <dl class="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 rounded-xl border border-border bg-card p-4 text-sm">
          <template v-for="(value, name) in product.keySpecs" :key="name">
            <dt class="text-muted-foreground">{{ name }}</dt>
            <dd>{{ value }}</dd>
          </template>
        </dl>
      </section>

      <p v-if="reviewedOn" class="text-xs text-muted-foreground">Revisado por el equipo el {{ reviewedOn }}</p>
    </div>
  </article>
</template>
