import type {
  CreateTransactionInput,
  Transaction,
  TransactionDetail,
  TransactionFilters,
  ExchangeRate,
  HistoryPage,
} from '../types/exchange';

export function useApi() {
  const auth = useAuthStore();

  async function get<T>(path: string): Promise<T> {
    return recoverUnauthorized($fetch<T>(path));
  }

  async function post<T>(path: string, body: unknown): Promise<T> {
    return recoverUnauthorized(
      $fetch<T>(path, { method: 'POST', body: JSON.stringify(body) }),
    );
  }

  function getLatestRate() {
    return get<ExchangeRate>('/api/exchange-rates/latest');
  }

  function getTransaction(id: string) {
    return get<TransactionDetail>(`/api/transactions/${encodeURIComponent(id)}`);
  }

  function createTransaction(input: CreateTransactionInput) {
    return post<Transaction>('/api/transactions', input);
  }

  function getHistory(filters: TransactionFilters, page = 1, limit = 20) {
    const query = new URLSearchParams({
      startDate: filters.startDate,
      endDate: filters.endDate,
      page: String(page),
      limit: String(limit),
    });
    if (filters.userId) query.set('userId', filters.userId);
    return get<HistoryPage>(`/api/transactions/history?${query.toString()}`);
  }

  async function recoverUnauthorized<T>(request: Promise<T>): Promise<T> {
    try {
      return await request;
    } catch (error) {
      if (getStatusCode(error) === 401) {
        auth.authenticated = false;
        auth.checked = false;
        auth.user = null;
        auth.role = null;
        await navigateTo('/login');
      }
      throw error;
    }
  }

  return { getLatestRate, createTransaction, getHistory, getTransaction };
}

function getStatusCode(error: unknown): number | undefined {
  if (typeof error !== 'object' || error === null || !('statusCode' in error)) {
    return undefined;
  }
  return typeof error.statusCode === 'number' ? error.statusCode : undefined;
}
