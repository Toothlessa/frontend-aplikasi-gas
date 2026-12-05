import { GetterTree } from 'vuex';
import { RootState } from '@/store/types';
import { DashboardState } from '@/types';

const getters: GetterTree<DashboardState, RootState> = {
  outstandingPayments: (state) => state.outstandingPayments,
  outstandingSummary: (state) => state.outstandingSummary,
  pendingTitipKirim: (state) => state.pendingTitipKirim,
  pendingSummary: (state) => state.pendingSummary,
  loadingOutstanding: (state) => state.loadingOutstanding,
  loadingPending: (state) => state.loadingPending,
};

export default getters;
