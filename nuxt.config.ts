import tailwindcss from '@tailwindcss/vite';

export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: false },
  modules: ['@pinia/nuxt', 'shadcn-nuxt', '@nuxt/eslint'],
  css: ['~/assets/css/main.css'],
  vite: {
    plugins: [tailwindcss()],
  },
  shadcn: {
    prefix: 'Ui',
    componentDir: '~/components/ui',
  },
  runtimeConfig: {
    backendApiBase: process.env.NUXT_BACKEND_API_BASE ?? 'http://localhost:3001/v1',
    sessionMaxAge: Number(process.env.NUXT_SESSION_MAX_AGE_SECONDS ?? 900),
  },
});
