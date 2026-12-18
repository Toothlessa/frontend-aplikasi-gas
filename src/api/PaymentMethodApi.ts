import AxiosInstance from './AxiosInstance';
import { PaymentMethodPayload } from '@/types';

export const PaymentMethodApi = {
  fetchAll: (activeOnly = false) =>
    AxiosInstance.get('payment-methods', {
      params: activeOnly ? { active_only: 1 } : {},
    }),

  create: (data: PaymentMethodPayload) =>
    AxiosInstance.post('payment-methods', data),

  update: (id: number, data: PaymentMethodPayload) =>
    AxiosInstance.put(`payment-methods/${id}`, data),

  deactivate: (id: number) =>
    AxiosInstance.patch(`payment-methods/${id}/deactivate`),
};
