<script setup lang="ts">
import { Eye, EyeOff } from '@lucide/vue';

defineOptions({ inheritAttrs: false });
const props = withDefaults(
  defineProps<{
    id: string;
    label: string;
    type?: 'text' | 'email' | 'password';
    error?: string;
    hint?: string;
  }>(),
  { type: 'text', error: '', hint: '' },
);
const value = defineModel<string>();
const revealed = ref(false);
const inputType = computed(() =>
  props.type === 'password' && revealed.value ? 'text' : props.type,
);
</script>

<template>
  <div class="grid gap-2">
    <UiLabel :for="id">{{ label }}</UiLabel>
    <div class="relative">
      <UiInput
        :id="id"
        v-model="value"
        v-bind="$attrs"
        :name="id"
        :type="inputType"
        class="h-12 rounded-xl bg-white px-3.5"
        :class="{ 'pr-14': type === 'password' }"
        :aria-invalid="Boolean(error)"
        :aria-describedby="error || hint ? id + '-message' : undefined"
      />
      <button
        v-if="type === 'password'"
        type="button"
        class="absolute inset-y-0 right-1 my-auto grid size-11 place-items-center rounded-lg text-brand-700 hover:bg-brand-100"
        :aria-label="revealed ? 'Ocultar contraseña' : 'Mostrar contraseña'"
        :aria-controls="id"
        @click="revealed = !revealed"
      >
        <component :is="revealed ? EyeOff : Eye" :size="18" aria-hidden="true" />
      </button>
    </div>
    <p v-if="error" :id="id + '-message'" role="alert" class="text-sm text-destructive">
      {{ error }}
    </p>
    <p v-else-if="hint" :id="id + '-message'" class="text-sm text-muted-text">
      {{ hint }}
    </p>
  </div>
</template>
