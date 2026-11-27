<script setup lang="ts">
import { Search, X } from '@lucide/vue';
import type { UserOption } from '~/types/admin';

const props = withDefaults(defineProps<{ label?: string; disabled?: boolean }>(), {
  label: 'Usuario',
  disabled: false,
});
const selected = defineModel<UserOption | null>({ default: null });
const query = ref('');
const results = ref<UserOption[]>([]);
const loading = ref(false);
const error = ref('');
let sequence = 0;
let timer: ReturnType<typeof setTimeout> | undefined;

watch(query, () => {
  clearTimeout(timer);
  const current = ++sequence;
  results.value = [];
  error.value = '';
  loading.value = false;
  const search = query.value.trim();
  if (search.length < 2 || selected.value) return;
  loading.value = true;
  timer = setTimeout(async () => {
    try {
      const users = await $fetch<UserOption[]>('/api/admin/users', { query: { search } });
      if (current === sequence) results.value = users;
    } catch (cause) {
      if (current === sequence)
        error.value = getApiErrorMessage(cause, 'No pudimos buscar usuarios.');
    } finally {
      if (current === sequence) loading.value = false;
    }
  }, 250);
});
watch(selected, (value) => {
  if (!value) query.value = '';
});
onBeforeUnmount(() => {
  clearTimeout(timer);
  sequence++;
});

function choose(user: UserOption) {
  selected.value = user;
  query.value = '';
  results.value = [];
}
</script>

<template>
  <div class="space-y-2">
    <UiLabel id="user-search-label" for="user-search">{{ props.label }}</UiLabel>
    <div
      v-if="selected"
      id="user-search"
      class="selection"
      role="group"
      aria-labelledby="user-search-label"
    >
      <div class="min-w-0">
        <p class="truncate text-sm font-medium">{{ selected.nombre }}</p>
        <p class="truncate text-xs text-slate-600">{{ selected.email }}</p>
      </div>
      <UiButton
        type="button"
        variant="ghost"
        class="size-10 shrink-0"
        :disabled="disabled"
        aria-label="Quitar usuario seleccionado"
        @click="selected = null"
        ><X :size="16"
      /></UiButton>
    </div>
    <div v-else class="relative">
      <Search
        :size="16"
        class="pointer-events-none absolute left-3 top-3.5 text-muted-text"
        aria-hidden="true"
      />
      <UiInput
        id="user-search"
        v-model="query"
        class="h-11 pl-9"
        placeholder="Nombre o correo electrónico"
        :disabled="disabled"
        maxlength="80"
        autocomplete="off"
        aria-describedby="user-search-help"
      />
    </div>
    <p id="user-search-help" class="text-xs text-slate-600">
      Escribe al menos dos caracteres para buscar.
    </p>
    <div aria-live="polite" class="text-sm">
      <p v-if="loading" class="text-slate-600">Buscando usuarios…</p>
      <p v-else-if="error" role="alert" class="text-destructive">{{ error }}</p>
      <ul
        v-else-if="results.length"
        class="max-h-56 overflow-y-auto rounded-xl border border-line bg-white"
        aria-label="Usuarios encontrados"
      >
        <li v-for="user in results" :key="user.id">
          <button
            type="button"
            class="block w-full cursor-pointer px-3 py-3 text-left hover:bg-brand-100 focus-visible:bg-brand-100"
            @click="choose(user)"
          >
            <span class="block font-medium">{{ user.nombre }}</span><span
              class="block break-all text-xs text-slate-600"
              >{{ user.email }}</span
            >
          </button>
        </li>
      </ul>
      <p v-else-if="query.trim().length >= 2 && !selected" class="text-slate-600">
        No encontramos usuarios.
      </p>
    </div>
  </div>
</template>

<style scoped>
.selection {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  min-height: 2.75rem;
  padding: 0.25rem 0.5rem 0.25rem 0.85rem;
  border: 1px solid var(--input);
  border-radius: 0.75rem;
  background: white;
}
</style>
