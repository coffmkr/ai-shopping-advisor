<script setup lang="ts">
import type { CandidateDetail, FieldError, SheetPayload } from '~/types/admin'

definePageMeta({ layout: 'admin', middleware: 'admin' })

const route = useRoute()
const requestFetch = useRequestFetch()
const id = String(route.params.id)

const { data: candidate, error } = await useAsyncData(`candidate-${id}`, () =>
  requestFetch<CandidateDetail>(`/api/admin/candidates/${id}`)
)
useSeoMeta({ title: () => `Revisar: ${candidate.value?.title ?? 'candidato'}`, robots: 'noindex' })

const errors = ref<FieldError[]>([])
const message = ref<string | null>(null)
const busy = ref(false)

function toFieldErrors(data: any): FieldError[] {
  return (data?.errors ?? []).map((e: any) => ({ field: e.field, message: e.message }))
}

async function decide(body: Record<string, unknown>) {
  busy.value = true
  errors.value = []
  message.value = null
  try {
    const result = await $fetch<{ status: string; slug: string }>(`/api/admin/candidates/${id}`, {
      method: 'PATCH',
      body,
    })
    await navigateTo({
      path: '/admin/revision',
      query: { hecho: result.status === 'approved' ? 'aprobado' : 'rechazado' },
    })
  } catch (err: any) {
    const status = err?.statusCode ?? err?.response?.status
    if (status === 422) {
      errors.value = toFieldErrors(err.data)
      message.value = 'Revisa los campos marcados.'
    } else if (status === 409) {
      message.value = 'Este candidato ya fue revisado.'
    } else {
      message.value = 'No pudimos guardar la decisión. Inténtalo de nuevo.'
    }
  } finally {
    busy.value = false
  }
}

const approve = (sheet: SheetPayload) => decide({ action: 'approve', sheet })
const reject = (reason: string) => decide({ action: 'reject', ...(reason ? { reason } : {}) })
</script>

<template>
  <section class="space-y-6">
    <NuxtLink to="/admin/revision" class="text-sm text-muted-foreground hover:text-foreground"
      >← Volver a la cola</NuxtLink
    >

    <Alert v-if="error" variant="destructive">
      <AlertDescription>El candidato no existe.</AlertDescription>
    </Alert>

    <template v-if="candidate">
      <header class="flex flex-col gap-5 rounded-xl border border-border bg-card p-5 sm:flex-row">
        <span class="shrink-0 self-start rounded-lg bg-photo p-2">
          <img
            v-if="candidate.imageUrl"
            :src="candidate.imageUrl"
            :alt="candidate.title"
            class="size-28 object-contain"
          />
        </span>
        <div class="space-y-1.5">
          <p class="text-sm text-muted-foreground">{{ candidate.category.name }} · {{ candidate.asin }}</p>
          <h1 class="text-2xl leading-snug font-semibold">{{ candidate.title }}</h1>
          <p class="text-sm text-muted-foreground">
            {{ candidate.rating.toFixed(1) }}★ · {{ candidate.reviewsCount.toLocaleString('es-PE') }} valoraciones
            <template v-if="candidate.referencePriceUsd !== null">
              · precio de referencia US$ {{ candidate.referencePriceUsd.toFixed(2) }} (solo visible en el panel)
            </template>
          </p>
          <Badge v-if="candidate.status !== 'pending'" class="bg-accent text-accent-foreground">
            Estado: {{ candidate.status }}
          </Badge>
        </div>
      </header>

      <p
        v-if="message"
        role="alert"
        class="rounded-lg border border-border bg-accent p-3 text-sm text-accent-foreground"
      >
        {{ message }}
      </p>

      <Card class="px-5 py-5">
        <h2 class="text-xl font-semibold">Ficha de recomendación</h2>
        <SheetEditor
          :draft="candidate.draft"
          :rubric="candidate.rubric"
          :errors="errors"
          :busy="busy || candidate.status !== 'pending'"
          @approve="approve"
          @reject="reject"
        />
      </Card>
    </template>
  </section>
</template>
