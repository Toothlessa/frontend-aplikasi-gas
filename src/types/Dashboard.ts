import type { ReceivableSnapshot } from './Receivable';

export type DashboardOutstandingStatus = 'ALL' | 'UNPAID' | 'PARTIAL';

export interface DashboardFulfillment {
  type: 'KIRIM' | 'TITIP';
  id: number;
  status: string;
  jumlah: number;
  sisa: number;
}

export interface DashboardOutstandingSummary {
  total_outstanding: number;
  total_amount?: number;
  total_paid?: number;
  count?: number;
  count_unpaid: number;
  count_partial: number;
}

export interface DashboardOutstandingCustomer {
  id?: number;
  customer_name?: string;
  nik?: string;
  phone?: string;
}

export interface DashboardOutstandingSource {
  id?: number;
  trx_number?: string;
  description?: string;
}

export interface DashboardOutstandingPayment {
  receivable_id: number;
  invoice_number?: string;
  invoice_date?: string;
  due_date?: string;
  status: string;
  total_amount: number;
  paid_amount: number;
  remaining_amount: number;
  source_type?: string;
  source_id?: number;
  source?: DashboardOutstandingSource | null;
  fulfillment?: DashboardFulfillment | null;
  customer?: DashboardOutstandingCustomer | null;
  created_at?: string;
  aging_days?: number;
}

export interface DashboardOutstandingResponse {
  summary: DashboardOutstandingSummary;
  data: DashboardOutstandingPayment[];
}

export interface DashboardPendingSummary {
  titip_active: number;
  titip_remaining: number;
  pengiriman_active: number;
  pengiriman_remaining: number;
  total_active?: number;
  total_remaining?: number;
}

export interface DashboardPendingCustomer {
  id?: number;
  customer_name?: string;
  nik?: string;
  phone?: string;
}

export interface DashboardPendingItem {
  id?: number;
  item_name?: string;
  item_code?: string;
}

export interface DashboardPendingTitipKirim {
  uid?: string;
  id: number;
  transaction_id?: number | null;
  receivable?: ReceivableSnapshot | null;
  type?: 'TITIP' | 'KIRIM' | string;
  tanggal_titip?: string;
  status?: string;
  jumlah: number;
  jumlah_diambil: number;
  sisa: number;
  biaya?: number;
  catatan?: string;
  customer?: DashboardPendingCustomer | null;
  item?: DashboardPendingItem | null;
}

export interface DashboardPendingResponse {
  summary: DashboardPendingSummary;
  data: DashboardPendingTitipKirim[];
}

export interface DashboardState {
  outstandingPayments: DashboardOutstandingPayment[];
  outstandingSummary: DashboardOutstandingSummary | null;
  pendingTitipKirim: DashboardPendingTitipKirim[];
  pendingSummary: DashboardPendingSummary | null;
  loadingOutstanding: boolean;
  loadingPending: boolean;
}
