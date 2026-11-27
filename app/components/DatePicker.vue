<script setup lang="ts">
import { parseDate, today, type DateValue } from '@internationalized/date';
import { CalendarDays, ChevronDown, ChevronLeft, ChevronRight } from '@lucide/vue';
import {
  CalendarRoot,
  CalendarHeader,
  CalendarHeading,
  CalendarPrev,
  CalendarNext,
  CalendarGrid,
  CalendarGridHead,
  CalendarGridBody,
  CalendarGridRow,
  CalendarHeadCell,
  CalendarCell,
  CalendarCellTrigger,
  PopoverRoot,
  PopoverTrigger,
  PopoverContent,
  PopoverPortal,
} from 'reka-ui';

const props = defineProps<{ id: string; label: string; error?: string; min?: string }>();
const value = defineModel<string>();
const open = ref(false);
const selected = computed(() => (value.value ? parseDate(value.value) : undefined));
const minimum = computed(() => (props.min ? parseDate(props.min) : undefined));
const formatter = new Intl.DateTimeFormat('es-PE', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
});
const display = computed(() =>
  selected.value ? formatter.format(selected.value.toDate('UTC')) : 'Seleccionar fecha',
);
const limaToday = () => today('America/Lima');
const visibleDate = shallowRef<DateValue>(selected.value ?? limaToday());
const months = Array.from({ length: 12 }, (_, index) => ({
  value: index + 1,
  label: new Intl.DateTimeFormat('es-PE', { month: 'long', timeZone: 'UTC' }).format(
    new Date(Date.UTC(2000, index, 1)),
  ),
}));

watch(open, (isOpen) => {
  if (isOpen) visibleDate.value = selected.value ?? limaToday();
});

function changeMonth(event: Event) {
  visibleDate.value = visibleDate.value.set({
    month: Number((event.target as HTMLSelectElement).value),
    day: 1,
  });
}

function changeYear(event: Event) {
  const input = event.target as HTMLInputElement;
  const year = Number(input.value);
  if (!Number.isInteger(year) || year < 1 || year > 9999) {
    input.value = String(visibleDate.value.year);
    return;
  }
  visibleDate.value = visibleDate.value.set({ year, day: 1 });
}

function choose(day: DateValue | undefined) {
  if (!day) return;
  value.value = day.toString();
  open.value = false;
}
</script>

<template>
  <div class="grid gap-2">
    <UiLabel :id="id + '-label'" :for="id">{{ label }}</UiLabel>
    <PopoverRoot v-model:open="open">
      <PopoverTrigger
        :id="id"
        type="button"
        class="trigger"
        :aria-labelledby="id + '-label ' + id + '-value'"
        :aria-invalid="Boolean(error)"
        :aria-describedby="error ? id + '-error' : undefined"
      >
        <CalendarDays :size="17" aria-hidden="true" />
        <span :id="id + '-value'">{{ display }}</span>
        <ChevronDown :size="15" class="ml-auto" aria-hidden="true" />
      </PopoverTrigger>
      <PopoverPortal>
        <PopoverContent
          align="start"
          :side-offset="6"
          :collision-padding="8"
          :class="$style.picker"
          :aria-label="'Seleccionar fecha: ' + label"
          @open-auto-focus.prevent
        >
          <CalendarRoot
            v-slot="{ grid, weekDays }"
            v-model:placeholder="visibleDate"
            :model-value="selected"
            :min-value="minimum"
            locale="es-PE"
            :week-starts-on="1"
            weekday-format="short"
            fixed-weeks
            prevent-deselect
            initial-focus
            @update:model-value="choose"
          >
            <CalendarHeader class="flex items-center justify-between gap-2">
              <CalendarPrev type="button" class="month-nav" aria-label="Mes anterior"
                ><ChevronLeft :size="17"
              /></CalendarPrev>
              <div class="month-controls">
                <select aria-label="Mes" :value="visibleDate.month" @change="changeMonth">
                  <option v-for="month in months" :key="month.value" :value="month.value">
                    {{ month.label }}
                  </option>
                </select>
                <input
                  aria-label="Año"
                  type="number"
                  inputmode="numeric"
                  min="1"
                  max="9999"
                  :value="visibleDate.year"
                  @change="changeYear"
                />
              </div>
              <CalendarHeading class="sr-only" aria-live="polite" />
              <CalendarNext type="button" class="month-nav" aria-label="Mes siguiente"
                ><ChevronRight :size="17"
              /></CalendarNext>
            </CalendarHeader>
            <CalendarGrid
              v-for="month in grid"
              :key="month.value.toString()"
              class="mt-2 w-full table-fixed text-center"
            >
              <CalendarGridHead
                ><CalendarGridRow
                  ><CalendarHeadCell
                    v-for="name in weekDays"
                    :key="name"
                    class="h-8 text-xs font-medium text-slate-600"
                    >{{ name }}</CalendarHeadCell
                  ></CalendarGridRow
                ></CalendarGridHead
              >
              <CalendarGridBody>
                <CalendarGridRow v-for="week in month.rows" :key="week[0]!.toString()">
                  <CalendarCell
                    v-for="day in week"
                    :key="day.toString()"
                    :date="day"
                    class="p-0"
                  >
                    <CalendarCellTrigger :day="day" :month="month.value" class="day" />
                  </CalendarCell>
                </CalendarGridRow>
              </CalendarGridBody>
            </CalendarGrid>
          </CalendarRoot>
          <div class="mt-2 border-t border-line pt-2">
            <UiButton
              type="button"
              variant="ghost"
              size="sm"
              :disabled="minimum && limaToday().compare(minimum) < 0"
              @click="choose(limaToday())"
              >Hoy</UiButton
            >
          </div>
        </PopoverContent>
      </PopoverPortal>
    </PopoverRoot>
    <p v-if="error" :id="id + '-error'" class="text-sm text-destructive" role="alert">
      {{ error }}
    </p>
  </div>
</template>

<style scoped>
.trigger {
  display: flex;
  align-items: center;
  gap: 0.65rem;
  min-height: 2.75rem;
  padding: 0 0.85rem;
  border: 1px solid var(--input);
  border-radius: 0.75rem;
  background: white;
  color: var(--ink);
  cursor: pointer;
  font-variant-numeric: tabular-nums;
}
.trigger:hover,
.trigger[data-state='open'] {
  border-color: var(--brand-700);
}
.trigger[aria-invalid='true'] {
  border-color: var(--destructive);
}

.month-nav,
.day {
  display: grid;
  place-items: center;
  cursor: pointer;
  border-radius: 0.55rem;
}
.month-nav {
  width: 2.25rem;
  height: 2.25rem;
  color: var(--brand-700);
}
.month-controls {
  display: flex;
  align-items: center;
  gap: 0.35rem;
  min-width: 0;
}
.month-controls select,
.month-controls input {
  min-width: 0;
  height: 2.25rem;
  border: 1px solid var(--line);
  border-radius: 0.5rem;
  background: var(--card);
  color: var(--brand-950);
  font-size: 0.85rem;
  font-weight: 600;
  padding: 0 0.4rem;
}
.month-controls select {
  width: 7.5rem;
  cursor: pointer;
}
.month-controls input {
  width: 4.6rem;
  font-variant-numeric: tabular-nums;
}
.month-controls select:hover,
.month-controls input:hover {
  border-color: var(--brand-700);
}
.day {
  min-height: 2.4rem;
  font-size: 0.9rem;
  font-variant-numeric: tabular-nums;
  color: var(--ink);
}
.day:hover,
.month-nav:hover {
  background: var(--brand-100);
}
.day[data-selected] {
  color: white;
  background: var(--brand-950);
  font-weight: 650;
}
.day[data-today] {
  text-decoration: underline;
  text-underline-offset: 0.25em;
}
.day[data-disabled],
.month-nav:disabled {
  opacity: 0.35;
  cursor: default;
}
.day:focus-visible {
  outline: 2px solid var(--brand-700);
  outline-offset: -2px;
}
</style>

<style module>
.picker {
  z-index: 50;
  width: min(19.5rem, calc(100vw - 1rem));
  padding: 0.75rem;
  background: var(--card);
  border: 1px solid var(--border);
  border-radius: 1rem;
  box-shadow: 0 0.75rem 2rem #102b4624;
  max-height: var(--reka-popover-content-available-height);
  overflow-y: auto;
}
</style>
