<script setup lang="ts">
import type { Currency } from '~/types/exchange';
defineProps<{ currency: Currency; amount: string | null }>();
</script>

<template>
  <div class="estimate">
    <label for="estimate" class="font-semibold text-ink">Recibes aproximadamente</label>
    <div class="result">
      <output id="estimate" for="amount" aria-live="polite" aria-atomic="true">{{
        amount ?? '—'
      }}</output>
      <span class="font-semibold text-positive-700">{{ currency }}</span>
    </div>
    <p class="mt-2 text-sm text-slate-600">El importe final se calcula al confirmar.</p>
  </div>
</template>

<style scoped>
.estimate {
  background: #f0f7f4;
  border-radius: 0.85rem;
  padding: 1rem 1.15rem;
  border-inline-start: 3px solid #74aa97;
}
.result {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  justify-content: space-between;
  column-gap: 0.6rem;
  margin-top: 0.35rem;
}
output {
  color: #164d40;
  font-size: clamp(1.65rem, 3vw, 2.25rem);
  line-height: 1.18;
  font-weight: 650;
  letter-spacing: -0.045em;
  font-variant-numeric: tabular-nums;
  overflow-wrap: anywhere;
}
</style>
