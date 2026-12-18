export type ReceivableStatus = 'UNPAID' | 'PARTIAL' | 'PAID' | 'VOID';
export type ReceivablePaymentMethod = 'CASH' | 'TRANSFER' | 'QRIS' | 'DEBIT' | 'PARTIAL';

/**
 * Ringkasan piutang yang ikut dikirim pada resource pengiriman, titip tabung,
 * dan pending titip/kirim di dashboard.
 */
export interface ReceivableSnapshot {
  id: number;
  invoice_number?: string;
  status: string;
  total_amount: number;
  paid_amount: number;
  remaining_amount: number;
}

/**
 * Objek pembayaran opsional yang dapat dikirim bersama pemenuhan pengiriman
 * atau pengambilan titip tabung agar pelunasan dicatat secara atomik.
 */
export interface FulfillmentPayment {
  amount: number;
  payment_method_id?: number | null;
  payment_method?: string;
}

export interface ReceivableItem {
  id: number;
  receivable_id: number;
  item_id: number;
  quantity: number;
  price?: number;
  amount?: number;
  total_price?: number;
  item_name?: string;
  master_item?: {
    id: number;
    item_name: string;
    item_code?: string;
  };
}

export interface ReceivablePayment {
  id: number;
  receivable_id: number;
  payment_date?: string;
  amount: number;
  payment_method: ReceivablePaymentMethod | string;
  payment_method_id?: number | null;
  description?: string;
  created_at?: string;
}

export interface ReceivableCustomer {
  id: number;
  customer_name: string;
  nik?: string;
  phone?: string;
  email?: string;
  address?: string;
}

export interface Receivable {
  id: number;
  invoice_number: string;
  trx_number?: string | null;
  customer_id?: number;
  source_id?: number;
  source_type?: string;
  status: ReceivableStatus | string;
  total_amount: number;
  paid_amount: number;
  remaining_amount: number;
  invoice_date?: string;
  due_date?: string;
  notes?: string;
  description?: string;
  customer?: ReceivableCustomer;
  items?: ReceivableItem[];
  payments?: ReceivablePayment[];
  receivable_items?: ReceivableItem[];
  receivable_payment?: ReceivablePayment[];
  created_at?: string;
}

export interface ReceivableSummary {
  total_receivable: number;
  total_paid: number;
  total_outstanding: number;
  count_total: number;
  count_unpaid: number;
  count_partial: number;
  count_paid: number;
}

export interface ReceivablePaymentPayload {
  amount: number;
  payment_method: ReceivablePaymentMethod | string;
  payment_method_id?: number | null;
  description?: string;
}

export interface ReceivableManualItemPayload {
  item_id: number | null;
  qty: number;
  price: number;
}

export interface ReceivableManualPayload {
  customer_id: number | null;
  invoice_date: string;
  due_date?: string | null;
  total_amount: number;
  paid_amount?: number;
  notes: string;
  payment_method_id?: number | null;
  items?: ReceivableManualItemPayload[];
}

export interface ReceivableVoidPayload {
  reason?: string | null;
}

export interface HeaderReceivable {
  title: string;
  key: string;
  align?: 'start' | 'center' | 'end';
  sortable?: boolean;
  class?: string;
}

export interface ReceivableState {
  receivables: Receivable[];
  outstandingReceivables: Receivable[];
  summary: ReceivableSummary | null;
  selectedReceivable: Receivable | null;
  headerReceivable: HeaderReceivable[];
  loading: boolean;
  loadingSummary: boolean;
  loadingPayment: boolean;
  loadingVoid: boolean;
  loadingCreate: boolean;
  hasSaved: boolean;
  hasVoided: boolean;
  hasCreated: boolean;
}

export const headerReceivable: HeaderReceivable[] = [
  { title: 'No. Invoice', key: 'invoice_number', align: 'start', sortable: true, class: 'text-subtitle-1' },
  { title: 'No. Transaksi', key: 'trx_number', align: 'start' },
  { title: 'Customer', key: 'customer', align: 'start', sortable: true, class: 'text-subtitle-1' },
  { title: 'Total Tagihan', key: 'total_amount', align: 'end', sortable: true, class: 'text-subtitle-1' },
  { title: 'Terbayar', key: 'paid_amount', align: 'end', sortable: true, class: 'text-subtitle-1' },
  { title: 'Sisa Piutang', key: 'remaining_amount', align: 'end', sortable: true, class: 'text-subtitle-1' },
  { title: 'Progress', key: 'progress', align: 'center', sortable: false, class: 'text-subtitle-1' },
  { title: 'Status', key: 'status', align: 'center', sortable: true, class: 'text-subtitle-1' },
  { title: 'Aksi', key: 'actions', align: 'center', sortable: false, class: 'text-subtitle-1' },
];

