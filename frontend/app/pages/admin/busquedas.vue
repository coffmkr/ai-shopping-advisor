<script setup lang="ts">
import type { AgentRun } from '~/types/admin'
import type { CategoriesResponse } from '~/types/catalog'

definePageMeta({ layout: 'admin', middleware: 'admin' })
useSeoMeta({ title: 'Búsquedas del agente', robots: 'noindex' })

const requestFetch = useRequestFetch()
const { data: catalog } = await useFetch<CategoriesResponse>('/api/categories')
const { data: runs, refresh } = await useAsyncData('agent-runs', () =>
  requestFetch<{ data: AgentRun[] }>('/api/admin/agent-runs')
)

const categoryId = ref('')
const maxPriceUsd = ref<number | null>(null)
const submitting = ref(false)
const message = ref<{ kind: 'ok' | 'error'; text: string } | null>(null)

const hasActive = computed(() =>
  (runs.value?.data ?? []).some((run) => run.status === 'queued' || run.status === 'running')
)

// Mientras haya búsquedas en curso, se consulta su estado cada 3 segundos
let timer: ReturnType<typeof setInterval> | undefined
onMounted(() => {
  timer = setInterval(() => {
    if (hasActive.value) refresh()
  }, 3000)
})
onBeforeUnmount(() => clearInterval(timer))

async function launch() {
  message.value = null
  submitting.value = true
  try {
    await $fetch('/api/admin/agent-runs', {
      method: 'POST',
      body: {
        categoryId: categoryId.value,
        ...(maxPriceUsd.value ? { maxPriceUsd: maxPriceUsd.value } : {}),
      },
    })
    message.value = { kind: 'ok', text: 'Búsqueda encolada. El agente la ejecutará en segundo plano.' }
    await refresh()
  } catch (error: any) {
    message.value = {
      kind: 'error',
      text:
        error?.data?.message ??
        error?.data?.errors?.[0]?.message ??
        'No pudimos lanzar la búsqueda. Inténtalo de nuevo.',
    }
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <section class="space-y-6">
    <h1 class="text-3xl font-semibold tracking-tight">Búsquedas del agente</h1>

    <Card class="px-5 py-5">
      <form class="flex flex-wrap items-end gap-4" @submit.prevent="launch">
        <div class="space-y-1.5">
          <Label for="run-category">Categoría</Label>
          <select
            id="run-category"
            v-model="categoryId"
            required
            class="block h-9 w-56 rounded-lg border border-input bg-transparent px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 dark:bg-input/30"
          >
            <option value="" disabled>Elige una categoría</option>
            <option v-for="category in catalog?.categories ?? []" :key="category.id" :value="category.id">
              {{ category.name }}
            </option>
          </select>
        </div>
        <div class="space-y-1.5">
          <Label for="run-max-price">Precio máximo (US$, opcional)</Label>
          <Input
            id="run-max-price"
            v-model.number="maxPriceUsd"
            type="number"
            min="1"
            max="1000"
            step="1"
            class="h-9 w-40"
          />
        </div>
        <Button type="submit" :disabled="submitting || !categoryId" class="h-9 px-5">
          {{ submitting ? 'Lanzando…' : 'Lanzar búsqueda' }}
        </Button>
      </form>
    </Card>

    <p
      v-if="message"
      role="status"
      class="rounded-lg border p-3 text-sm"
      :class="
        message.kind === 'ok'
          ? 'border-success/30 bg-success/10 text-success'
          : 'border-destructive/30 bg-destructive/10 text-destructive'
      "
    >
      {{ message.text }}
    </p>

    <p v-if="hasActive" class="text-sm text-muted-foreground">Actualizando el estado cada 3 segundos…</p>
    <AgentRunList v-if="runs?.data.length" :runs="runs.data" />
    <p v-else class="text-muted-foreground">Todavía no hay búsquedas.</p>
  </section>
</template>
