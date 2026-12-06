import type { FulfillmentPayment, ReceivableSnapshot } from './Receivable';

export type TitipTabungStatus = 'dititipkan' | 'sebagian' | 'selesai' | 'dibatalkan';

export interface TitipTabungCustomer {
  id: number;
  customer_name: string;
  phone?: string;
  nik?: string;
}

export interface TitipTabungItem {
  id: number;
  item_name: string;
  item_code?: string;
}

export interface PengambilanUser {
  id: number;
  username: string;
}

export interface Pengambilan {
  id: number;
  jumlah: number;
  tanggal_ambil: string;
  catatan: string | null;
  user: PengambilanUser | null;
  voided_at: string | null;
  void_reason: string | null;
  is_void: boolean;
}

export interface TitipTabung {
  id: number;
  receivable?: ReceivableSnapshot | null;
  customer_id: number;
  customer?: TitipTabungCustomer;
  item_id: number;
  item?: TitipTabungItem;
  jumlah: number;
  jumlah_diambil: number;
  sisa: number;
  tanggal_titip: string;
  status: TitipTabungStatus;
  status_label?: string;
  biaya: number;
  catatan: string | null;
  user_id?: number;
  created_at?: string;
  updated_at?: string;
  pengambilan?: Pengambilan[];
}

export interface TitipTabungRingkasan {
  item_id: number;
  item_name: string;
  item_code?: string;
  total_jumlah: number;
  total_sisa: number;
  total_transaksi: number;
}

export interface TitipTabungListParams {
  page?: number;
  per_page?: number;
  status?: TitipTabungStatus | '';
  tanggal_dari?: string;
  tanggal_sampai?: string;
  search?: string;
}

export interface TitipTabungPayload {
  customer_id: number;
  item_id: number;
  jumlah: number;
  tanggal_titip: string;
  biaya?: number | null;
  catatan?: string | null;
}

export interface TitipTabungPengambilanPayload {
  jumlah: number;
  tanggal_ambil?: string;
  catatan?: string | null;
  payment?: FulfillmentPayment;
}

export interface TitipTabungVoidPayload {
  alasan: string;
}

export interface TitipTabungPaginationMeta {
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
}

export interface TitipTabungListResponse {
  data: TitipTabung[];
  meta: TitipTabungPaginationMeta;
  links?: Record<string, string | null>;
}

export interface TitipTabungFieldErrors {
  [field: string]: string[];
}
