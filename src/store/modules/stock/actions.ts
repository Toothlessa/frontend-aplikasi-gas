import {
    CREATE_ADJUSTMENT,
    CREATE_STOCK,
    LOAD_DETAIL_STOCK,
    LOAD_DISPLAY_STOCK,
    LOAD_STOCK,
    RESET_DETAIL_STOCK,
    SET_DATA_DISPLAY_STOCK,
    SET_DATA_STOCK,
    SET_DETAIL_DATA_STOCK,
    SET_HASSAVED,
    SET_LOADING,
    SET_LOADING_DETAIL_STOCK,
    UPDATE_STOCK
} from "@/store/storeconstant";
import { ActionTree } from "vuex";
import { RootState } from "@/store/types";
import { StockService } from "@/services/StockService";
import { AdjustmentPayload, CreateStockPayload, Stock, StockState, UpdateStockPayload } from "@/types";

const actions: ActionTree<StockState, RootState> = {

    /* ======================================================*
     * ACTIONS — GLOBAL                                       *
     * ======================================================*/

    //reset detail stock
    async [RESET_DETAIL_STOCK]({ commit }) {
        commit(RESET_DETAIL_STOCK);
    },

    /* ======================================================*
     * ACTIONS — STOCK                                       *
     * ======================================================*/
    async [CREATE_STOCK]({ commit, dispatch }, payload: CreateStockPayload) {

        try {
            await StockService.create(payload.itemId, payload.stock)
            dispatch(LOAD_STOCK);
            commit(SET_HASSAVED, true);
            setTimeout(() => {
                commit(SET_HASSAVED, false)
            }, 2000);
        } catch (e) {
            console.error('Failed to input stock');
            throw e;
        }
    },

    async [CREATE_ADJUSTMENT]({ commit, dispatch }, payload: AdjustmentPayload) {
        try {
            await StockService.createAdjustment(payload);
            dispatch(LOAD_STOCK);
            commit(SET_HASSAVED, true);
            setTimeout(() => {
                commit(SET_HASSAVED, false);
            }, 2000);
        } catch (e) {
            console.error('Failed to create stock adjustment');
            throw e;
        }
    },

    async [UPDATE_STOCK]({ commit, dispatch }, payload: { id: number, stock: Stock | UpdateStockPayload }) {
        try {
            await StockService.update(payload.id, payload.stock);
            dispatch(LOAD_STOCK);
            commit(SET_HASSAVED, true);
            setTimeout(() => {
                commit(SET_HASSAVED, false);
            }, 2000);
        } catch (e) {
            console.error('Failed to update stock');
            throw e;
        }
    },

    async [LOAD_STOCK]({ commit }): Promise<void> {
        commit(SET_LOADING, true);

        try {
            const data = await StockService.fetchData();
            commit(SET_DATA_STOCK, data);
        } catch (e) {
            console.error('Failed to load current stock data');
            throw e;
        } finally {
            commit(SET_LOADING, false);
        }
    },

    async [LOAD_DETAIL_STOCK]({ commit }, itemId): Promise<void> {
        commit(SET_LOADING_DETAIL_STOCK, true);
        try {
            const data = await StockService.fetchDetailData(itemId);
            commit(SET_DETAIL_DATA_STOCK, data);
        } catch (e) {
            console.error('Failed to load detail stock data');
            throw e;
        } finally {
            commit(SET_LOADING_DETAIL_STOCK, false);
        }
    },

    async [LOAD_DISPLAY_STOCK]({ commit }) {
        commit(SET_LOADING, true);
        try {
            const data = await StockService.fetchDataDisplayStock();
            commit(SET_DATA_DISPLAY_STOCK, data);
        } catch (e) {
            console.error('Failed to load data display stock');
            throw e;
        } finally {
            commit(SET_LOADING, false);
        }
    },

};

export default actions;
