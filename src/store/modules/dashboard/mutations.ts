import {
  SET_DASHBOARD_OUTSTANDING_PAYMENTS,
  SET_DASHBOARD_OUTSTANDING_SUMMARY,
  SET_DASHBOARD_PENDING_SUMMARY,
  SET_DASHBOARD_PENDING_TITIP_KIRIM,
  SET_LOADING_DASHBOARD_OUTSTANDING,
  SET_LOADING_DASHBOARD_PENDING,
} from '@/store/storeconstant';
import {
  DashboardOutstandingPayment,
  DashboardOutstandingSummary,
  DashboardPendingSummary,
  DashboardPendingTitipKirim,
  DashboardState,
} from '@/types';
import { MutationTree } from 'vuex';

const mutations: MutationTree<DashboardState> = {
  [SET_DASHBOARD_OUTSTANDING_PAYMENTS](
    state,
    payload: DashboardOutstandingPayment[]
  ) {
    state.outstandingPayments = payload;
  },
  [SET_DASHBOARD_OUTSTANDING_SUMMARY](
    state,
    payload: DashboardOutstandingSummary | null
  ) {
    state.outstandingSummary = payload;
  },
  [SET_DASHBOARD_PENDING_TITIP_KIRIM](
    state,
    payload: DashboardPendingTitipKirim[]
  ) {
    state.pendingTitipKirim = payload;
  },
  [SET_DASHBOARD_PENDING_SUMMARY](
    state,
    payload: DashboardPendingSummary | null
  ) {
    state.pendingSummary = payload;
  },
  [SET_LOADING_DASHBOARD_OUTSTANDING](state, loading: boolean) {
    state.loadingOutstanding = loading;
  },
  [SET_LOADING_DASHBOARD_PENDING](state, loading: boolean) {
    state.loadingPending = loading;
  },
};

export default mutations;
