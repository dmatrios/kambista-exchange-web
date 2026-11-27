<script setup lang="ts">
import { toTypedSchema } from '@vee-validate/zod';
import { useForm } from 'vee-validate';
import Decimal from 'decimal.js';
import { ArrowDownUp, Clock3, RefreshCw } from '@lucide/vue';
import { z } from 'zod';
import type { Currency, ExchangeRate, Transaction } from '../types/exchange';
import {
  formatLimaDate,
  formatMoney,
  formatRate,
  estimateConversion,
} from '../utils/money';

useHead({ title: 'Cambiar divisas | Kambista' });

const api = useApi();
const rate = ref<ExchangeRate | null>(null);
const rateLoading = ref(true);
const rateError = ref('');
const formError = ref('');
const transaction = ref<Transaction | null>(null);
const receiptOpen = ref(false);
const conversionForm = useTemplateRef<HTMLFormElement>('conversionForm');
function focusConfirm() {
  conversionForm.value
    ?.querySelector<HTMLButtonElement>('button[type="submit"]')
    ?.focus();
}
const currencyFrom = ref<Currency>('USD');
const currencyTo = computed<Currency>(() =>
  currencyFrom.value === 'USD' ? 'PEN' : 'USD',
);
const amountSchema = toTypedSchema(
  z.object({
    monto: z
      .string()
      .regex(/^\d+(\.\d{1,2})?$/, 'Usa un monto con hasta dos decimales.')
      .refine(isPositiveAmount, 'El monto debe ser mayor que cero.')
      .refine(isWithinMaximum, 'El máximo es 9,999,999.99.'),
  }),
);
const { defineField, errors, handleSubmit, isSubmitting } = useForm({
  validationSchema: amountSchema,
  initialValues: { monto: '' },
});
const [amount, amountAttrs] = defineField('monto');
const estimate = computed(() =>
  estimateConversion(amount.value ?? '', currencyFrom.value, rate.value),
);

async function loadRate() {
  rateLoading.value = true;
  rateError.value = '';
  try {
    rate.value = await api.getLatestRate();
  } catch (error) {
    rate.value = null;
    rateError.value = getApiErrorMessage(
      error,
      'No pudimos consultar la cotización vigente.',
    );
  } finally {
    rateLoading.value = false;
  }
}

function switchCurrencies() {
  currencyFrom.value = currencyTo.value;
  transaction.value = null;
}

const submit = handleSubmit(async ({ monto }) => {
  if (!rate.value) {
    formError.value = 'Espera a que haya una cotización vigente antes de continuar.';
    return;
  }
  formError.value = '';
  transaction.value = null;
  try {
    transaction.value = await api.createTransaction({
      monedaOrigen: currencyFrom.value,
      monedaDestino: currencyTo.value,
      monto: new Decimal(monto).toNumber(),
    });
    receiptOpen.value = true;
  } catch (error) {
    formError.value = getApiErrorMessage(
      error,
      'No pudimos completar la operación. Inténtalo de nuevo.',
    );
  }
});

onMounted(loadRate);

function isPositiveAmount(value: string): boolean {
  try {
    return new Decimal(value).gt(0);
  } catch {
    return false;
  }
}

function isWithinMaximum(value: string): boolean {
  try {
    return new Decimal(value).lte('9999999.99');
  } catch {
    return false;
  }
}
</script>

<template>
  <div class="space-y-8">
    <header>
      <h1 class="text-3xl font-semibold tracking-tight text-brand-950 sm:text-4xl">
        Cambio de divisas
      </h1>
      <p class="mt-2 text-base leading-6 text-slate-600">
        Calcula cuánto recibirás al cambiar entre dólares y soles.
      </p>
    </header>

    <ExchangeReceiptDialog
      v-model:open="receiptOpen"
      :transaction="transaction"
      @closed="focusConfirm"
    />
    <div
      class="grid gap-6 lg:grid-cols-[minmax(0,1.3fr)_minmax(280px,0.7fr)] lg:items-start"
    >
      <UiCard class="border-line shadow-[0_12px_40px_-30px_rgba(16,43,70,0.35)]">
        <UiCardHeader class="px-5 sm:px-7">
          <h2 class="text-xl font-semibold tracking-tight text-brand-950">
            Nueva operación
          </h2>
        </UiCardHeader>

        <UiCardContent class="space-y-4 px-5 sm:px-7">
          <form
            ref="conversionForm"
            class="space-y-4"
            novalidate
            @submit.prevent="submit"
          >
            <ExchangeAmountInput
              v-model="amount"
              v-bind="amountAttrs"
              :currency="currencyFrom"
              :error="errors.monto"
              :disabled="isSubmitting"
              @update:model-value="transaction = null"
            />

            <div class="flex items-center gap-3 py-1">
              <span class="h-px flex-1 bg-line" aria-hidden="true" />
              <UiButton
                type="button"
                variant="outline"
                class="min-h-11 rounded-full border-line px-4 text-sm text-brand-700"
                :disabled="isSubmitting"
                @click="switchCurrencies"
              >
                <ArrowDownUp :size="16" aria-hidden="true" /> Invertir monedas
              </UiButton>
            </div>

            <ExchangeEstimate
              :currency="currencyTo"
              :amount="estimate ? formatMoney(estimate.toFixed(2), currencyTo) : null"
            />

            <p
              v-if="formError"
              class="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
              role="alert"
            >
              {{ formError }}
            </p>

            <UiButton
              class="min-h-12 w-full text-base"
              type="submit"
              :disabled="isSubmitting || !rate || rateLoading"
            >
              <span
                v-if="isSubmitting"
                class="mr-2 size-4 animate-spin rounded-full border-2 border-white/40 border-t-white"
                aria-hidden="true"
              />
              {{ isSubmitting ? 'Procesando operación…' : 'Confirmar cambio' }}
            </UiButton>
          </form>
        </UiCardContent>
      </UiCard>

      <aside class="space-y-4" aria-label="Información de cotización">
        <UiCard class="border-line bg-white shadow-none">
          <UiCardHeader class="px-5">
            <div class="flex items-center justify-between gap-3">
              <div>
                <UiCardTitle class="text-base text-brand-950"
                  >Cotización de referencia</UiCardTitle
                >
                <UiCardDescription class="mt-1">USD / PEN</UiCardDescription>
              </div>
              <UiButton
                variant="ghost"
                size="icon"
                class="size-11 text-muted-text"
                :disabled="rateLoading"
                aria-label="Actualizar cotización"
                @click="loadRate"
              >
                <RefreshCw
                  :size="16"
                  :class="rateLoading ? 'animate-spin' : ''"
                  aria-hidden="true"
                />
              </UiButton>
            </div>
          </UiCardHeader>
          <UiCardContent class="px-5">
            <div v-if="rateLoading" class="space-y-3" aria-live="polite" role="status">
              <span class="sr-only">Consultando la cotización…</span>
              <UiSkeleton class="h-7 w-36" />
              <UiSkeleton class="h-4 w-48" />
            </div>
            <template v-else-if="rate">
              <p class="text-sm text-slate-600">Soles por US$ 1</p>
              <dl class="mt-4 grid grid-cols-2 gap-3">
                <div class="rounded-xl bg-brand-100 p-3">
                  <dt class="text-sm font-medium text-brand-950">Tasa de compra</dt>
                  <dd class="mt-2 text-2xl font-semibold tabular-nums text-brand-950">
                    S/ {{ formatRate(rate.compra) }}
                  </dd>
                </div>
                <div class="rounded-xl bg-positive-100 p-3">
                  <dt class="text-sm font-medium text-positive-700">Tasa de venta</dt>
                  <dd class="mt-2 text-2xl font-semibold tabular-nums text-positive-700">
                    S/ {{ formatRate(rate.venta) }}
                  </dd>
                </div>
              </dl>
              <div
                class="mt-4 flex items-start gap-2 border-t border-line pt-4 text-xs leading-5 text-muted-text"
              >
                <Clock3 :size="15" class="mt-0.5 shrink-0" aria-hidden="true" />
                <span
                  >Fuente {{ rate.origen }} · actualizada
                  {{ formatLimaDate(rate.fetchedAt) }}</span
                >
              </div>
            </template>
            <p v-else class="text-sm leading-6 text-muted-text" role="status">
              {{ rateError || 'Todavía no hay una cotización disponible.' }}
            </p>
          </UiCardContent>
        </UiCard>
      </aside>
    </div>
  </div>
</template>
