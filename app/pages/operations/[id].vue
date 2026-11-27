<script setup lang="ts">
import { ArrowLeft } from '@lucide/vue';
import { formatRate } from '~/utils/money';

definePageMeta({ key: (route) => route.fullPath });
useHead({ title: 'Detalle de operación | Kambista' });
const route = useRoute();
const api = useApi();
const id = String(route.params.id);
const {
  data: transaction,
  pending,
  error,
  refresh,
} = await useAsyncData('transaction-' + id, () => api.getTransaction(id), {
  server: false,
});
</script>

<template>
  <div class="mx-auto max-w-3xl space-y-6">
    <NuxtLink
      to="/history"
      class="inline-flex min-h-11 items-center gap-2 rounded-lg text-sm font-medium text-brand-700 hover:underline"
      ><ArrowLeft :size="17" />Volver a operaciones</NuxtLink
    >
    <h1 class="text-3xl font-semibold tracking-tight text-brand-950">
      Detalle de operación
    </h1>
    <div v-if="pending" role="status" aria-live="polite" class="space-y-4">
      <span class="sr-only">Cargando operación</span
      ><UiSkeleton class="h-32 w-full" /><UiSkeleton class="h-40 w-full" />
    </div>
    <div v-else-if="error" class="rounded-xl border border-line bg-white p-6">
      <p role="alert">
        {{ getApiErrorMessage(error, 'No pudimos cargar esta operación.') }}
      </p>
      <UiButton class="mt-4 h-11" variant="outline" @click="refresh()"
        >Volver a intentar</UiButton
      >
    </div>
    <template v-else-if="transaction">
      <section
        class="rounded-2xl border border-line bg-white p-5 sm:p-8"
        aria-label="Comprobante de operación"
      >
        <p class="mb-5 font-semibold text-positive-700">Operación confirmada</p>
        <ExchangeOperationSummary :transaction="transaction" />
      </section>
      <section class="rounded-2xl border border-line bg-white p-5 sm:p-8">
        <h2 class="font-semibold text-brand-950">Cotización utilizada</h2>
        <dl class="mt-4 grid gap-5 sm:grid-cols-2">
          <div>
            <dt class="text-sm text-slate-600">Tasa de compra</dt>
            <dd class="mt-1 text-2xl font-semibold tabular-nums">
              S/ {{ formatRate(transaction.compra) }}
            </dd>
          </div>
          <div>
            <dt class="text-sm text-slate-600">Tasa de venta</dt>
            <dd class="mt-1 text-2xl font-semibold tabular-nums">
              S/ {{ formatRate(transaction.venta) }}
            </dd>
          </div>
          <div>
            <dt class="text-sm text-slate-600">Fuente</dt>
            <dd class="mt-1">{{ transaction.origenTipoCambio }}</dd>
          </div>
          <div>
            <dt class="text-sm text-slate-600">Fecha de cotización</dt>
            <dd class="mt-1">
              {{ transaction.fechaTipoCambio.split('-').reverse().join('/') }}
            </dd>
          </div>
        </dl>
      </section>
    </template>
  </div>
</template>
