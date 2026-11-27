<script setup lang="ts">
import { Activity } from '@lucide/vue';
const route = useRoute();
</script>

<template>
  <NuxtLink
    v-if="useAuthStore().role === 'admin'"
    to="/admin/activity"
    class="flex min-h-11 items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors hover:bg-brand-100 hover:text-brand-950"
    :class="
      route.path === '/admin/activity' ? 'bg-brand-100 text-brand-950' : 'text-muted-text'
    "
    :aria-current="route.path === '/admin/activity' ? 'page' : undefined"
  >
    <Activity :size="16" aria-hidden="true" />Actividad
  </NuxtLink>
</template>
