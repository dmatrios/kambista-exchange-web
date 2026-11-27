export type Currency = 'USD' | 'PEN';

export interface ExchangeRate {
  id: string;
  compra: string;
  venta: string;
  origen: string;
  moneda: Currency;
  fecha: string;
  fetchedAt: string;
}

export interface CreateTransactionInput {
  monedaOrigen: Currency;
  monedaDestino: Currency;
  monto: number;
}

export interface Transaction {
  id: string;
  monedaOrigen: Currency;
  monedaDestino: Currency;
  monto: number;
  montoCambiado: number;
  tipoCambio: number;
  fecha: string;
}

export interface TransactionFilters {
  startDate: string;
  endDate: string;
  userId?: string;
}

export interface HistoryPage {
  items: Transaction[];
  total: number;
  page: number;
  limit: number;
  pages: number;
}

export interface TransactionDetail extends Transaction {
  compra: number;
  venta: number;
  origenTipoCambio: string;
  fechaTipoCambio: string;
}
