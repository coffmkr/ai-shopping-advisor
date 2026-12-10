<script setup lang="ts">
import type { Criterion, ProductCard } from '~/types/catalog'

defineProps<{ product: ProductCard; criteria?: Criterion[] }>()
</script>

<template>
  <article class="group/product h-full">
    <Card class="h-full gap-0 py-0 transition-shadow duration-200 hover:shadow-lg hover:shadow-foreground/5">
      <NuxtLink :to="`/producto/${product.slug}`" class="relative block bg-photo p-5">
        <img
          v-if="product.imageUrl"
          :src="product.imageUrl"
          :alt="product.title"
          class="mx-auto h-40 w-full object-contain transition-transform duration-300 group-hover/product:scale-[1.03]"
          loading="lazy"
        />
        <span
          class="absolute top-3 right-3 flex size-11 items-center justify-center rounded-full bg-success text-success-foreground shadow-sm"
          title="Nota media del asesor"
        >
          <span class="text-sm leading-none font-bold tabular-nums">{{ product.averageScore.toFixed(1) }}</span>
          <span class="sr-only"> de 10, nota media del asesor</span>
        </span>
      </NuxtLink>

      <div class="flex flex-1 flex-col gap-3 border-t border-border p-5">
        <h3 class="font-serif text-lg leading-snug font-semibold">
          <NuxtLink :to="`/producto/${product.slug}`" class="hover:text-primary">{{ product.title }}</NuxtLink>
        </h3>

        <div class="flex flex-wrap items-center gap-1.5">
          <PriceTierTag :tier="product.priceTier" />
          <BadgeList :badges="product.badges" />
        </div>

        <p class="text-sm text-muted-foreground">{{ product.summary }}</p>

        <ScoreList v-if="criteria?.length" :criteria="criteria" :scores="product.scores" compact />

        <div class="mt-auto flex items-center gap-2 pt-3">
          <slot name="actions" />
          <Button as-child class="ml-auto">
            <a :href="product.goUrl" rel="sponsored nofollow noopener" target="_blank">Ver en Amazon</a>
          </Button>
        </div>
      </div>
    </Card>
  </article>
</template>
