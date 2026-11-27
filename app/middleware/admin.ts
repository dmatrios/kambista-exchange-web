export default defineNuxtRouteMiddleware(() => {
  if (useAuthStore().role !== 'admin') return navigateTo('/history');
});
