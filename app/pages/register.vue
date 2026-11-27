<script setup lang="ts">
import { toFormSchema } from '~/utils/form-schema';
import { useForm } from 'vee-validate';
import { z } from 'zod';

definePageMeta({ layout: 'auth' });
useHead({ title: 'Crear cuenta | Kambista' });

const auth = useAuthStore();
const serverError = ref('');
const schema = toFormSchema(
  z.object({
    nombre: z.string().trim().min(2, 'Escribe tu nombre.').max(100),
    email: z.string().trim().email('Ingresa un correo válido.').max(254),
    password: z
      .string()
      .min(8, 'Usa al menos 8 caracteres.')
      .refine(
        (value) => new TextEncoder().encode(value).length <= 72,
        'La contraseña supera el límite permitido.',
      ),
  }),
);
const { defineField, errors, handleSubmit, isSubmitting } = useForm({
  validationSchema: schema,
  initialValues: { nombre: '', email: '', password: '' },
});
const [nombre, nombreAttrs] = defineField('nombre');
const [email, emailAttrs] = defineField('email');
const [password, passwordAttrs] = defineField('password');

const submit = handleSubmit(async (values) => {
  serverError.value = '';
  try {
    await auth.register(values);
    await navigateTo('/login?registro=ok');
  } catch (error) {
    serverError.value = getApiErrorMessage(
      error,
      'No pudimos crear tu cuenta. Inténtalo de nuevo.',
    );
  }
});
</script>

<template>
  <AuthForm
    title="Crea tu cuenta"
    description="Regístrate para cambiar divisas y consultar tus operaciones."
    submit-label="Crear cuenta"
    pending-label="Creando tu cuenta…"
    :pending="isSubmitting"
    :error="serverError"
    @submit="submit"
  >
    <AuthField
      id="nombre"
      v-model="nombre"
      label="Nombre"
      v-bind="nombreAttrs"
      autocomplete="name"
      placeholder="Tu nombre"
      :error="errors.nombre"
    />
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
      autocomplete="new-password"
      :error="errors.password"
      hint="Usa al menos 8 caracteres."
    />
    <template #footer>
      ¿Ya tienes cuenta?
      <NuxtLink
        to="/login"
        class="font-semibold text-brand-700 underline underline-offset-4"
        >Inicia sesión</NuxtLink
      >
    </template>
  </AuthForm>
</template>
