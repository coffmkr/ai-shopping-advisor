<script setup lang="ts">
import type { Criterion } from '~/types/catalog'
import { BADGE_LABELS } from '~/types/catalog'
import type { FieldError, SheetDraft, SheetPayload } from '~/types/admin'

const props = defineProps<{
  draft: SheetDraft
  rubric: Criterion[]
  errors: FieldError[]
  busy?: boolean
}>()

const emit = defineEmits<{
  approve: [sheet: SheetPayload]
  reject: [reason: string]
}>()

const lines = (items?: string[]) => (items ?? []).join('\n')
const specsText = (specs?: Record<string, string>) =>
  Object.entries(specs ?? {})
    .map(([name, value]) => `${name}: ${value}`)
    .join('\n')

const form = reactive({
  summary: props.draft.summary ?? '',
  idealFor: props.draft.idealFor ?? '',
  notFor: props.draft.notFor ?? '',
  pros: lines(props.draft.pros),
  cons: lines(props.draft.cons),
  keySpecs: specsText(props.draft.keySpecs),
  scores: Object.fromEntries(
    props.rubric.map((c) => [c.key, props.draft.scores?.[c.key] ?? null])
  ) as Record<string, number | null>,
  badges: [] as string[],
  reason: '',
})

function toList(text: string) {
  return text
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
}

function toSpecs(text: string) {
  const specs: Record<string, string> = {}
  for (const line of toList(text)) {
    const index = line.indexOf(':')
    if (index > 0) specs[line.slice(0, index).trim()] = line.slice(index + 1).trim()
  }
  return specs
}

/** Error del campo, aceptando la ruta de VineJS (sheet.summary) o la del servicio (sheet.scores.x). */
function errorFor(field: string) {
  return props.errors.find((e) => e.field === `sheet.${field}` || e.field === field)?.message
}

function submit() {
  const scores: Record<string, number> = {}
  for (const [key, value] of Object.entries(form.scores)) {
    if (value !== null && value !== undefined && String(value) !== '') scores[key] = Number(value)
  }
  emit('approve', {
    summary: form.summary.trim(),
    idealFor: form.idealFor.trim(),
    notFor: form.notFor.trim(),
    pros: toList(form.pros),
    cons: toList(form.cons),
    scores,
    keySpecs: toSpecs(form.keySpecs),
    badges: form.badges,
    pairedProductIds: [],
  })
}

function reject() {
  emit('reject', form.reason.trim())
}
</script>

<template>
  <form class="space-y-6" @submit.prevent="submit">
    <div class="space-y-1.5">
      <Label for="sheet-summary">Por qué lo recomendamos</Label>
      <Textarea id="sheet-summary" v-model="form.summary" name="summary" rows="3" />
      <span class="text-xs text-muted-foreground">{{ form.summary.trim().length }}/500 · mínimo 20</span>
      <p v-if="errorFor('summary')" data-error-for="summary" class="text-sm text-destructive">
        {{ errorFor('summary') }}
      </p>
    </div>

    <div class="grid gap-4 sm:grid-cols-2">
      <div class="space-y-1.5">
        <Label for="sheet-ideal-for">Ideal para</Label>
        <Textarea id="sheet-ideal-for" v-model="form.idealFor" name="idealFor" rows="2" />
        <p v-if="errorFor('idealFor')" data-error-for="idealFor" class="text-sm text-destructive">
          {{ errorFor('idealFor') }}
        </p>
      </div>
      <div class="space-y-1.5">
        <Label for="sheet-not-for">No es para ti si…</Label>
        <Textarea id="sheet-not-for" v-model="form.notFor" name="notFor" rows="2" />
        <p v-if="errorFor('notFor')" data-error-for="notFor" class="text-sm text-destructive">
          {{ errorFor('notFor') }}
        </p>
      </div>
    </div>

    <div class="grid gap-4 sm:grid-cols-2">
      <div class="space-y-1.5">
        <Label for="sheet-pros">Pros <span class="font-normal text-muted-foreground">(uno por línea, 1 a 5)</span></Label>
        <Textarea id="sheet-pros" v-model="form.pros" name="pros" rows="4" />
        <p v-if="errorFor('pros')" data-error-for="pros" class="text-sm text-destructive">{{ errorFor('pros') }}</p>
      </div>
      <div class="space-y-1.5">
        <Label for="sheet-cons"
          >Contras <span class="font-normal text-muted-foreground">(uno por línea, 1 a 5)</span></Label
        >
        <Textarea id="sheet-cons" v-model="form.cons" name="cons" rows="4" />
        <p v-if="errorFor('cons')" data-error-for="cons" class="text-sm text-destructive">{{ errorFor('cons') }}</p>
      </div>
    </div>

    <fieldset class="space-y-3 rounded-xl border border-border p-4">
      <legend class="px-1 text-sm font-medium">Nota del asesor (0 a 10)</legend>
      <div class="grid gap-3 sm:grid-cols-2">
        <div v-for="criterion in rubric" :key="criterion.key" class="flex flex-wrap items-center gap-3 text-sm">
          <Label :for="`score-${criterion.key}`" class="flex-1 font-normal">{{ criterion.label }}</Label>
          <Input
            :id="`score-${criterion.key}`"
            v-model.number="form.scores[criterion.key]"
            :name="`score-${criterion.key}`"
            type="number"
            min="0"
            max="10"
            step="1"
            class="w-20 text-right"
          />
          <span
            v-if="errorFor(`scores.${criterion.key}`)"
            :data-error-for="`score-${criterion.key}`"
            class="w-full text-xs text-destructive"
            >{{ errorFor(`scores.${criterion.key}`) }}</span
          >
        </div>
      </div>
    </fieldset>

    <div class="space-y-1.5">
      <Label for="sheet-specs"
        >Especificaciones clave <span class="font-normal text-muted-foreground">("clave: valor" por línea)</span></Label
      >
      <Textarea id="sheet-specs" v-model="form.keySpecs" name="keySpecs" rows="4" class="font-mono" />
    </div>

    <fieldset class="space-y-2">
      <legend class="text-sm font-medium">Etiquetas</legend>
      <div class="flex flex-wrap gap-2">
        <label
          v-for="(label, badge) in BADGE_LABELS"
          :key="badge"
          class="flex cursor-pointer items-center gap-2 rounded-lg border border-border px-3 py-1.5 text-sm has-checked:border-primary/50 has-checked:bg-accent has-checked:text-accent-foreground"
        >
          <input v-model="form.badges" :name="`badge-${badge}`" type="checkbox" :value="badge" />
          {{ label }}
        </label>
      </div>
    </fieldset>

    <div class="flex flex-wrap items-end gap-3 border-t border-border pt-5">
      <Button type="submit" :disabled="busy" class="h-10 bg-success px-5 text-success-foreground hover:bg-success/90">
        Aprobar y publicar
      </Button>
      <div class="ml-auto space-y-1.5">
        <Label for="sheet-reason" class="font-normal text-muted-foreground">Motivo del rechazo (opcional)</Label>
        <Input id="sheet-reason" v-model="form.reason" name="reason" type="text" maxlength="500" class="h-10 w-64" />
      </div>
      <Button
        type="button"
        data-testid="reject"
        variant="destructive"
        :disabled="busy"
        class="h-10 px-4"
        @click="reject"
      >
        Rechazar
      </Button>
    </div>
  </form>
</template>
