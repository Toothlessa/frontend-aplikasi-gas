import { 
    SET_DATA_LAST_30_DAYS_TRANSACTION, 
    SET_DATA_OUTSTANDING_TRANSACTION, 
    SET_DATA_TRANSACTION, 
    SET_HASSAVED, 
    SET_LAST_WARNINGS,
    SET_LOADING, 
    SET_LOADING_BUTTON_CREATE, 
    SET_LOADING_BUTTON_UPDATE, 
    SET_LOADING_ONE  
} from "@/store/storeconstant";
import { DailySale, Transaction, TransactionState, TransactionWarning } from "@/types/Transaction";
import { MutationTree } from "vuex";

const mutations: MutationTree<TransactionState> = {
    [SET_DATA_TRANSACTION](state, payload: Transaction []) {
        state.transactions = payload;
    },
    [SET_DATA_OUTSTANDING_TRANSACTION](state, payload: Transaction[]){
        state.outstandingTransaction = payload;
    },
    [SET_DATA_LAST_30_DAYS_TRANSACTION](state, payload: DailySale[]){
        state.dailySaleTransaction = payload;
    },
    [SET_LOADING](state, loading: boolean) {
        state.loading = loading;
    },
    [SET_LOADING_ONE](state, loadingData: boolean) {
        state.loadingData =loadingData;
    },
    [SET_LOADING_BUTTON_CREATE](state, loadingButtonCreate: boolean){
        state.loadingButtonCreate = loadingButtonCreate;
    },
    [SET_LOADING_BUTTON_UPDATE](state, loadingButtonUpdate: boolean){
        state.loadingButtonUpdate = loadingButtonUpdate;
    },
    [SET_HASSAVED](state, value: boolean) {
        state.hasSaved = value;
    },
    [SET_LAST_WARNINGS](state, payload: TransactionWarning[]) {
        state.lastWarnings = payload;
    },
};

export default mutations;