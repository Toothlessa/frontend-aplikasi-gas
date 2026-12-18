import AxiosInstance from '@/api/AxiosInstance';
import { buildRateLimitMessage, markRateLimitError } from '@/utils/globalErrorNotifier';
import type {
  TitipTabung,
  TitipTabungFieldErrors,
  TitipTabungListParams,
  TitipTabungListResponse,
  TitipTabungPayload,
  TitipTabungPengambilanPayload,
  TitipTabungRingkasan,
  TitipTabungVoidPayload,
} from '@/types';

export class TitipTabungServiceError extends Error {
  status?: number;
  errors?: TitipTabungFieldErrors;

  constructor(message: string, status?: number, errors?: TitipTabungFieldErrors) {
    super(message);
    this.name = 'TitipTabungServiceError';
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
      errors?: TitipTabungFieldErrors;
    };
  };
}

function parseTitipTabungError(error: unknown): TitipTabungServiceError {
  if (error instanceof TitipTabungServiceError) {
    return error;
  }

  const axiosError = error as AxiosErrorLike;
  const status = axiosError?.response?.status;
  const data = axiosError?.response?.data;

  if (status === 429) {
    return markRateLimitError(
      new TitipTabungServiceError(
        data?.message || buildRateLimitMessage(error),
        429
      ),
      error
    );
  }

  if (status === 422) {
    return new TitipTabungServiceError(
      data?.message || 'Data yang dikirim tidak valid.',
      422,
      data?.errors
    );
  }

  if (status === 401 || status === 403) {
    return new TitipTabungServiceError(
      data?.message || 'Sesi Anda telah berakhir. Silakan login kembali.',
      status
    );
  }

  if (status === 404) {
    return new TitipTabungServiceError(
      data?.message || data?.error || 'Data titip tabung tidak ditemukan.',
      404
    );
  }

  if (status && status >= 500) {
    return new TitipTabungServiceError(
      'Terjadi kesalahan pada server. Silakan coba beberapa saat lagi.',
      status
    );
  }

  if (data?.message) {
    return new TitipTabungServiceError(data.message, status);
  }

  return new TitipTabungServiceError(
    'Gagal terhubung ke server. Periksa koneksi Anda dan coba lagi.',
    status
  );
}

function cleanParams(params?: TitipTabungListParams): Record<string, string | number> {
  if (!params) return {};
  const cleaned: Record<string, string | number> = {};

  if (params.page !== undefined) cleaned.page = params.page;
  if (params.per_page !== undefined) cleaned.per_page = params.per_page;
  if (params.status) cleaned.status = params.status;
  if (params.tanggal_dari) cleaned.tanggal_dari = params.tanggal_dari;
  if (params.tanggal_sampai) cleaned.tanggal_sampai = params.tanggal_sampai;
  if (params.search && params.search.trim() !== '') {
    cleaned.search = params.search.trim();
  }

  return cleaned;
}

export const TitipTabungService = {
  async list(params?: TitipTabungListParams): Promise<TitipTabungListResponse> {
    try {
      const response = await AxiosInstance.get<TitipTabungListResponse>('/titip-tabung', {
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
      throw parseTitipTabungError(error);
    }
  },

  async detail(id: number): Promise<TitipTabung> {
    try {
      const response = await AxiosInstance.get<{ data: TitipTabung }>(`/titip-tabung/${id}`);
      return response.data.data;
    } catch (error) {
      throw parseTitipTabungError(error);
    }
  },

  async create(payload: TitipTabungPayload): Promise<TitipTabung> {
    try {
      const response = await AxiosInstance.post<{ data: TitipTabung }>('/titip-tabung', payload);
      return response.data.data;
    } catch (error) {
      throw parseTitipTabungError(error);
    }
  },

  async update(id: number, payload: TitipTabungPayload): Promise<TitipTabung> {
    try {
      const response = await AxiosInstance.put<{ data: TitipTabung }>(`/titip-tabung/${id}`, payload);
      return response.data.data;
    } catch (error) {
      throw parseTitipTabungError(error);
    }
  },

  async catatPengambilan(id: number, payload: TitipTabungPengambilanPayload): Promise<TitipTabung> {
    try {
      const response = await AxiosInstance.post<{ data: TitipTabung }>(
        `/titip-tabung/${id}/pengambilan`,
        payload
      );
      return response.data.data;
    } catch (error) {
      throw parseTitipTabungError(error);
    }
  },

  async voidPengambilan(
    id: number,
    pengambilanId: number,
    alasan: string
  ): Promise<TitipTabung> {
    try {
      const payload: TitipTabungVoidPayload = { alasan };
      const response = await AxiosInstance.post<{ data: TitipTabung }>(
        `/titip-tabung/${id}/pengambilan/${pengambilanId}/void`,
        payload
      );
      return response.data.data;
    } catch (error) {
      throw parseTitipTabungError(error);
    }
  },

  async batalkan(id: number): Promise<TitipTabung> {
    try {
      const response = await AxiosInstance.post<{ data: TitipTabung }>(
        `/titip-tabung/${id}/batalkan`
      );
      return response.data.data;
    } catch (error) {
      throw parseTitipTabungError(error);
    }
  },

  async hapus(id: number): Promise<{ message: string; data: boolean }> {
    try {
      const response = await AxiosInstance.delete<{ message: string; data: boolean }>(
        `/titip-tabung/${id}`
      );
      return {
        message: response.data?.message || 'Data titip tabung berhasil dihapus.',
        data: response.data?.data ?? true,
      };
    } catch (error) {
      throw parseTitipTabungError(error);
    }
  },

  async ringkasan(): Promise<TitipTabungRingkasan[]> {
    try {
      const response = await AxiosInstance.get<{ data: TitipTabungRingkasan[] }>(
        '/titip-tabung/ringkasan'
      );
      return response.data?.data ?? [];
    } catch (error) {
      throw parseTitipTabungError(error);
    }
  },
};
