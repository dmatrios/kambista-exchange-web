const publicRoutes = new Set(['/login', '/register']);

export default defineNuxtRouteMiddleware(async (to) => {
  const auth = useAuthStore();
  await auth.checkSession();

  if (!auth.authenticated && !publicRoutes.has(to.path)) {
    return navigateTo('/login');
  }

  if (auth.authenticated && publicRoutes.has(to.path)) {
    return navigateTo('/');
  }
});
