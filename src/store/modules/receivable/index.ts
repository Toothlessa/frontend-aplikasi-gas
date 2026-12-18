import type { Module } from 'vuex';
import type { RootState } from '@/store/types';
import actions from './actions';
import getters from './getters';
import mutations from './mutations';
import { headerReceivable, ReceivableState } from '@/types';

const state = (): ReceivableState => ({
  receivables: [],
  outstandingReceivables: [],
  summary: null,
  selectedReceivable: null,
  headerReceivable: headerReceivable,
  loading: false,
  loadingSummary: false,
  loadingPayment: false,
  loadingVoid: false,
  loadingCreate: false,
  hasSaved: false,
  hasVoided: false,
  hasCreated: false,
});

const receivable: Module<ReceivableState, RootState> = {
  namespaced: true,
  state,
  mutations,
  getters,
  actions,
};

export default receivable;

