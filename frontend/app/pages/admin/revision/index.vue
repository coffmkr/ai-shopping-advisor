<script setup lang="ts">
import type { CandidateSummary } from '~/types/admin'

definePageMeta({ layout: 'admin', middleware: 'admin' })
useSeoMeta({ title: 'Cola de revisión', robots: 'noindex' })

const route = useRoute()
const requestFetch = useRequestFetch()
const agentRunId = computed(() => (route.query.agentRunId as string | undefined) ?? undefined)

const { data, error, refresh } = await useAsyncData(
  () => `candidates-${agentRunId.value ?? 'all'}`,
  () =>
    requestFetch<{ data: CandidateSummary[] }>('/api/admin/candidates', {
      query: { status: 'pending', agentRunId: agentRunId.value },
    }),
  { watch: [agentRunId] }
)
</script>

<template>
  <section class="space-y-6">
    <header class="flex flex-wrap items-center gap-3">
      <h1 class="text-3xl font-semibold tracking-tight">Cola de revisión</h1>
      <Badge v-if="data" variant="secondary">{{ data.data.length }} pendientes</Badge>
      <NuxtLink v-if="agentRunId" to="/admin/revision" class="text-sm text-primary hover:underline"
        >Ver todas las búsquedas</NuxtLink
      >
      <Button type="button" variant="outline" size="sm" class="ml-auto" @click="refresh()">Actualizar</Button>
    </header>

    <p
      v-if="route.query.hecho"
      role="status"
      class="rounded-lg border border-success/30 bg-success/10 p-3 text-sm text-success"
    >
      Candidato {{ route.query.hecho }}.
    </p>
    <Alert v-if="error" variant="destructive">
      <AlertDescription>No pudimos cargar la cola de revisión.</AlertDescription>
    </Alert>
    <p
      v-else-if="data && !data.data.length"
      class="rounded-xl border border-dashed border-border p-6 text-muted-foreground"
    >
      No hay candidatos pendientes. Lanza una búsqueda del agente para proponer productos nuevos.
    </p>

    <ul v-if="data?.data.length" class="divide-y divide-border overflow-hidden rounded-xl border border-border bg-card">
      <li v-for="candidate in data.data" :key="candidate.id">
        <NuxtLink
          :to="`/admin/revision/${candidate.id}`"
          class="group flex items-center gap-4 p-4 transition-colors hover:bg-muted/60"
        >
          <span class="shrink-0 rounded-lg bg-photo p-1.5">
            <img
              v-if="candidate.imageUrl"
              :src="candidate.imageUrl"
              :alt="candidate.title"
              class="size-14 object-contain"
              loading="lazy"
            />
          </span>
          <div class="min-w-0 flex-1">
            <p class="truncate font-medium">{{ candidate.title }}</p>
            <p class="text-sm text-muted-foreground">
              {{ candidate.category.name }} · {{ candidate.rating.toFixed(1) }}★ ·
              {{ candidate.reviewsCount.toLocaleString('es-PE') }} valoraciones · {{ candidate.asin }}
            </p>
          </div>
          <span class="text-sm text-muted-foreground group-hover:text-primary">Revisar →</span>
        </NuxtLink>
      </li>
    </ul>
  </section>
</template>
