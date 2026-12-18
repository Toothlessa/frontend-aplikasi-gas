import { DashboardService } from '@/services/DashboardService';
import {
  LOAD_DASHBOARD_OUTSTANDING_PAYMENTS,
  LOAD_DASHBOARD_PENDING_TITIP_KIRIM,
  SET_DASHBOARD_OUTSTANDING_PAYMENTS,
  SET_DASHBOARD_OUTSTANDING_SUMMARY,
  SET_DASHBOARD_PENDING_SUMMARY,
  SET_DASHBOARD_PENDING_TITIP_KIRIM,
  SET_LOADING_DASHBOARD_OUTSTANDING,
  SET_LOADING_DASHBOARD_PENDING,
} from '@/store/storeconstant';
import { ActionTree } from 'vuex';
import { RootState } from '@/store/types';
import { DashboardState } from '@/types';

interface OutstandingPayload {
  status?: string;
  customer_id?: number;
}

const actions: ActionTree<DashboardState, RootState> = {
  async [LOAD_DASHBOARD_OUTSTANDING_PAYMENTS](
    { commit },
    payload?: OutstandingPayload
  ) {
    commit(SET_LOADING_DASHBOARD_OUTSTANDING, true);
    try {
      const result = await DashboardService.fetchOutstandingPayments(payload);
      commit(SET_DASHBOARD_OUTSTANDING_PAYMENTS, result.data);
      commit(SET_DASHBOARD_OUTSTANDING_SUMMARY, result.summary);
    } catch (error) {
      console.error('Failed to load dashboard outstanding payments', error);
      throw error;
    } finally {
      commit(SET_LOADING_DASHBOARD_OUTSTANDING, false);
    }
  },

  async [LOAD_DASHBOARD_PENDING_TITIP_KIRIM](
    { commit },
    customerId?: number
  ) {
    commit(SET_LOADING_DASHBOARD_PENDING, true);
    try {
      const result = await DashboardService.fetchPendingTitipKirim(customerId);
      commit(SET_DASHBOARD_PENDING_TITIP_KIRIM, result.data);
      commit(SET_DASHBOARD_PENDING_SUMMARY, result.summary);
    } catch (error) {
      console.error('Failed to load dashboard pending titip/kirim', error);
      throw error;
    } finally {
      commit(SET_LOADING_DASHBOARD_PENDING, false);
    }
  },
};

export default actions;
