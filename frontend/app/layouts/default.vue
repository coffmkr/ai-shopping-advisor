<template>
  <div class="flex min-h-screen flex-col">
    <header class="sticky top-0 z-20 border-b border-border/70 bg-background/85 backdrop-blur">
      <div class="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
        <NuxtLink to="/" class="group flex items-baseline gap-2">
          <span class="font-serif text-xl font-semibold tracking-tight">AI Shopping Advisor</span>
          <span class="hidden text-xs text-muted-foreground sm:inline">escritorio y home office</span>
        </NuxtLink>
        <ThemeToggle />
      </div>
    </header>

    <main class="mx-auto w-full max-w-6xl flex-1 px-4 py-10">
      <slot />
    </main>

    <AffiliateNotice />
  </div>
</template>
