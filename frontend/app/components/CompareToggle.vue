<script setup lang="ts">
const props = defineProps<{ productId: string; categorySlug: string }>()

const selection = useCompareSelection()
const checked = computed(() => selection.has(props.productId))
const disabled = computed(
  () =>
    !checked.value && selection.isFull.value && selection.categorySlug.value === props.categorySlug
)

function onChange() {
  selection.toggle(props.productId, props.categorySlug)
}
</script>

<template>
  <label
    class="inline-flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm transition-colors"
    :class="
      disabled
        ? 'cursor-not-allowed text-muted-foreground/60'
        : checked
          ? 'cursor-pointer bg-accent text-accent-foreground'
          : 'cursor-pointer text-muted-foreground hover:bg-muted hover:text-foreground'
    "
    :title="disabled ? 'Puedes comparar hasta 4 productos' : undefined"
  >
    <input type="checkbox" :checked="checked" :disabled="disabled" @change="onChange" />
    Comparar
  </label>
</template>
