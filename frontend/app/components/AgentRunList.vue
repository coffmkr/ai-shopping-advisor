<script setup lang="ts">
import type { AgentRun } from '~/types/admin'

defineProps<{ runs: AgentRun[] }>()

// El estado se indica con texto además del color (spec interfaz: señales accesibles).
const STATUS: Record<AgentRun['status'], { label: string; classes: string }> = {
  queued: { label: 'En cola', classes: 'bg-secondary text-secondary-foreground' },
  running: { label: 'Buscando…', classes: 'bg-accent text-accent-foreground animate-pulse' },
  completed: { label: 'Completada', classes: 'bg-success text-success-foreground' },
  failed: { label: 'Fallida', classes: 'bg-destructive/10 text-destructive dark:bg-destructive/20' },
}

function when(iso: string) {
  return new Date(iso).toLocaleString('es-PE', { dateStyle: 'short', timeStyle: 'short' })
}
</script>

<template>
  <ul class="divide-y divide-border overflow-hidden rounded-xl border border-border bg-card">
    <li v-for="run in runs" :key="run.id" class="flex flex-wrap items-center gap-3 p-4">
      <Badge :class="STATUS[run.status].classes">{{ STATUS[run.status].label }}</Badge>
      <div class="min-w-0 flex-1">
        <p class="font-medium">
          {{ run.category?.name ?? 'Categoría' }}
          <span v-if="run.maxPriceUsd !== null" class="font-normal text-muted-foreground"
            >· hasta US$ {{ run.maxPriceUsd }}</span
          >
          <span v-if="run.isSeed" class="font-normal text-muted-foreground">· semilla</span>
        </p>
        <p class="text-xs text-muted-foreground">{{ when(run.createdAt) }}</p>
        <p v-if="run.status === 'failed' && run.errorMessage" class="mt-1 text-sm text-destructive">
          {{ run.errorMessage }}
        </p>
      </div>
      <NuxtLink
        v-if="run.status === 'completed'"
        :to="`/admin/revision?agentRunId=${run.id}`"
        class="text-sm font-medium text-primary hover:underline"
        >{{ run.candidatesCreated }} candidatos →</NuxtLink
      >
    </li>
  </ul>
</template>
