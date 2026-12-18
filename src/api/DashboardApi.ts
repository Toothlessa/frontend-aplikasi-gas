import AxiosInstance from './AxiosInstance';

export interface DashboardOutstandingParams {
  status?: string;
  customer_id?: number;
}

export const DashboardApi = {
  fetchOutstandingPayments: (params?: DashboardOutstandingParams) =>
    AxiosInstance.get('dashboard/outstanding-payments', {
      params: {
        ...(params?.status && params.status !== 'ALL' ? { status: params.status } : {}),
        ...(params?.customer_id ? { customer_id: params.customer_id } : {}),
      },
    }),

  fetchPendingTitipKirim: (customerId?: number) =>
    AxiosInstance.get('dashboard/pending-titip-kirim', {
      params: {
        ...(customerId ? { customer_id: customerId } : {}),
      },
    }),
};
