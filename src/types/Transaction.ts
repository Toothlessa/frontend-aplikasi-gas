export interface TransactionState {
  transactions: Transaction[];
  outstandingTransaction: Transaction[];
  dailySaleTransaction: DailySale[];
  headerTransaction: HeaderTransaction[];
  headerOutstanding: HeaderTransaction[];
  loading: boolean;
  loadingData: boolean;
  loadingButtonCreate: boolean;
  loadingButtonUpdate: boolean
  hasSaved: boolean;
  lastWarnings: TransactionWarning[];
}

export interface TransactionWarning {
  code: string;
  message: string;
}

export type TransactionPaymentMethod = 'CASH' | 'PARTIAL' | 'TRANSFER' | 'QRIS' | 'DEBIT';
export type FulfillmentType = 'STANDARD' | 'KIRIM' | 'TITIP';

export interface TransactionFulfillment {
  id: number;
  type: 'KIRIM' | 'TITIP';
  status: string;
  jumlah: number;
  jumlah_terkirim?: number;
  jumlah_diambil?: number;
  sisa: number;
}

export interface TransactionReceivablePayment {
  id?: number;
  amount?: number;
  payment_method?: string;
  payment_method_id?: number | null;
  payment_date?: string;
}

export interface TransactionReceivable {
  id?: number | null;
  invoice_number?: string;
  total_amount?: number;
  paid_amount?: number;
  remaining_amount?: number;
  status?: string;
  receivable_payment?: TransactionReceivablePayment[];
  receivable_payments?: TransactionReceivablePayment[];
}

export interface Transaction {
  id: number | null;
  trx_number?: string;
  quantity: number | null;
  stock: number;
  amount: number;
  total: number;
  description: string;
  item_id: number | string;
  item?: { id?: number | string; item_name?: string; item_code?: string } | null;
  stockId: number;
  customer_id: number | string | null;
  customer?: { id?: number | string; name?: string; customer_name?: string; phone?: string; nik?: string } | null;
  createdBy: string;
  createdDate: Date;
  created_at?: string;

  payment_method?: TransactionPaymentMethod | string;
  payment_method_id?: number | null;
  paid_amount?: number | null;
  fulfillment_type?: FulfillmentType;
  fulfillment?: TransactionFulfillment | null;
  receivable?: TransactionReceivable | null;
  status?: 'ACTIVE' | 'VOID' | string;
  voided_at?: string | null;
  void_reason?: string | null;
}

export interface DailySale {
  month: string;
  day: string;
  total: number;
}

export interface HeaderTransaction {
  title: string;
  key: string;
  align?: "start" | "center" | "end";
  class?: string;
  sortable?: boolean;
}

// ⚡ header harus SEDERHANA. Tidak boleh ada formatter.
export const headerTransaction: HeaderTransaction[] = [
  { title: "Customer", align: "start", key: "customer.name", class: "text-subtitle-1" },
  { title: "Description", align: "center", key: "description", class: "text-subtitle-1" },
  { title: "Qty", align: "center", key: "quantity", class: "text-subtitle-1" },
  { title: "Price", align: "start", key: "amount", class: "text-subtitle-1" },
  { title: "Total", align: "start", key: "total", class: "text-subtitle-1" },
  { title: "Pembayaran", align: "center", key: "payment_method", class: "text-subtitle-1" },
  { title: "Created", align: "start", key: "created_at", class: "text-subtitle-1" },
  { title: "Actions", align: "center", key: "actions", class: "text-subtitle-1", sortable: false },
];

// Dashboard header → hanya ambil kolom tertentu
// export const headerOutstanding = headerTransaction.filter((h) =>
//   [
//     "customer.name", "description", "quantity", "total", "created_at", "actions"
//   ].includes(h.key)
export const headerOutstanding: HeaderTransaction[] = [
  { title: "Customer", align: "start", key: "customer_name", class: "text-subtitle-1" },
  { title: "Description", align: "center", key: "description", class: "text-subtitle-1" },
  { title: "Qty", align: "center", key: "quantity", class: "text-subtitle-1" },
  // { title: "Price", align: "start", key: "amount", class: "text-subtitle-1" },
  { title: "Total", align: "start", key: "total", class: "text-subtitle-1" },
  { title: "Created", align: "start", key: "created_at", class: "text-subtitle-1" },
  { title: "Actions", align: "center", key: "actions", class: "text-subtitle-1", sortable: false },
];
// );