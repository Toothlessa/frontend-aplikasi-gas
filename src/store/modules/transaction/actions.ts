import { TransactionService } from "@/services/TransactionService";
import { 
    CREATE_TRANSACTION, 
    LOAD_LAST_30_DAYS_TRANSACTION, 
    LOAD_OUTSTANDING_TRANSACTION, 
    LOAD_TRANSACTION_BY_DATE, 
    SET_DATA_LAST_30_DAYS_TRANSACTION, 
    SET_DATA_OUTSTANDING_TRANSACTION, 
    SET_DATA_TRANSACTION, 
    SET_HASSAVED, SET_LAST_WARNINGS, SET_LOADING, 
    SET_LOADING_BUTTON_CREATE, 
    SET_LOADING_BUTTON_UPDATE, 
    SET_LOADING_ONE,
    VOID_TRANSACTION
} from "@/store/storeconstant";
import { RootState } from "@/store/types";
import { TransactionState } from "@/types/Transaction";
import { ActionTree } from "vuex";

const actions: ActionTree<TransactionState, RootState> = {
    
    async [CREATE_TRANSACTION] ({ commit, dispatch}, transaction) {
        transaction.id 
            ? commit(SET_LOADING_BUTTON_UPDATE, true)
            : commit(SET_LOADING_BUTTON_CREATE, true);

        try {
            const warnings = await TransactionService.createOrUpdateTransaction(transaction);
            commit(SET_LAST_WARNINGS, warnings);
            dispatch(LOAD_OUTSTANDING_TRANSACTION);
            commit(SET_HASSAVED, true);
            setTimeout(() => {
                commit(SET_HASSAVED, false)
            }, 2000);

        } catch(e) {
            console.error('Failed to create transaction data : ', e);
            throw e;
        }finally{
        setTimeout(() => {
            transaction.id 
                ? commit(SET_LOADING_BUTTON_UPDATE, false)
                : commit(SET_LOADING_BUTTON_CREATE, false);
        }, 2000);
        }
        
    },

    async [VOID_TRANSACTION] ({ commit, dispatch }, payload: { id: number; reason?: string | null }) {
        try {
            const warnings = await TransactionService.voidTransaction(payload.id, payload.reason);
            commit(SET_LAST_WARNINGS, warnings);
            dispatch(LOAD_OUTSTANDING_TRANSACTION);
            return warnings;
        } catch (e) {
            console.error('Failed to void transaction : ', e);
            throw e;
        }
    },

    async[LOAD_TRANSACTION_BY_DATE]({ commit }, date) {
        commit(SET_LOADING, true);
        try{
            const data = await TransactionService.fetchTransactionByDate(date);
            commit(SET_DATA_TRANSACTION, data);
        }catch(e){
            console.error('Failed to load data transaction : ', e);
            throw e;
        }finally{
            commit(SET_LOADING, false);
        }
    },

    async[LOAD_OUTSTANDING_TRANSACTION]({ commit }){
        commit(SET_LOADING, true);
        try{
            const data = await TransactionService.fetchOutstandingTransaction();
            commit(SET_DATA_OUTSTANDING_TRANSACTION, data);
        }catch(e){
            console.error('Failed to load data oustanding transaction');
            throw e;
        }finally{
            commit(SET_LOADING, false);
        }
    },

    async[LOAD_LAST_30_DAYS_TRANSACTION]({ commit }){
        commit(SET_LOADING_ONE, true);
        try{
            const data = await TransactionService.fetchLast30DaysSale();
            commit(SET_DATA_LAST_30_DAYS_TRANSACTION, data);
        }catch(e){
            console.error('Failed to load last 30 days transaction');
            throw e;
        }finally{
            commit(SET_LOADING_ONE, true);
        }
    }
};

export default actions;