<script setup lang="ts">
import { ArrowRight, LoaderCircle } from '@lucide/vue';

defineProps<{
  title: string;
  description: string;
  submitLabel: string;
  pendingLabel: string;
  pending: boolean;
  error?: string;
  notice?: string;
}>();
defineEmits<{ submit: [] }>();
const ready = ref(false);
onMounted(() => {
  ready.value = true;
});
</script>

<template>
  <section aria-labelledby="auth-title">
    <h1
      id="auth-title"
      class="text-4xl font-semibold tracking-tight text-brand-950 sm:text-[2.75rem]"
    >
      {{ title }}
    </h1>
    <p class="mt-3 text-base leading-6 text-muted-text">{{ description }}</p>
    <p
      v-if="notice"
      class="mt-5 rounded-lg bg-positive-100 p-3 text-sm text-positive-700"
      role="status"
    >
      {{ notice }}
    </p>
    <form
      class="mt-8 grid gap-5"
      method="post"
      novalidate
      :aria-busy="pending"
      @submit.prevent="$emit('submit')"
    >
      <fieldset :disabled="pending || !ready" class="grid gap-5">
        <slot />
      </fieldset>
      <p
        v-if="error"
        class="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800"
        role="alert"
      >
        {{ error }}
      </p>
      <UiButton
        type="submit"
        class="mt-1 h-12 w-full rounded-xl"
        :disabled="pending || !ready"
      >
        {{ pending ? pendingLabel : submitLabel }}
        <LoaderCircle v-if="pending" :size="17" class="animate-spin" aria-hidden="true" />
        <ArrowRight v-else :size="17" aria-hidden="true" />
      </UiButton>
    </form>
    <p class="mt-7 border-t border-line pt-5 text-center text-sm text-muted-text">
      <slot name="footer" />
    </p>
  </section>
</template>
