import {
  LOAD_RECEIVABLES,
  LOAD_OUTSTANDING_RECEIVABLES,
  LOAD_RECEIVABLE_SUMMARY,
  LOAD_RECEIVABLE_DETAIL,
  ADD_RECEIVABLE_PAYMENT,
  SET_RECEIVABLES,
  SET_OUTSTANDING_RECEIVABLES,
  SET_RECEIVABLE_SUMMARY,
  SET_SELECTED_RECEIVABLE,
  SET_LOADING_RECEIVABLE,
  SET_LOADING_RECEIVABLE_SUMMARY,
  SET_LOADING_RECEIVABLE_PAYMENT,
  SET_HASSAVED,
} from '@/store/storeconstant';
import { ActionTree } from 'vuex';
import { RootState } from '@/store/types';
import { ReceivableState, ReceivablePaymentPayload } from '@/types';
import { ReceivableService } from '@/services/ReceivableService';

const actions: ActionTree<ReceivableState, RootState> = {
  async [LOAD_RECEIVABLES]({ commit }, payload?: { status?: string; customerId?: number }) {
    commit(SET_LOADING_RECEIVABLE, true);
    try {
      const data = await ReceivableService.fetchAll(payload?.status, payload?.customerId);
      commit(SET_RECEIVABLES, data);
    } catch (e) {
      console.error('Failed to load receivables', e);
      throw e;
    } finally {
      commit(SET_LOADING_RECEIVABLE, false);
    }
  },

  async [LOAD_OUTSTANDING_RECEIVABLES]({ commit }, customerId?: number) {
    commit(SET_LOADING_RECEIVABLE, true);
    try {
      const data = await ReceivableService.fetchOutstanding(customerId);
      commit(SET_OUTSTANDING_RECEIVABLES, data);
    } catch (e) {
      console.error('Failed to load outstanding receivables', e);
      throw e;
    } finally {
      commit(SET_LOADING_RECEIVABLE, false);
    }
  },

  async [LOAD_RECEIVABLE_SUMMARY]({ commit }) {
    commit(SET_LOADING_RECEIVABLE_SUMMARY, true);
    try {
      const data = await ReceivableService.fetchSummary();
      commit(SET_RECEIVABLE_SUMMARY, data);
    } catch (e) {
      console.error('Failed to load receivable summary', e);
      throw e;
    } finally {
      commit(SET_LOADING_RECEIVABLE_SUMMARY, false);
    }
  },

  async [LOAD_RECEIVABLE_DETAIL]({ commit }, id: number) {
    commit(SET_LOADING_RECEIVABLE, true);
    try {
      const data = await ReceivableService.fetchById(id);
      commit(SET_SELECTED_RECEIVABLE, data);
      return data;
    } catch (e) {
      console.error('Failed to load receivable detail', e);
      throw e;
    } finally {
      commit(SET_LOADING_RECEIVABLE, false);
    }
  },

  async [ADD_RECEIVABLE_PAYMENT](
    { commit, dispatch },
    { id, payload }: { id: number; payload: ReceivablePaymentPayload }
  ) {
    commit(SET_LOADING_RECEIVABLE_PAYMENT, true);
    try {
      const updated = await ReceivableService.addPayment(id, payload);
      commit(SET_SELECTED_RECEIVABLE, updated);
      commit(SET_HASSAVED, true);

      // Refresh list & summary
      await Promise.all([
        dispatch(LOAD_RECEIVABLES),
        dispatch(LOAD_RECEIVABLE_SUMMARY),
      ]);

      setTimeout(() => {
        commit(SET_HASSAVED, false);
      }, 2000);

      return updated;
    } catch (e) {
      console.error('Failed to add receivable payment', e);
      throw e;
    } finally {
      commit(SET_LOADING_RECEIVABLE_PAYMENT, false);
    }
  },
};

export default actions;

