<script setup lang="ts">
import type { Transaction } from '~/types/exchange';
import { formatMoney, formatRate, formatLimaDate } from '~/utils/money';
defineProps<{ transaction: Transaction }>();
</script>

<template>
  <div>
    <div class="rounded-xl bg-positive-100 p-5">
      <p class="text-sm font-medium text-positive-700">Recibiste</p>
      <p
        class="mt-1 break-words text-4xl font-semibold tracking-tight tabular-nums text-positive-700"
      >
        {{ formatMoney(transaction.montoCambiado, transaction.monedaDestino) }}
      </p>
    </div>
    <dl class="details">
      <div>
        <dt>Entregaste</dt>
        <dd>{{ formatMoney(transaction.monto, transaction.monedaOrigen) }}</dd>
      </div>
      <div>
        <dt>Conversión</dt>
        <dd>{{ transaction.monedaOrigen }} → {{ transaction.monedaDestino }}</dd>
      </div>
      <div>
        <dt>Tasa aplicada</dt>
        <dd>S/ {{ formatRate(transaction.tipoCambio) }} por US$ 1</dd>
      </div>
      <div>
        <dt>Fecha y hora de Lima</dt>
        <dd>{{ formatLimaDate(transaction.fecha) }}</dd>
      </div>
      <div class="reference">
        <dt>N.º de operación</dt>
        <dd>{{ transaction.id }}</dd>
      </div>
    </dl>
  </div>
</template>

<style scoped>
.details {
  display: grid;
  gap: 0.9rem;
  margin-top: 1.5rem;
  font-size: 0.875rem;
}
.details > div {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  column-gap: 1rem;
  row-gap: 0.25rem;
}
dt {
  color: #52697c;
}
dd {
  color: var(--ink);
  font-weight: 550;
  font-variant-numeric: tabular-nums;
}
.reference {
  border-top: 1px dashed var(--line);
  padding-top: 1rem;
}
.reference dd {
  overflow-wrap: anywhere;
}
</style>
