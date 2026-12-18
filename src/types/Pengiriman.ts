import type { FulfillmentPayment, ReceivableSnapshot } from './Receivable';

export type PengirimanStatus = 'pending' | 'sebagian' | 'selesai' | 'dibatalkan';

export interface PengirimanCustomer {
    id: number;
    customer_name: string;
    phone?: string;
    nik?: string;
}

export interface PengirimanItem {
    id: number;
    item_name: string;
    item_code?: string;
}

export interface PengirimanPemenuhanUser {
    id: number;
    username: string;
}

export interface PengirimanPemenuhan {
    id: number;
    jumlah: number;
    tanggal_pemenuhan: string;
    catatan: string | null;
    user: PengirimanPemenuhanUser | null;
    voided_at: string | null;
    void_reason: string | null;
    is_void: boolean;
}

export interface Pengiriman {
    id: number;
    transaction_id: number | null;
    receivable?: ReceivableSnapshot | null;
    customer_id: number;
    customer?: PengirimanCustomer;
    item_id: number;
    item?: PengirimanItem;
    jumlah: number;
    jumlah_terkirim: number;
    sisa: number;
    tanggal_kirim: string;
    status: PengirimanStatus;
    status_label?: string;
    catatan: string | null;
    user_id?: number;
    created_at?: string;
    updated_at?: string;
    pemenuhan?: PengirimanPemenuhan[];
}

export interface PengirimanListParams {
    page?: number;
    per_page?: number;
    status?: PengirimanStatus | '';
    customer_id?: number;
    search?: string;
}

export interface PengirimanPayload {
    customer_id: number;
    item_id: number;
    jumlah: number;
    tanggal_kirim: string;
    catatan?: string | null;
}

export interface PengirimanPemenuhanPayload {
    jumlah: number;
    tanggal_pemenuhan?: string;
    catatan?: string | null;
    payment?: FulfillmentPayment;
}

export interface PengirimanVoidPayload {
    alasan: string;
}

export interface PengirimanPaginationMeta {
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
}

export interface PengirimanListResponse {
    data: Pengiriman[];
    meta: PengirimanPaginationMeta;
    links?: Record<string, string | null>;
}

export interface PengirimanFieldErrors {
    [field: string]: string[];
}