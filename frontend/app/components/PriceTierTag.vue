<script setup lang="ts">
import { PRICE_TIER_LABELS, type PriceTier } from '~/types/catalog'

const props = defineProps<{ tier: PriceTier | null }>()
const info = computed(() => (props.tier ? PRICE_TIER_LABELS[props.tier] : null))
</script>

<template>
  <Badge v-if="info" variant="secondary" :title="info.label">
    <span aria-hidden="true" class="font-semibold tracking-tight">{{ info.symbol }}</span>
    <span>{{ info.label }}</span>
  </Badge>
</template>
