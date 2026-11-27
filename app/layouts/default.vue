<script setup lang="ts">
import { ArrowLeftRight, CircleUserRound, History, LogOut } from '@lucide/vue';

const auth = useAuthStore();
const route = useRoute();
const signingOut = ref(false);

async function logout() {
  signingOut.value = true;
  try {
    await auth.logout();
    await navigateTo('/login');
  } finally {
    signingOut.value = false;
  }
}
</script>

<template>
  <div class="min-h-screen bg-canvas">
    <a
      href="#main-content"
      class="sr-only z-50 rounded-md bg-white px-4 py-3 text-brand-950 focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
    >
      Ir al contenido principal
    </a>

    <header class="border-b border-line bg-white">
      <div
        class="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8"
      >
        <BrandLogo to="/" />

        <nav aria-label="Navegación principal" class="hidden items-center gap-1 sm:flex">
          <NuxtLink
            to="/"
            class="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors"
            :class="
              route.path === '/'
                ? 'bg-brand-100 text-brand-950 hover:bg-secondary'
                : 'text-muted-text hover:bg-brand-100 hover:text-brand-950'
            "
            :aria-current="route.path === '/' ? 'page' : undefined"
          >
            <ArrowLeftRight :size="16" aria-hidden="true" />
            Cambiar
          </NuxtLink>
          <NuxtLink
            to="/history"
            class="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors"
            :class="
              route.path === '/history' || route.path.startsWith('/operations/')
                ? 'bg-brand-100 text-brand-950 hover:bg-secondary'
                : 'text-muted-text hover:bg-brand-100 hover:text-brand-950'
            "
            :aria-current="
              route.path === '/history' || route.path.startsWith('/operations/')
                ? 'page'
                : undefined
            "
          >
            <History :size="16" aria-hidden="true" />
            Operaciones
          </NuxtLink>
          <AdminActivityLink />
        </nav>

        <div class="flex items-center gap-2 sm:gap-3">
          <span class="hidden items-center gap-1.5 text-sm text-muted-text md:flex">
            <CircleUserRound :size="17" aria-hidden="true" />
            {{ auth.user?.nombre || 'Mi cuenta' }}
          </span>
          <UiButton variant="outline" size="sm" :disabled="signingOut" @click="logout">
            <LogOut :size="15" class="mr-1.5" aria-hidden="true" />
            <span class="hidden sm:inline">Cerrar sesión</span>
            <span class="sm:hidden">Salir</span>
          </UiButton>
        </div>
      </div>

      <nav aria-label="Navegación móvil" class="flex border-t border-line sm:hidden">
        <NuxtLink
          to="/"
          class="flex flex-1 items-center justify-center gap-2 py-3 text-sm font-medium transition-colors hover:bg-brand-100 hover:text-brand-950"
          :class="route.path === '/' ? 'text-brand-950' : 'text-muted-text'"
          :aria-current="route.path === '/' ? 'page' : undefined"
        >
          <ArrowLeftRight :size="16" aria-hidden="true" /> Cambiar
        </NuxtLink>
        <NuxtLink
          to="/history"
          class="flex flex-1 items-center justify-center gap-2 py-3 text-sm font-medium transition-colors hover:bg-brand-100 hover:text-brand-950"
          :class="
            route.path === '/history' || route.path.startsWith('/operations/')
              ? 'text-brand-950'
              : 'text-muted-text'
          "
          :aria-current="
            route.path === '/history' || route.path.startsWith('/operations/')
              ? 'page'
              : undefined
          "
        >
          <History :size="16" aria-hidden="true" /> Operaciones
        </NuxtLink>
        <AdminActivityLink class="flex-1" />
      </nav>
    </header>

    <main id="main-content" class="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <slot />
    </main>
  </div>
</template>
