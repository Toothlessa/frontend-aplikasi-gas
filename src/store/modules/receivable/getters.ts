import { GetterTree } from 'vuex';
import { RootState } from '@/store/types';
import { ReceivableState } from '@/types';

const getters: GetterTree<ReceivableState, RootState> = {
  receivables: (state) => state.receivables,
  outstandingReceivables: (state) => state.outstandingReceivables,
  summary: (state) => state.summary,
  selectedReceivable: (state) => state.selectedReceivable,
  loading: (state) => state.loading,
  loadingSummary: (state) => state.loadingSummary,
  loadingPayment: (state) => state.loadingPayment,
  loadingVoid: (state) => state.loadingVoid,
  loadingCreate: (state) => state.loadingCreate,
  hasSaved: (state) => state.hasSaved,
  hasVoided: (state) => state.hasVoided,
  hasCreated: (state) => state.hasCreated,
};

export default getters;

