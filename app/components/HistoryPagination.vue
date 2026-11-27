<script setup lang="ts">
import { ChevronLeft, ChevronRight } from '@lucide/vue';
defineProps<{ page: number; pages: number; total: number; loading: boolean }>();
const emit = defineEmits<{ change: [page: number] }>();
</script>

<template>
  <nav
    v-if="pages > 1"
    class="flex flex-wrap items-center justify-between gap-3 border-t border-line p-4"
    aria-label="Paginación de operaciones"
  >
    <p class="text-sm text-muted-text" aria-live="polite">
      Página {{ page }} de {{ pages }} · {{ total }} operaciones
    </p>
    <div class="flex gap-2">
      <UiButton
        type="button"
        variant="outline"
        :disabled="loading || page <= 1"
        @click="emit('change', page - 1)"
      >
        <ChevronLeft :size="16" aria-hidden="true" /> Anterior
      </UiButton>
      <UiButton
        type="button"
        variant="outline"
        :disabled="loading || page >= pages"
        @click="emit('change', page + 1)"
      >
        Siguiente <ChevronRight :size="16" aria-hidden="true" />
      </UiButton>
    </div>
  </nav>
</template>
