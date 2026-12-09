<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: 'admin' })
useSeoMeta({ title: 'Acceso al panel', robots: 'noindex' })

const email = ref('')
const password = ref('')
const errorMessage = ref<string | null>(null)
const submitting = ref(false)
const admin = useState<{ id: string; email: string } | null>('admin', () => null)

async function submit() {
  errorMessage.value = null
  submitting.value = true
  try {
    admin.value = await $fetch<{ id: string; email: string }>('/api/admin/session', {
      method: 'POST',
      body: { email: email.value, password: password.value },
    })
    await navigateTo('/admin')
  } catch (error: any) {
    errorMessage.value =
      error?.data?.message ??
      error?.data?.errors?.[0]?.message ??
      'No pudimos iniciar sesión. Inténtalo de nuevo.'
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <section class="mx-auto max-w-sm pt-6">
    <Card class="gap-6 px-6 py-7 shadow-lg shadow-foreground/5">
      <div class="space-y-1">
        <h1 class="text-2xl font-semibold">Acceso al panel</h1>
        <p class="text-sm text-muted-foreground">Curaduría de AI Shopping Advisor.</p>
      </div>
      <form class="space-y-4" @submit.prevent="submit">
        <div class="space-y-1.5">
          <Label for="login-email">Email</Label>
          <Input id="login-email" v-model="email" type="email" required autocomplete="username" class="h-9" />
        </div>
        <div class="space-y-1.5">
          <Label for="login-password">Contraseña</Label>
          <Input
            id="login-password"
            v-model="password"
            type="password"
            required
            autocomplete="current-password"
            class="h-9"
          />
        </div>
        <Alert v-if="errorMessage" variant="destructive">
          <AlertDescription>{{ errorMessage }}</AlertDescription>
        </Alert>
        <Button type="submit" :disabled="submitting" class="h-9 w-full">
          {{ submitting ? 'Entrando…' : 'Entrar' }}
        </Button>
      </form>
    </Card>
  </section>
</template>
