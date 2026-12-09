<script setup lang="ts">
import { Check, Star, X } from '@lucide/vue'
import type { CompareResponse } from '~/types/catalog'

const props = defineProps<{ comparison: CompareResponse }>()

function isBest(criterion: string, productId: string) {
  return props.comparison.bestByCriterion[criterion] === productId
}

const specNames = computed(() => {
  const names = new Set<string>()
  for (const product of props.comparison.products) {
    for (const name of Object.keys(product.keySpecs)) names.add(name)
  }
  return [...names]
})

// Celdas: texto que puede ocupar varias líneas y separación entre columnas de producto.
const cell = 'border-l border-border p-3 align-top whitespace-normal'
// Primera columna fija al desplazar la tabla en horizontal (móvil).
const rowHead = 'sticky left-0 z-[1] w-40 bg-card p-3 align-top font-medium whitespace-normal text-muted-foreground'
</script>

<template>
  <div class="overflow-hidden rounded-2xl border border-border bg-card">
    <Table class="min-w-[640px] border-collapse">
      <caption class="sr-only">
        Comparación de {{ comparison.products.length }} productos de {{ comparison.category.name }}
      </caption>
      <TableHeader>
        <TableRow class="hover:bg-transparent">
          <TableCell class="sticky left-0 z-[1] w-40 bg-card" />
          <TableHead
            v-for="product in comparison.products"
            :key="product.id"
            scope="col"
            class="h-auto border-l border-border p-4 align-top font-normal whitespace-normal"
          >
            <div class="mb-3 rounded-lg bg-photo p-2">
              <img
                v-if="product.imageUrl"
                :src="product.imageUrl"
                :alt="product.title"
                class="h-28 w-full object-contain"
              />
            </div>
            <NuxtLink
              :to="`/producto/${product.slug}`"
              class="block font-serif text-base leading-snug font-semibold hover:text-primary"
              >{{ product.title }}</NuxtLink
            >
            <div class="mt-2 flex flex-wrap gap-1">
              <PriceTierTag :tier="product.priceTier" />
              <BadgeList :badges="product.badges" />
            </div>
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow v-for="criterion in comparison.criteria" :key="criterion.key" class="hover:bg-transparent">
          <TableHead scope="row" :class="rowHead">{{ criterion.label }}</TableHead>
          <TableCell
            v-for="product in comparison.products"
            :key="product.id"
            :data-criterion="criterion.key"
            :data-product="product.id"
            :data-best="isBest(criterion.key, product.id) ? 'true' : undefined"
            :class="[cell, isBest(criterion.key, product.id) ? 'bg-success/10' : '']"
          >
            <span class="font-semibold tabular-nums">{{ product.scores[criterion.key] ?? '–' }}</span
            ><span class="text-muted-foreground">/10</span>
            <Badge
              v-if="isBest(criterion.key, product.id)"
              class="ml-2 bg-success text-success-foreground"
              ><Star class="fill-current" aria-hidden="true" /> Mejor</Badge
            >
          </TableCell>
        </TableRow>
        <TableRow class="hover:bg-transparent">
          <TableHead scope="row" :class="rowHead">Ideal para</TableHead>
          <TableCell v-for="product in comparison.products" :key="product.id" :class="cell">
            {{ product.idealFor }}
          </TableCell>
        </TableRow>
        <TableRow class="hover:bg-transparent">
          <TableHead scope="row" :class="rowHead">Pros</TableHead>
          <TableCell v-for="product in comparison.products" :key="product.id" :class="cell">
            <ul class="space-y-1.5">
              <li v-for="pro in product.pros" :key="pro" class="flex gap-1.5">
                <Check class="mt-0.5 size-4 shrink-0 text-success" aria-label="Pro" />{{ pro }}
              </li>
            </ul>
          </TableCell>
        </TableRow>
        <TableRow class="hover:bg-transparent">
          <TableHead scope="row" :class="rowHead">Contras</TableHead>
          <TableCell v-for="product in comparison.products" :key="product.id" :class="cell">
            <ul class="space-y-1.5">
              <li v-for="con in product.cons" :key="con" class="flex gap-1.5">
                <X class="mt-0.5 size-4 shrink-0 text-destructive" aria-label="Contra" />{{ con }}
              </li>
            </ul>
          </TableCell>
        </TableRow>
        <TableRow v-for="name in specNames" :key="name" class="hover:bg-transparent">
          <TableHead scope="row" :class="rowHead">{{ name }}</TableHead>
          <TableCell v-for="product in comparison.products" :key="product.id" :class="cell">
            {{ product.keySpecs[name] ?? '–' }}
          </TableCell>
        </TableRow>
        <TableRow class="border-b-0 hover:bg-transparent">
          <TableCell class="sticky left-0 z-[1] bg-card" />
          <TableCell v-for="product in comparison.products" :key="product.id" :class="cell">
            <Button as-child>
              <a :href="product.goUrl" rel="sponsored nofollow noopener" target="_blank">Ver en Amazon</a>
            </Button>
          </TableCell>
        </TableRow>
      </TableBody>
    </Table>
  </div>
</template>
