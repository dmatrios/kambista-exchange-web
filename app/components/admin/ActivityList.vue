<script setup lang="ts">
import type { AdminTransaction } from '~/types/admin';
import { formatMoney, formatLimaDate } from '~/utils/money';
defineProps<{ transactions: AdminTransaction[] }>();
</script>

<template>
  <ul class="divide-y divide-line" aria-label="Actividad de usuarios">
    <li v-for="item in transactions" :key="item.id" class="activity-row">
      <div class="min-w-0">
        <p class="font-semibold text-brand-950">
          {{ item.usuario?.nombre ?? 'Cuenta no disponible' }}
        </p>
        <p class="mt-1 break-all text-sm text-slate-600">{{ item.usuario?.email }}</p>
        <p class="mt-2 text-xs text-slate-600">{{ formatLimaDate(item.fecha) }}</p>
      </div>
      <div>
        <p class="text-xs text-slate-600">Entregó</p>
        <p class="mt-1 font-medium tabular-nums">
          {{ formatMoney(item.monto, item.monedaOrigen) }}
        </p>
      </div>
      <div>
        <p class="text-xs text-slate-600">Recibió</p>
        <p class="mt-1 font-semibold tabular-nums text-positive-700">
          {{ formatMoney(item.montoCambiado, item.monedaDestino) }}
        </p>
      </div>
      <NuxtLink
        :to="`/operations/${item.id}`"
        class="inline-flex min-h-11 items-center justify-center rounded-lg px-3 text-sm font-medium text-brand-700 hover:bg-brand-100"
        >Ver detalle<span class="sr-only">
          de {{ item.usuario?.nombre ?? item.id }}</span
        ></NuxtLink
      >
    </li>
  </ul>
</template>

<style scoped>
.activity-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1rem;
  align-items: center;
  padding: 1.25rem;
}
.activity-row > :first-child {
  grid-column: 1 / -1;
}
@media (min-width: 48rem) {
  .activity-row {
    grid-template-columns: minmax(0, 2fr) minmax(0, 1fr) minmax(0, 1fr) auto;
  }
  .activity-row > :first-child {
    grid-column: auto;
  }
}
</style>
