import { MasterItemApi } from "@/api/MasterItemApi";
import type { MasterItem } from "@/types";
import { errorHandler } from "@/utils/ErrorHandler";
import Validations from "@/utils/Validation";

const FALLBACK_MESSAGE = "unknown error, please contact your support";

/**
 * Wrapper terpusat untuk penanganan error service
 */
async function execute<T>(action: () => Promise<T>): Promise<T> {
  try {
    return await action();
  } catch (e) {
    throw errorHandler.parseError(
      e,
      Validations.getErrorMessageCodeFromMasterItem,
      FALLBACK_MESSAGE
    );
  }
}

export const MasterItemService = {
  async createOrUpdate(masteritem: MasterItem): Promise<void> {
    return execute(async () => {
      if (masteritem.id) {
        await MasterItemApi.update(masteritem.id, masteritem);
      } else {
        await MasterItemApi.create(masteritem);
      }
    });
  },

  async fetchData(): Promise<MasterItem[]> {
    return execute(async () => {
      const response = await MasterItemApi.getAll();
      return response.data?.data ?? [];
    });
  },

  async fetchItemByType(itemType: string): Promise<MasterItem[]> {
    return execute(async () => {
      const response = await MasterItemApi.fetchItemByType(itemType);
      return response.data?.data ?? [];
    });
  },

  async fetchItemGasIsi(): Promise<MasterItem[]> {
    return execute(async () => {
      const response = await MasterItemApi.getMItemGasIsi();
      return response.data?.data ?? [];
    });
  },

  async fetchItemGas(): Promise<MasterItem[]> {
    return execute(async () => {
      const response = await MasterItemApi.getMItemGas();
      return response.data?.data ?? [];
    });
  },

  async deactive(id: number): Promise<void> {
    return execute(async () => {
      await MasterItemApi.deactive(id);
    });
  },
};


