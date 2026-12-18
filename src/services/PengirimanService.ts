import AxiosInstance from '@/api/AxiosInstance';
import { buildRateLimitMessage, markRateLimitError } from '@/utils/globalErrorNotifier';
import type {
    Pengiriman,
    PengirimanFieldErrors,
    PengirimanListParams,
    PengirimanListResponse,
    PengirimanPayload,
    PengirimanPemenuhanPayload,
    PengirimanVoidPayload,
} from '@/types';

export class PengirimanServiceError extends Error {
    status?: number;
    errors?: PengirimanFieldErrors;

    constructor(message: string, status?: number, errors?: PengirimanFieldErrors) {
        super(message);
        this.name = 'PengirimanServiceError';
        this.status = status;
        this.errors = errors;
    }
}

interface AxiosErrorLike {
    response?: {
        status?: number;
        data?: {
            message?: string;
            error?: string;
            errors?: PengirimanFieldErrors;
        };
    };
}

function parsePengirimanError(error: unknown): PengirimanServiceError {
    if (error instanceof PengirimanServiceError) {
        return error;
    }

    const axiosError = error as AxiosErrorLike;
    const status = axiosError?.response?.status;
    const data = axiosError?.response?.data;

    if (status === 429) {
        return markRateLimitError(
            new PengirimanServiceError(
                data?.message || buildRateLimitMessage(error),
                429
            ),
            error
        );
    }

    if (status === 422) {
        return new PengirimanServiceError(
            data?.message || 'Data pengiriman yang dikirim tidak valid.',
            422,
            data?.errors
        );
    }

    if (status === 401 || status === 403) {
        return new PengirimanServiceError(
            data?.message || 'Anda tidak memiliki akses untuk aksi ini.',
            status
        );
    }

    if (status === 404) {
        return new PengirimanServiceError(
            data?.message || data?.error || 'Data pengiriman tidak ditemukan.',
            404
        );
    }

    if (status && status >= 500) {
        return new PengirimanServiceError(
            'Terjadi kesalahan pada server. Silakan coba beberapa saat lagi.',
            status
        );
    }

    if (data?.message) {
        return new PengirimanServiceError(data.message, status);
    }

    return new PengirimanServiceError(
        'Gagal terhubung ke server. Periksa koneksi Anda dan coba lagi.',
        status
    );
}

function cleanParams(params?: PengirimanListParams): Record<string, string | number> {
    if (!params) return {};
    const cleaned: Record<string, string | number> = {};

    if (params.page !== undefined) cleaned.page = params.page;
    if (params.per_page !== undefined) cleaned.per_page = params.per_page;
    if (params.status) cleaned.status = params.status;
    if (params.customer_id !== undefined) cleaned.customer_id = params.customer_id;
    if (params.search && params.search.trim() !== '') {
        cleaned.search = params.search.trim();
    }

    return cleaned;
}

export const PengirimanService = {
    async list(params?: PengirimanListParams): Promise<PengirimanListResponse> {
        try {
            const response = await AxiosInstance.get<PengirimanListResponse>('/pengiriman', {
                params: cleanParams(params),
            });
            const resData = response.data;
            return {
                data: resData?.data ?? [],
                meta: resData?.meta ?? {
                    current_page: params?.page ?? 1,
                    last_page: 1,
                    per_page: params?.per_page ?? 15,
                    total: resData?.data?.length ?? 0,
                },
                links: resData?.links,
            };
        } catch (error) {
            throw parsePengirimanError(error);
        }
    },

    async detail(id: number): Promise<Pengiriman> {
        try {
            const response = await AxiosInstance.get<{ data: Pengiriman }>(`/pengiriman/${id}`);
            return response.data.data;
        } catch (error) {
            throw parsePengirimanError(error);
        }
    },

    async create(payload: PengirimanPayload): Promise<Pengiriman> {
        try {
            const response = await AxiosInstance.post<{ data: Pengiriman }>('/pengiriman', payload);
            return response.data.data;
        } catch (error) {
            throw parsePengirimanError(error);
        }
    },

    async catatPemenuhan(id: number, payload: PengirimanPemenuhanPayload): Promise<Pengiriman> {
        try {
            const response = await AxiosInstance.post<{ data: Pengiriman }>(
                `/pengiriman/${id}/pemenuhan`,
                payload
            );
            return response.data.data;
        } catch (error) {
            throw parsePengirimanError(error);
        }
    },

    async voidPemenuhan(
        id: number,
        pemenuhanId: number,
        alasan: string
    ): Promise<Pengiriman> {
        try {
            const payload: PengirimanVoidPayload = { alasan };
            const response = await AxiosInstance.post<{ data: Pengiriman }>(
                `/pengiriman/${id}/pemenuhan/${pemenuhanId}/void`,
                payload
            );
            return response.data.data;
        } catch (error) {
            throw parsePengirimanError(error);
        }
    },

    async batalkan(id: number): Promise<Pengiriman> {
        try {
            const response = await AxiosInstance.post<{ data: Pengiriman }>(
                `/pengiriman/${id}/batalkan`
            );
            return response.data.data;
        } catch (error) {
            throw parsePengirimanError(error);
        }
    },
};