<script setup lang="ts">
import { ClipboardCheck, Search } from '@lucide/vue'

definePageMeta({ layout: 'admin', middleware: 'admin' })
useSeoMeta({ title: 'Panel', robots: 'noindex' })
</script>

<template>
  <section class="space-y-6">
    <h1 class="text-3xl font-semibold tracking-tight">Panel de curaduría</h1>
    <div class="grid gap-4 sm:grid-cols-2">
      <NuxtLink
        to="/admin/revision"
        class="group flex items-start gap-4 rounded-xl border border-border bg-card p-5 transition hover:border-primary/40 hover:shadow-md hover:shadow-foreground/5"
      >
        <ClipboardCheck class="mt-0.5 size-6 shrink-0 text-primary" aria-hidden="true" />
        <span>
          <span class="block font-serif text-lg font-semibold">Cola de revisión</span>
          <span class="text-sm text-muted-foreground">Revisa, corrige y publica los candidatos del agente.</span>
        </span>
      </NuxtLink>
      <NuxtLink
        to="/admin/busquedas"
        class="group flex items-start gap-4 rounded-xl border border-border bg-card p-5 transition hover:border-primary/40 hover:shadow-md hover:shadow-foreground/5"
      >
        <Search class="mt-0.5 size-6 shrink-0 text-primary" aria-hidden="true" />
        <span>
          <span class="block font-serif text-lg font-semibold">Búsquedas del agente</span>
          <span class="text-sm text-muted-foreground">Lanza una búsqueda en una categoría y sigue su estado.</span>
        </span>
      </NuxtLink>
    </div>
  </section>
</template>
