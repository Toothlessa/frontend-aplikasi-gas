import { ReceivableApi } from "@/api/ReceivableApi";
import {
  Receivable,
  ReceivableManualPayload,
  ReceivablePaymentPayload,
  ReceivableSummary,
  ReceivableVoidPayload,
} from "@/types";
import { errorHandler } from "@/utils/ErrorHandler";
import Validations from "@/utils/Validation";

const FALLBACK_MESSAGE = "Terjadi kesalahan saat memproses data piutang";

export const ReceivableService = {
  async fetchAll(status?: string, customerId?: number): Promise<Receivable[]> {
    try {
      const response = await ReceivableApi.fetchAll(status, customerId);
      return response.data.data;
    } catch (e) {
      throw errorHandler.parseError(
        e,
        Validations.getErrorMessageCodeFromReceivable,
        FALLBACK_MESSAGE
      );
    }
  },

  async fetchById(id: number): Promise<Receivable> {
    try {
      const response = await ReceivableApi.fetchById(id);
      return response.data.data;
    } catch (e) {
      throw errorHandler.parseError(
        e,
        Validations.getErrorMessageCodeFromReceivable,
        FALLBACK_MESSAGE
      );
    }
  },

  async fetchByCustomer(customerId: number): Promise<Receivable[]> {
    try {
      const response = await ReceivableApi.fetchByCustomer(customerId);
      return response.data.data;
    } catch (e) {
      throw errorHandler.parseError(
        e,
        Validations.getErrorMessageCodeFromReceivable,
        FALLBACK_MESSAGE
      );
    }
  },

  async fetchOutstanding(customerId?: number): Promise<Receivable[]> {
    try {
      const response = await ReceivableApi.fetchOutstanding(customerId);
      return response.data.data;
    } catch (e) {
      throw errorHandler.parseError(
        e,
        Validations.getErrorMessageCodeFromReceivable,
        FALLBACK_MESSAGE
      );
    }
  },

  async fetchSummary(): Promise<ReceivableSummary> {
    try {
      const response = await ReceivableApi.fetchSummary();
      return response.data.data;
    } catch (e) {
      throw errorHandler.parseError(
        e,
        Validations.getErrorMessageCodeFromReceivable,
        FALLBACK_MESSAGE
      );
    }
  },

  async createManual(data: ReceivableManualPayload): Promise<Receivable> {
    try {
      const response = await ReceivableApi.createManual(data);
      return response.data.data;
    } catch (e) {
      throw errorHandler.parseError(
        e,
        Validations.getErrorMessageCodeFromReceivable,
        FALLBACK_MESSAGE
      );
    }
  },

  async addPayment(id: number, data: ReceivablePaymentPayload): Promise<Receivable> {
    try {
      const response = await ReceivableApi.addPayment(id, data);
      return response.data.data;
    } catch (e) {
      throw errorHandler.parseError(
        e,
        Validations.getErrorMessageCodeFromReceivable,
        FALLBACK_MESSAGE
      );
    }
  },

  async voidReceivable(id: number, data?: ReceivableVoidPayload): Promise<Receivable> {
    try {
      const response = await ReceivableApi.voidReceivable(id, data);
      return response.data.data;
    } catch (e) {
      throw errorHandler.parseError(
        e,
        Validations.getErrorMessageCodeFromReceivable,
        FALLBACK_MESSAGE
      );
    }
  },
};

