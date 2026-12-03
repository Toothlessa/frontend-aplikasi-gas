import { AssetApi } from "@/api/AssetApi";
import { Asset } from "@/types";
import { errorHandler } from "@/utils/ErrorHandler";
import Validations from "@/utils/Validation";

const FALLBACK_MESSAGE = "unknown error, please contact your support";

export const AssetService = {

    async createAsset(asset: Partial<Asset>): Promise<void> {
        try {
            await AssetApi.createAsset(asset as Asset);
        } catch (e) {
            throw errorHandler.parseError(e,
                Validations.getErrorMessageCodeFromAsset,
                FALLBACK_MESSAGE);
        }
    },

    async updateAsset(id: number, asset: Partial<Asset>): Promise<void> {
        try {
            await AssetApi.updateAsset(id, asset as Asset);
        } catch (e) {
            throw errorHandler.parseError(e,
                Validations.getErrorMessageCodeFromAsset,
                FALLBACK_MESSAGE);
        }
    },

    async fetchAssetSummary(): Promise<Asset[]> {
        try {
            const response = await AssetApi.fetchAssetSummary();
            return response.data.data;
        } catch (error) {
            throw errorHandler.parseError(error,
                Validations.getErrorMessageCodeFromAsset,
                FALLBACK_MESSAGE);
        }
    },

    async fetchAssetDetailSummary(ownerId: number, itemId: number): Promise<Asset[]> {
        try {
            const response = await AssetApi.fetchAssetDetailSummary(ownerId, itemId);
            return response.data.data;
        } catch (error) {
            throw errorHandler.parseError(error,
                Validations.getErrorMessageCodeFromAsset,
                FALLBACK_MESSAGE);
        }
    },

};