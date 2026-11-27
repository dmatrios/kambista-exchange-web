<script setup lang="ts">
import { Info } from '@lucide/vue';
import { PopoverRoot, PopoverTrigger, PopoverPortal, PopoverContent } from 'reka-ui';
import type { Currency } from '~/types/exchange';

defineOptions({ inheritAttrs: false });
defineProps<{ currency: Currency; error?: string }>();
const amount = defineModel<string>();
const allowedAmount = /^\d{0,7}(?:[.,]\d{0,2})?$/;

function preventInvalidInput(event: InputEvent) {
  if (!event.data || event.isComposing) return;
  const input = event.target as HTMLInputElement;
  const next =
    input.value.slice(0, input.selectionStart ?? 0) +
    event.data +
    input.value.slice(input.selectionEnd ?? input.value.length);
  if (!allowedAmount.test(next)) event.preventDefault();
}

function updateAmount(event: Event) {
  const input = event.target as HTMLInputElement;
  if (!allowedAmount.test(input.value)) {
    input.value = amount.value ?? '';
    return;
  }
  const normalized = input.value.replace(',', '.').replace(/^\./, '0.');
  amount.value = normalized;
  input.value = normalized;
}
</script>

<template>
  <div>
    <div class="flex items-center gap-2">
      <label for="amount" class="field-label">Monto que entregas</label>
      <PopoverRoot>
        <PopoverTrigger
          type="button"
          aria-label="Ver límites del monto"
          class="grid size-8 cursor-pointer place-items-center rounded-full text-muted-text hover:bg-brand-100 hover:text-brand-700"
          ><Info :size="16" aria-hidden="true"
        /></PopoverTrigger>
        <PopoverPortal
          ><PopoverContent
            :side-offset="6"
            :collision-padding="10"
            :class="$style.limits"
            aria-label="Límites del monto"
            ><p>
              Puedes cambiar de 0.01 a 9,999,999.99 {{ currency }}, con hasta dos
              decimales.
            </p></PopoverContent
          ></PopoverPortal
        >
      </PopoverRoot>
    </div>
    <div class="money-field" :class="{ invalid: error }">
      <span class="prefix" aria-hidden="true">{{
        currency === 'USD' ? 'US$' : 'S/'
      }}</span>
      <input
        id="amount"
        :value="amount"
        v-bind="$attrs"
        name="monto"
        type="text"
        inputmode="decimal"
        autocomplete="off"
        placeholder="0.00"
        :aria-invalid="Boolean(error)"
        :aria-describedby="error ? 'amount-currency amount-error' : 'amount-currency'"
        @beforeinput="preventInvalidInput"
        @input="updateAmount"
      />
      <span id="amount-currency" class="unit">{{ currency }}</span>
    </div>
    <p v-if="error" id="amount-error" role="alert" class="hint text-destructive">
      {{ error }}
    </p>
  </div>
</template>

<style scoped>
.field-label {
  display: block;
  color: var(--ink);
  font-size: 1rem;
  font-weight: 650;
}
.money-field {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  padding: 0.7rem 1rem;
  margin-top: 0.5rem;
  border: 1.5px solid #879aab;
  border-radius: 0.85rem;
  background: white;
  cursor: text;
}
.money-field:focus-within {
  border-color: var(--brand-700);
  box-shadow: 0 0 0 3px var(--brand-100);
}
.money-field.invalid {
  border-color: var(--destructive);
}
input,
.prefix {
  font-size: clamp(1.45rem, 3vw, 2.15rem);
  line-height: 1.3;
  font-weight: 600;
  letter-spacing: -0.04em;
}
input {
  flex: 1;
  width: 0;
  min-width: 0;
  padding: 0.25rem 0;
  color: var(--brand-950);
  font-variant-numeric: tabular-nums;
  outline: none;
}
input::placeholder,
.prefix {
  color: #52697c;
}
.unit {
  border-left: 1px solid var(--line);
  padding-left: 0.85rem;
  font-weight: 650;
  font-size: 0.9rem;
  color: var(--brand-950);
}
.hint {
  margin-top: 0.45rem;
  font-size: 0.8rem;
  line-height: 1.5;
}
</style>

<style module>
.limits {
  z-index: 50;
  max-width: min(18rem, calc(100vw - 2rem));
  padding: 0.85rem 1rem;
  border: 1px solid var(--line);
  border-radius: 0.75rem;
  background: var(--card);
  color: var(--ink);
  font-size: 0.85rem;
  line-height: 1.5;
  box-shadow: 0 0.5rem 1.5rem #102b4624;
}
</style>
