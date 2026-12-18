import { Module } from 'vuex';
import { RootState } from '@/store/types';
import { DashboardState } from '@/types';
import actions from './actions';
import getters from './getters';
import mutations from './mutations';

const state = (): DashboardState => ({
  outstandingPayments: [],
  outstandingSummary: null,
  pendingTitipKirim: [],
  pendingSummary: null,
  loadingOutstanding: false,
  loadingPending: false,
});

const dashboard: Module<DashboardState, RootState> = {
  namespaced: true,
  state,
  mutations,
  getters,
  actions,
};

export default dashboard;
