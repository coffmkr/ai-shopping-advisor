<script setup lang="ts">
import type { Criterion } from '~/types/catalog'

defineProps<{ criteria: Criterion[]; scores: Record<string, number>; compact?: boolean }>()
</script>

<template>
  <dl :class="compact ? 'grid grid-cols-2 gap-x-4 gap-y-1 text-xs' : 'space-y-2.5 text-sm'">
    <div v-for="criterion in criteria" :key="criterion.key" class="flex items-center gap-2">
      <dt class="flex-1 text-muted-foreground">{{ criterion.label }}</dt>
      <dd class="flex items-center gap-2 font-semibold tabular-nums">
        <span v-if="!compact" class="block h-1.5 w-28 overflow-hidden rounded-full bg-muted" aria-hidden="true">
          <span
            class="block h-full rounded-full bg-success"
            :style="{ width: `${(scores[criterion.key] ?? 0) * 10}%` }"
          />
        </span>
        <span>{{ scores[criterion.key] ?? '–' }}<span class="font-normal text-muted-foreground">/10</span></span>
      </dd>
    </div>
  </dl>
</template>
