<script setup lang="ts">
import { toTypedSchema } from '@vee-validate/zod';
import { useForm } from 'vee-validate';
import { Clock3, Search, RotateCcw } from '@lucide/vue';
import { z } from 'zod';
import type { UserOption } from '~/types/admin';
import type { Transaction, TransactionFilters } from '../types/exchange';
import { formatLimaDate, formatMoney, formatRate, todayInLima } from '../utils/money';

useHead({ title: 'Operaciones | Kambista' });

const api = useApi();
const auth = useAuthStore();
const isAdmin = computed(() => auth.role === 'admin');
const selectedUser = ref<UserOption | null>(null);
const transactions = ref<Transaction[]>([]);
const page = ref(1);
const pages = ref(0);
const total = ref(0);
const appliedFilters = ref<TransactionFilters | null>(null);
const loading = ref(false);
const searched = ref(false);
const serverError = ref('');
const today = todayInLima();
const firstDay = new Date(today + 'T00:00:00Z');
firstDay.setUTCDate(firstDay.getUTCDate() - 29);
const schema = toTypedSchema(
  z
    .object({
      startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Selecciona una fecha válida.'),
      endDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Selecciona una fecha válida.'),
    })
    .superRefine((filters, context) => {
      if (filters.startDate > filters.endDate) {
        context.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['endDate'],
          message: 'La fecha final debe ser igual o posterior a la inicial.',
        });
      }
    }),
);
const { defineField, errors, handleSubmit, isSubmitting, resetForm } = useForm({
  validationSchema: schema,
  initialValues: {
    startDate: firstDay.toISOString().slice(0, 10),
    endDate: today,
  },
});
const [startDate] = defineField('startDate');
const [endDate] = defineField('endDate');

const submit = handleSubmit(async (filters) => {
  appliedFilters.value = {
    startDate: filters.startDate,
    endDate: filters.endDate,
    userId: isAdmin.value ? selectedUser.value?.id : undefined,
  };
  await loadPage(1);
});

async function loadPage(nextPage: number) {
  if (!appliedFilters.value || loading.value) return;
  loading.value = true;
  searched.value = true;
  serverError.value = '';
  try {
    const result = await api.getHistory(appliedFilters.value, nextPage);
    transactions.value = result.items;
    page.value = result.page;
    pages.value = result.pages;
    total.value = result.total;
  } catch (error) {
    transactions.value = [];
    serverError.value = getApiErrorMessage(
      error,
      'No pudimos cargar las operaciones. Inténtalo de nuevo.',
    );
  } finally {
    loading.value = false;
  }
}

onMounted(() => submit());

async function clearFilters() {
  selectedUser.value = null;
  resetForm();
  await nextTick();
  await submit();
}
</script>

<template>
  <div class="space-y-7">
    <section>
      <p class="text-sm font-medium text-brand-700">Tu actividad</p>
      <h1 class="mt-2 text-3xl font-semibold tracking-tight text-brand-950 sm:text-4xl">
        Operaciones
      </h1>
      <p class="mt-3 max-w-xl text-sm leading-6 text-muted-text sm:text-base">
        Revisa cada cambio y la cotización que se aplicó al confirmarlo.
      </p>
    </section>

    <UiCard class="border-line shadow-none">
      <UiCardContent class="p-4 sm:p-5">
        <form
          class="grid gap-4 sm:grid-cols-2 lg:items-end"
          :class="
            isAdmin ? 'lg:grid-cols-[1fr_1fr_1.2fr_auto]' : 'lg:grid-cols-[1fr_1fr_auto]'
          "
          novalidate
          @submit.prevent="submit"
        >
          <DatePicker
            id="startDate"
            v-model="startDate"
            label="Desde"
            :error="errors.startDate"
          />
          <DatePicker
            id="endDate"
            v-model="endDate"
            label="Hasta"
            :min="startDate"
            :error="errors.endDate"
          />

          <div v-if="isAdmin">
            <AdminUserPicker
              v-model="selectedUser"
              label="Consultar usuario"
              :disabled="loading"
            />
            <p class="mt-2 text-xs text-slate-600">
              Sin seleccionar una persona se muestran tus operaciones.
            </p>
          </div>

          <div class="flex flex-wrap gap-2 sm:col-span-2 lg:col-span-1">
            <UiButton
              class="h-11 flex-1 lg:flex-none"
              type="submit"
              :disabled="isSubmitting || loading"
            >
              <Search :size="16" aria-hidden="true" />
              {{ loading ? 'Buscando…' : 'Buscar' }}
            </UiButton>
            <UiButton
              class="h-11 flex-1 lg:flex-none"
              type="button"
              variant="outline"
              :disabled="isSubmitting || loading"
              @click="clearFilters"
            >
              <RotateCcw :size="15" aria-hidden="true" />
              Limpiar filtros
            </UiButton>
          </div>
        </form>
        <p class="mt-4 text-xs leading-5 text-muted-text">
          Al abrir esta página se consultan los últimos 30 días. Las fechas incluyen ambos
          extremos y se interpretan en hora de Perú.
        </p>
      </UiCardContent>
    </UiCard>

    <p
      v-if="serverError"
      class="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
      role="alert"
    >
      {{ serverError }}
    </p>

    <UiCard v-else class="overflow-hidden border-line shadow-none">
      <UiCardHeader class="flex flex-row items-center justify-between px-5 py-4 sm:px-6">
        <div>
          <UiCardTitle class="text-lg text-brand-950">Detalle de operaciones</UiCardTitle>
          <UiCardDescription class="mt-1">{{
            loading || !searched
              ? 'Consultando operaciones…'
              : total === 1
                ? '1 operación'
                : `${total} operaciones`
          }}</UiCardDescription>
        </div>
        <Clock3 :size="18" class="text-muted-text" aria-hidden="true" />
      </UiCardHeader>

      <div
        v-if="loading"
        class="space-y-3 px-5 pb-6 sm:px-6"
        role="status"
        aria-live="polite"
      >
        <span class="sr-only">Cargando operaciones</span>
        <UiSkeleton class="h-12 w-full" />
        <UiSkeleton class="h-12 w-full" />
        <UiSkeleton class="h-12 w-full" />
      </div>

      <div v-else-if="transactions.length" class="border-t border-line">
        <div class="hidden overflow-x-auto md:block">
          <UiTable>
            <caption class="sr-only">
              Operaciones de cambio encontradas
            </caption>
            <UiTableHeader>
              <UiTableRow>
                <UiTableHead>Fecha</UiTableHead>
                <UiTableHead>Operación</UiTableHead>
                <UiTableHead class="text-right">Entregaste</UiTableHead>
                <UiTableHead class="text-right">Recibiste</UiTableHead>
                <UiTableHead class="text-right">Tasa aplicada</UiTableHead>
                <UiTableHead><span class="sr-only">Detalle</span></UiTableHead>
              </UiTableRow>
            </UiTableHeader>
            <UiTableBody>
              <UiTableRow v-for="item in transactions" :key="item.id">
                <UiTableCell class="whitespace-nowrap text-muted-text">{{
                  formatLimaDate(item.fecha)
                }}</UiTableCell>
                <UiTableCell class="font-medium text-brand-950"
                  >{{ item.monedaOrigen }} <span class="text-muted-text">→</span>
                  {{ item.monedaDestino }}</UiTableCell
                >
                <UiTableCell class="text-right font-medium tabular-nums">{{
                  formatMoney(item.monto, item.monedaOrigen)
                }}</UiTableCell>
                <UiTableCell
                  class="text-right font-semibold tabular-nums text-positive-700"
                  >{{ formatMoney(item.montoCambiado, item.monedaDestino) }}</UiTableCell
                >
                <UiTableCell class="text-right tabular-nums text-muted-text">{{
                  formatRate(item.tipoCambio)
                }}</UiTableCell>
                <UiTableCell
                  ><NuxtLink
                    :to="`/operations/${item.id}`"
                    class="inline-flex min-h-11 items-center rounded-lg px-2 font-medium text-brand-700 hover:bg-brand-100"
                    >Ver detalle<span class="sr-only"> de {{ item.id }}</span></NuxtLink
                  ></UiTableCell
                >
              </UiTableRow>
            </UiTableBody>
          </UiTable>
        </div>

        <ul class="divide-y divide-line md:hidden" aria-label="Operaciones">
          <li v-for="item in transactions" :key="item.id" class="space-y-3 p-4">
            <div class="flex items-center justify-between gap-3">
              <span class="font-medium text-brand-950"
                >{{ item.monedaOrigen }} <span class="text-muted-text">→</span>
                {{ item.monedaDestino }}</span
              >
              <span class="text-xs text-muted-text">{{
                formatLimaDate(item.fecha)
              }}</span>
            </div>
            <div class="grid grid-cols-2 gap-3 text-sm">
              <div>
                <p class="text-xs text-muted-text">Entregaste</p>
                <p class="mt-1 font-medium tabular-nums">
                  {{ formatMoney(item.monto, item.monedaOrigen) }}
                </p>
              </div>
              <div class="text-right">
                <p class="text-xs text-muted-text">Recibiste</p>
                <p class="mt-1 font-semibold tabular-nums text-positive-700">
                  {{ formatMoney(item.montoCambiado, item.monedaDestino) }}
                </p>
              </div>
            </div>
            <p class="text-xs text-muted-text">
              Tasa aplicada:
              <span class="tabular-nums">{{ formatRate(item.tipoCambio) }}</span>
            </p>
            <NuxtLink
              :to="`/operations/${item.id}`"
              class="inline-flex min-h-11 items-center rounded-lg px-2 text-sm font-medium text-brand-700 hover:bg-brand-100"
              >Ver detalle<span class="sr-only"> de {{ item.id }}</span></NuxtLink
            >
          </li>
        </ul>
        <HistoryPagination
          :page="page"
          :pages="pages"
          :total="total"
          :loading="loading"
          @change="loadPage"
        />
      </div>

      <div
        v-else-if="searched"
        class="border-t border-line px-5 py-12 text-center sm:px-6"
      >
        <span
          class="mx-auto grid size-12 place-items-center rounded-2xl bg-brand-100 text-brand-700"
        >
          <Clock3 :size="20" aria-hidden="true" />
        </span>
        <h2 class="mt-4 font-semibold text-brand-950">
          No hay operaciones en este rango
        </h2>
        <p class="mx-auto mt-1 max-w-sm text-sm leading-6 text-muted-text">
          Solo aparecen cambios confirmados. Amplía las fechas o realiza tu primer cambio.
        </p>
        <UiButton as-child variant="outline" class="mt-4 min-h-10">
          <NuxtLink to="/">Ir a cambiar divisas</NuxtLink>
        </UiButton>
      </div>
    </UiCard>
  </div>
</template>
