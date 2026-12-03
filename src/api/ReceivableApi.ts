import AxiosInstance from "./AxiosInstance";
import { ReceivablePaymentPayload } from "@/types";

export const ReceivableApi = {
  fetchAll: (status?: string, customerId?: number) =>
    AxiosInstance.get('receivables', {
      params: {
        ...(status && status !== 'ALL' && status !== 'OUTSTANDING' ? { status } : {}),
        ...(customerId ? { customer_id: customerId } : {}),
      },
    }),

  fetchById: (id: number) => AxiosInstance.get(`receivables/${id}`),

  fetchByCustomer: (customerId: number) =>
    AxiosInstance.get(`receivables/customer/${customerId}`),

  fetchOutstanding: (customerId?: number) =>
    AxiosInstance.get('receivables/outstanding', {
      params: {
        ...(customerId ? { customer_id: customerId } : {}),
      },
    }),

  fetchSummary: () => AxiosInstance.get('receivables/summary'),

  addPayment: (id: number, data: ReceivablePaymentPayload) =>
    AxiosInstance.post(`receivables/${id}/payments`, data),
};

