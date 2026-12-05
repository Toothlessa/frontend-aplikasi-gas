import { DashboardApi, DashboardOutstandingParams } from '@/api/DashboardApi';
import {
  DashboardOutstandingPayment,
  DashboardOutstandingResponse,
  DashboardOutstandingSummary,
  DashboardPendingResponse,
  DashboardPendingSummary,
  DashboardPendingTitipKirim,
} from '@/types';
import { errorHandler } from '@/utils/ErrorHandler';
import Validations from '@/utils/Validation';

const FALLBACK_OUTSTANDING = 'Terjadi kesalahan saat memuat outstanding payments';
const FALLBACK_PENDING = 'Terjadi kesalahan saat memuat data titip/kirim';

const toNumber = (value: unknown): number => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
};

export const DashboardService = {
  async fetchOutstandingPayments(
    params?: DashboardOutstandingParams
  ): Promise<DashboardOutstandingResponse> {
    try {
      const response = await DashboardApi.fetchOutstandingPayments(params);
      const payload = (response.data ?? {}) as Partial<DashboardOutstandingResponse>;
      const data = Array.isArray(payload.data)
        ? (payload.data as DashboardOutstandingPayment[])
        : [];
      const rawSummary = (payload.summary ?? {}) as Partial<DashboardOutstandingSummary>;

      const summary: DashboardOutstandingSummary = {
        total_outstanding: toNumber(
          rawSummary.total_outstanding ??
            data.reduce((sum, item) => sum + toNumber(item.remaining_amount), 0)
        ),
        total_amount: toNumber(
          rawSummary.total_amount ?? data.reduce((sum, item) => sum + toNumber(item.total_amount), 0)
        ),
        total_paid: toNumber(
          rawSummary.total_paid ?? data.reduce((sum, item) => sum + toNumber(item.paid_amount), 0)
        ),
        count: toNumber(rawSummary.count ?? data.length),
        count_unpaid: toNumber(
          rawSummary.count_unpaid ??
            data.filter((item) => String(item.status).toUpperCase() === 'UNPAID').length
        ),
        count_partial: toNumber(
          rawSummary.count_partial ??
            data.filter((item) => String(item.status).toUpperCase() === 'PARTIAL').length
        ),
      };

      return { summary, data };
    } catch (error) {
      throw errorHandler.parseError(
        error,
        Validations.getErrorMessageCodeFromDashboard,
        FALLBACK_OUTSTANDING
      );
    }
  },

  async fetchPendingTitipKirim(customerId?: number): Promise<DashboardPendingResponse> {
    try {
      const response = await DashboardApi.fetchPendingTitipKirim(customerId);
      const payload = (response.data ?? {}) as Partial<DashboardPendingResponse>;
      const data = Array.isArray(payload.data)
        ? (payload.data as DashboardPendingTitipKirim[])
        : [];
      const rawSummary = (payload.summary ?? {}) as Partial<DashboardPendingSummary>;

      const summary: DashboardPendingSummary = {
        titip_active: toNumber(rawSummary.titip_active ?? rawSummary.total_active ?? data.length),
        titip_remaining: toNumber(
          rawSummary.titip_remaining ??
            rawSummary.total_remaining ??
            data.reduce((sum, item) => sum + toNumber(item.sisa), 0)
        ),
        pengiriman_active: toNumber(rawSummary.pengiriman_active ?? 0),
        pengiriman_remaining: toNumber(rawSummary.pengiriman_remaining ?? 0),
        total_active: toNumber(rawSummary.total_active ?? rawSummary.titip_active ?? data.length),
        total_remaining: toNumber(
          rawSummary.total_remaining ??
            rawSummary.titip_remaining ??
            data.reduce((sum, item) => sum + toNumber(item.sisa), 0)
        ),
      };

      return { summary, data };
    } catch (error) {
      throw errorHandler.parseError(
        error,
        Validations.getErrorMessageCodeFromDashboard,
        FALLBACK_PENDING
      );
    }
  },
};
