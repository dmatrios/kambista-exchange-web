import type {
  AuthUser,
  LoginInput,
  RegisterResponse,
  RegisterInput,
} from '../types/auth';

export const useAuthStore = defineStore('auth', {
  state: () => ({
    authenticated: false,
    checked: false,
    user: null as AuthUser | null,
    role: null as AuthUser['rol'] | null,
  }),
  actions: {
    async checkSession() {
      if (this.checked) return;
      try {
        const request = useRequestFetch();
        const event = import.meta.server ? useRequestEvent() : undefined;
        const response = await request.raw<{
          authenticated: boolean;
          role?: AuthUser['rol'];
        }>('/api/auth/session');
        if (import.meta.server) {
          if (event) {
            for (const cookie of response.headers.getSetCookie())
              event.node.res.appendHeader('set-cookie', cookie);
          }
        }
        const session = response._data!;
        this.authenticated = session.authenticated;
        this.role = session.role ?? null;
      } catch {
        this.authenticated = false;
      } finally {
        this.checked = true;
      }
    },
    async login(input: LoginInput) {
      const response = await $fetch<{ usuario: AuthUser }>('/api/auth/login', {
        method: 'POST',
        body: input,
      });
      this.user = response.usuario;
      this.role = response.usuario.rol;
      this.authenticated = true;
      this.checked = true;
    },
    async register(input: RegisterInput) {
      await $fetch<RegisterResponse>('/api/auth/register', {
        method: 'POST',
        body: input,
      });
    },
    async logout() {
      try {
        await $fetch('/api/auth/logout', { method: 'POST' });
      } finally {
        this.user = null;
        this.role = null;
        this.authenticated = false;
        this.checked = true;
      }
    },
  },
});
