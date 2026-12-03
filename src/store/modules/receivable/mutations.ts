import {
  SET_RECEIVABLES,
  SET_OUTSTANDING_RECEIVABLES,
  SET_RECEIVABLE_SUMMARY,
  SET_SELECTED_RECEIVABLE,
  SET_LOADING_RECEIVABLE,
  SET_LOADING_RECEIVABLE_SUMMARY,
  SET_LOADING_RECEIVABLE_PAYMENT,
  SET_HASSAVED,
} from '@/store/storeconstant';
import type { MutationTree } from 'vuex';
import { Receivable, ReceivableState, ReceivableSummary } from '@/types';

const mutations: MutationTree<ReceivableState> = {
  [SET_RECEIVABLES](state, payload: Receivable[]) {
    state.receivables = payload;
  },
  [SET_OUTSTANDING_RECEIVABLES](state, payload: Receivable[]) {
    state.outstandingReceivables = payload;
  },
  [SET_RECEIVABLE_SUMMARY](state, payload: ReceivableSummary) {
    state.summary = payload;
  },
  [SET_SELECTED_RECEIVABLE](state, payload: Receivable | null) {
    state.selectedReceivable = payload;
  },
  [SET_LOADING_RECEIVABLE](state, loading: boolean) {
    state.loading = loading;
  },
  [SET_LOADING_RECEIVABLE_SUMMARY](state, loading: boolean) {
    state.loadingSummary = loading;
  },
  [SET_LOADING_RECEIVABLE_PAYMENT](state, loading: boolean) {
    state.loadingPayment = loading;
  },
  [SET_HASSAVED](state, value: boolean) {
    state.hasSaved = value;
  },
};

export default mutations;

