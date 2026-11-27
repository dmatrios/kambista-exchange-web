<script setup lang="ts">
import { RefreshCw } from '@lucide/vue';
import type { UserOption } from '~/types/admin';
definePageMeta({ middleware: ['admin'] });
useHead({ title: 'Actividad de usuarios | Kambista' });
const selectedUser = ref<UserOption | null>(null);
const userId = computed(() => selectedUser.value?.id);
const { transactions, loading, error, connected, refresh } = useAdminActivity(userId);
</script>

<template>
  <div class="space-y-6">
    <header class="flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 class="text-3xl font-semibold tracking-tight text-brand-950">
          Actividad de usuarios
        </h1>
        <p class="mt-2 text-slate-600">
          Últimas 50 operaciones confirmadas, de más reciente a más antigua.
        </p>
      </div>
      <p class="inline-flex items-center gap-2 text-sm" role="status">
        <span
          class="size-2 rounded-full"
          :class="connected ? 'bg-positive-700' : 'bg-amber-600'"
          aria-hidden="true"
        />
        {{ connected ? 'En vivo' : 'Reconectando…' }}
      </p>
    </header>
    <section
      class="rounded-2xl border border-line bg-white p-5"
      aria-label="Filtrar actividad"
    >
      <div class="grid items-start gap-4 sm:grid-cols-[minmax(0,1fr)_auto]">
        <AdminUserPicker v-model="selectedUser" label="Filtrar por persona" />
        <UiButton
          type="button"
          variant="outline"
          class="mt-6 h-11"
          :disabled="loading"
          @click="refresh()"
          ><RefreshCw
            :size="16"
            :class="{ 'animate-spin': loading }"
          />Actualizar</UiButton
        >
      </div>
      <p class="mt-3 text-sm text-slate-600">
        {{
          selectedUser
            ? 'Mostrando operaciones de la persona seleccionada.'
            : 'Mostrando la actividad de todas las cuentas.'
        }}
      </p>
    </section>
    <p v-if="error" role="alert" class="rounded-xl bg-red-50 p-4 text-destructive">
      {{ error }}
    </p>
    <section
      class="overflow-hidden rounded-2xl border border-line bg-white"
      aria-label="Operaciones recientes"
      :aria-busy="loading"
    >
      <p v-if="loading && !transactions.length" class="p-8 text-slate-600" role="status">
        Cargando actividad…
      </p>
      <AdminActivityList v-else-if="transactions.length" :transactions="transactions" />
      <p v-else-if="!error" class="p-8 text-center text-slate-600">
        Todavía no hay operaciones confirmadas para esta consulta.
      </p>
    </section>
  </div>
</template>
