<script setup lang="ts">
import { toTypedSchema } from '@vee-validate/zod';
import { useForm } from 'vee-validate';
import { z } from 'zod';

definePageMeta({ layout: 'auth' });
useHead({ title: 'Iniciar sesión | Kambista' });

const auth = useAuthStore();
const route = useRoute();
const serverError = ref('');
const schema = toTypedSchema(
  z.object({
    email: z.string().trim().email('Ingresa un correo válido.').max(254),
    password: z.string().min(1, 'Ingresa tu contraseña.').max(72),
  }),
);
const { defineField, errors, handleSubmit, isSubmitting } = useForm({
  validationSchema: schema,
  initialValues: { email: '', password: '' },
});
const [email, emailAttrs] = defineField('email');
const [password, passwordAttrs] = defineField('password');

const submit = handleSubmit(async (values) => {
  serverError.value = '';
  try {
    await auth.login(values);
    await navigateTo('/');
  } catch (error) {
    serverError.value = getApiErrorMessage(
      error,
      'No pudimos iniciar sesión. Inténtalo de nuevo.',
    );
  }
});
</script>

<template>
  <AuthForm
    title="Inicia sesión"
    description="Ingresa a tu cuenta para cambiar divisas."
    submit-label="Iniciar sesión"
    pending-label="Iniciando sesión…"
    :pending="isSubmitting"
    :error="serverError"
    :notice="
      route.query.registro === 'ok'
        ? 'Tu cuenta quedó creada. Ya puedes iniciar sesión.'
        : undefined
    "
    @submit="submit"
  >
    <AuthField
      id="email"
      v-model="email"
      label="Correo electrónico"
      v-bind="emailAttrs"
      type="email"
      autocomplete="email"
      inputmode="email"
      placeholder="nombre@correo.com"
      :error="errors.email"
    />
    <AuthField
      id="password"
      v-model="password"
      label="Contraseña"
      v-bind="passwordAttrs"
      type="password"
      autocomplete="current-password"
      :error="errors.password"
    />
    <template #footer>
      ¿Aún no tienes cuenta?
      <NuxtLink
        to="/register"
        class="font-semibold text-brand-700 underline underline-offset-4"
        >Crea una cuenta</NuxtLink
      >
    </template>
  </AuthForm>
</template>
