<script setup lang="ts">
const admin = useState<{ id: string; email: string } | null>('admin', () => null)

async function logout() {
  await $fetch('/api/admin/session', { method: 'DELETE' }).catch(() => null)
  admin.value = null
  await navigateTo('/admin/login')
}
</script>

<template>
  <div class="flex min-h-screen flex-col">
    <header class="border-b border-border bg-card">
      <div class="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3">
        <NuxtLink to="/admin" class="flex items-baseline gap-2">
          <span class="font-serif text-lg font-semibold">AI Shopping Advisor</span>
          <span class="rounded-full bg-accent px-2 py-0.5 text-xs font-medium text-accent-foreground">Panel</span>
        </NuxtLink>
        <nav v-if="admin" class="flex gap-4 text-sm text-muted-foreground">
          <NuxtLink to="/admin/busquedas" class="hover:text-foreground" active-class="text-foreground font-medium"
            >Búsquedas</NuxtLink
          >
          <NuxtLink to="/admin/revision" class="hover:text-foreground" active-class="text-foreground font-medium"
            >Revisión</NuxtLink
          >
          <NuxtLink to="/" class="hover:text-foreground">Ver tienda</NuxtLink>
        </nav>
        <div class="ml-auto flex items-center gap-2 text-sm">
          <span v-if="admin" class="hidden text-muted-foreground sm:inline">{{ admin.email }}</span>
          <ThemeToggle />
          <Button v-if="admin" type="button" variant="outline" size="sm" @click="logout">Cerrar sesión</Button>
        </div>
      </div>
    </header>
    <main class="mx-auto w-full max-w-6xl flex-1 px-4 py-8">
      <slot />
    </main>
  </div>
</template>
