import tailwindcss from '@tailwindcss/vite'

/**
 * Dirección interna del backend AdonisJS. El navegador nunca la ve: Nuxt es el
 * único origen y reenvía /api/** y /go/** hacia ella (cookie de sesión
 * SameSite=Strict sin CORS).
 */
const apiInternalUrl = process.env.API_INTERNAL_URL ?? 'http://localhost:3333'

export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: false },
  modules: ['shadcn-nuxt', '@nuxtjs/color-mode', '@nuxt/fonts'],
  // Componentes de shadcn-vue copiados en app/components/ui, auto-importados sin prefijo (<Button>, <Card>…).
  shadcn: { prefix: '', componentDir: '@/components/ui' },
  // Clase .dark en <html>; por defecto sigue la preferencia del sistema y recuerda la elección.
  colorMode: { classSuffix: '', preference: 'system', fallback: 'light' },
  // Fraunces (titulares) e Inter (texto) se descargan en el build y se sirven desde la tienda:
  // el navegador del visitante no llama a servicios de fuentes externos.
  fonts: {
    families: [
      { name: 'Fraunces', provider: 'google', weights: [500, 600, 700], global: true },
      { name: 'Inter', provider: 'google', weights: [400, 500, 600, 700], global: true },
    ],
  },
  css: ['~/assets/css/main.css'],
  vite: {
    plugins: [tailwindcss()],
  },
  routeRules: {
    '/api/**': { proxy: `${apiInternalUrl}/api/**` },
    // redirect: 'manual' → el 302 hacia Amazon llega al navegador tal cual
    // (si el proxy siguiera la redirección, devolvería la página de Amazon).
    '/go/**': {
      proxy: { to: `${apiInternalUrl}/go/**`, fetchOptions: { redirect: 'manual' } },
    },
  },
  app: {
    head: {
      htmlAttrs: { lang: 'es' },
      title: 'AI Shopping Advisor',
      link: [
        { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' },
        { rel: 'icon', href: '/favicon.ico', sizes: '48x48' },
        { rel: 'apple-touch-icon', href: '/apple-touch-icon.png' },
      ],
      meta: [
        {
          name: 'description',
          content: 'Productos recomendados para tu escritorio y home office, con el porqué de cada recomendación.',
        },
      ],
    },
  },
})
