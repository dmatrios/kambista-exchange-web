import type { AdminTransaction } from '~/types/admin';

export function useAdminActivity(userId: Ref<string | undefined>) {
  const transactions = ref<AdminTransaction[]>([]);
  const loading = ref(false);
  const error = ref('');
  const connected = ref(false);
  const auth = useAuthStore();
  let source: EventSource | undefined;
  let queued = false;
  let disposed = false;

  async function refresh() {
    if (disposed) return;
    if (loading.value) {
      queued = true;
      return;
    }
    loading.value = true;
    error.value = '';
    const requestedUser = userId.value;
    try {
      const result = await $fetch<AdminTransaction[]>('/api/admin/transactions', {
        query: requestedUser ? { userId: requestedUser } : {},
      });
      if (!disposed && requestedUser === userId.value) transactions.value = result;
    } catch (cause) {
      if (!disposed)
        error.value = getApiErrorMessage(cause, 'No pudimos cargar la actividad.');
    } finally {
      loading.value = false;
      if (queued && !disposed) {
        queued = false;
        void refresh();
      }
    }
  }

  onMounted(() => {
    void refresh();
    source = new EventSource('/api/admin/transactions/events');
    source.addEventListener('ready', () => {
      connected.value = true;
      void refresh();
    });
    source.addEventListener('transaction', () => {
      void refresh();
    });
    source.onerror = async () => {
      if (disposed) return;
      connected.value = false;
      try {
        const session = await $fetch<{ authenticated: boolean; role?: string }>(
          '/api/auth/session',
        );
        if (disposed) return;
        if (!session.authenticated || session.role !== 'admin') {
          source?.close();
          await auth.logout();
          await navigateTo('/login');
        }
      } catch {
        /* EventSource reintenta al recuperar la conexión. */
      }
    };
  });
  watch(userId, () => {
    transactions.value = [];
    void refresh();
  });
  onBeforeUnmount(() => {
    disposed = true;
    source?.close();
  });

  return { transactions, loading, error, connected, refresh };
}
