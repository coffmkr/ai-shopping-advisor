<script setup lang="ts">
import { BADGE_LABELS } from '~/types/catalog'

defineProps<{ badges: string[] }>()
</script>

<template>
  <ul v-if="badges.length" class="flex flex-wrap gap-1">
    <li v-for="badge in badges" :key="badge">
      <Badge class="bg-accent text-accent-foreground">{{ BADGE_LABELS[badge] ?? badge }}</Badge>
    </li>
  </ul>
</template>
