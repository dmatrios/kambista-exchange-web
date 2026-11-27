<script setup lang="ts">
import { Check, X } from '@lucide/vue';
import {
  DialogRoot,
  DialogPortal,
  DialogOverlay,
  DialogContent,
  DialogTitle,
  DialogDescription,
  DialogClose,
} from 'reka-ui';
import type { Transaction } from '~/types/exchange';

defineProps<{ transaction: Transaction | null }>();
defineEmits<{ closed: [] }>();
const open = defineModel<boolean>('open', { default: false });
</script>

<template>
  <DialogRoot v-model:open="open">
    <DialogPortal>
      <DialogOverlay :class="$style['receipt-overlay']" />
      <DialogContent
        :class="$style['receipt']"
        @close-auto-focus.prevent="$emit('closed')"
      >
        <DialogClose :class="$style['close']" aria-label="Cerrar comprobante"
          ><X :size="20"
        /></DialogClose>
        <div :class="$style['check']" aria-hidden="true"><Check :size="26" /></div>
        <DialogTitle class="mt-4 text-2xl font-semibold tracking-tight text-brand-950"
          >Operación confirmada</DialogTitle
        >
        <DialogDescription class="mt-2 text-sm text-slate-600"
          >El cambio quedó guardado en tus operaciones.</DialogDescription
        >
        <ExchangeOperationSummary
          v-if="transaction"
          class="mt-6"
          :transaction="transaction"
        />
        <div class="mt-6 grid gap-3 sm:grid-cols-2">
          <DialogClose as-child
            ><UiButton type="button" variant="outline" class="h-11"
              >Volver a cambiar</UiButton
            ></DialogClose
          >
          <UiButton as-child class="h-11"
            ><NuxtLink to="/history">Ver operaciones</NuxtLink></UiButton
          >
        </div>
      </DialogContent>
    </DialogPortal>
  </DialogRoot>
</template>

<style module>
.receipt-overlay {
  position: fixed;
  inset: 0;
  z-index: 60;
  background: #0d243775;
  backdrop-filter: blur(3px);
}
.receipt {
  position: fixed;
  z-index: 61;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: min(32rem, calc(100% - 2rem));
  max-height: calc(100svh - 2rem);
  overflow-y: auto;
  padding: clamp(1.25rem, 4vw, 2rem);
  border: 1px solid var(--line);
  border-radius: 1.5rem;
  background: var(--card);
  box-shadow: 0 2rem 5rem #07192740;
}
.close {
  position: absolute;
  top: 1rem;
  right: 1rem;
  display: grid;
  place-items: center;
  width: 2.75rem;
  height: 2.75rem;
  border-radius: 50%;
  cursor: pointer;
  color: var(--muted-text);
}
.close:hover {
  background: var(--muted);
  color: var(--ink);
}
.check {
  display: grid;
  place-items: center;
  width: 3rem;
  height: 3rem;
  border-radius: 50%;
  background: var(--positive-100);
  color: var(--positive-700);
}
</style>
