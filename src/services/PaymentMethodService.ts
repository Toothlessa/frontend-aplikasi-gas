import { PaymentMethodApi } from '@/api/PaymentMethodApi';
import { PaymentMethod, PaymentMethodPayload } from '@/types';
import { errorHandler } from '@/utils/ErrorHandler';
import Validations from '@/utils/Validation';

const FALLBACK_MESSAGE = 'Terjadi kesalahan saat memproses metode pembayaran';

const unwrapList = (payload: unknown): PaymentMethod[] => {
  if (Array.isArray(payload)) return payload as PaymentMethod[];

  const response = payload as { data?: PaymentMethod[] } | null;
  return Array.isArray(response?.data) ? response.data : [];
};

const unwrapOne = (payload: unknown): PaymentMethod => {
  const response = payload as { data?: PaymentMethod } | PaymentMethod;
  return (response as { data?: PaymentMethod })?.data ?? (response as PaymentMethod);
};

export const PaymentMethodService = {
  async fetchAll(activeOnly = false): Promise<PaymentMethod[]> {
    try {
      const response = await PaymentMethodApi.fetchAll(activeOnly);
      return unwrapList(response.data);
    } catch (error) {
      throw errorHandler.parseError(
        error,
        Validations.getErrorMessageCodeFromPaymentMethod,
        FALLBACK_MESSAGE
      );
    }
  },

  async create(data: PaymentMethodPayload): Promise<PaymentMethod> {
    try {
      const response = await PaymentMethodApi.create(data);
      return unwrapOne(response.data);
    } catch (error) {
      throw errorHandler.parseError(
        error,
        Validations.getErrorMessageCodeFromPaymentMethod,
        FALLBACK_MESSAGE
      );
    }
  },

  async update(id: number, data: PaymentMethodPayload): Promise<PaymentMethod> {
    try {
      const response = await PaymentMethodApi.update(id, data);
      return unwrapOne(response.data);
    } catch (error) {
      throw errorHandler.parseError(
        error,
        Validations.getErrorMessageCodeFromPaymentMethod,
        FALLBACK_MESSAGE
      );
    }
  },

  async deactivate(id: number): Promise<PaymentMethod> {
    try {
      const response = await PaymentMethodApi.deactivate(id);
      return unwrapOne(response.data);
    } catch (error) {
      throw errorHandler.parseError(
        error,
        Validations.getErrorMessageCodeFromPaymentMethod,
        FALLBACK_MESSAGE
      );
    }
  },
};
