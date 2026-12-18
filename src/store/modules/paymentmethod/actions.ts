import { PaymentMethodService } from '@/services/PaymentMethodService';
import {
  CREATE_PAYMENT_METHOD,
  DEACTIVATE_PAYMENT_METHOD,
  LOAD_ACTIVE_PAYMENT_METHODS,
  LOAD_PAYMENT_METHODS,
  SET_ACTIVE_PAYMENT_METHODS,
  SET_LOADING_PAYMENT_METHOD,
  SET_LOADING_PAYMENT_METHOD_CREATE,
  SET_LOADING_PAYMENT_METHOD_UPDATE,
  SET_PAYMENT_METHODS,
  SET_PAYMENT_METHOD_HAS_SAVED,
  UPDATE_PAYMENT_METHOD,
} from '@/store/storeconstant';
import { ActionTree } from 'vuex';
import { RootState } from '@/store/types';
import { PaymentMethodPayload, PaymentMethodState } from '@/types';

const showSaved = (commit: (type: string, payload?: unknown) => void) => {
  commit(SET_PAYMENT_METHOD_HAS_SAVED, true);
  setTimeout(() => {
    commit(SET_PAYMENT_METHOD_HAS_SAVED, false);
  }, 2000);
};

const actions: ActionTree<PaymentMethodState, RootState> = {
  async [LOAD_PAYMENT_METHODS]({ commit }) {
    commit(SET_LOADING_PAYMENT_METHOD, true);
    try {
      const data = await PaymentMethodService.fetchAll(false);
      commit(SET_PAYMENT_METHODS, data);
    } catch (error) {
      console.error('Failed to load payment methods', error);
      throw error;
    } finally {
      commit(SET_LOADING_PAYMENT_METHOD, false);
    }
  },

  async [LOAD_ACTIVE_PAYMENT_METHODS]({ commit }) {
    commit(SET_LOADING_PAYMENT_METHOD, true);
    try {
      const data = await PaymentMethodService.fetchAll(true);
      commit(SET_ACTIVE_PAYMENT_METHODS, data);
    } catch (error) {
      console.error('Failed to load active payment methods', error);
      throw error;
    } finally {
      commit(SET_LOADING_PAYMENT_METHOD, false);
    }
  },

  async [CREATE_PAYMENT_METHOD](
    { commit, dispatch },
    payload: PaymentMethodPayload
  ) {
    commit(SET_LOADING_PAYMENT_METHOD_CREATE, true);
    try {
      await PaymentMethodService.create(payload);
      await Promise.all([
        dispatch(LOAD_PAYMENT_METHODS),
        dispatch(LOAD_ACTIVE_PAYMENT_METHODS),
      ]);
      showSaved(commit);
    } catch (error) {
      console.error('Failed to create payment method', error);
      throw error;
    } finally {
      commit(SET_LOADING_PAYMENT_METHOD_CREATE, false);
    }
  },

  async [UPDATE_PAYMENT_METHOD](
    { commit, dispatch },
    { id, payload }: { id: number; payload: PaymentMethodPayload }
  ) {
    commit(SET_LOADING_PAYMENT_METHOD_UPDATE, true);
    try {
      await PaymentMethodService.update(id, payload);
      await Promise.all([
        dispatch(LOAD_PAYMENT_METHODS),
        dispatch(LOAD_ACTIVE_PAYMENT_METHODS),
      ]);
      showSaved(commit);
    } catch (error) {
      console.error('Failed to update payment method', error);
      throw error;
    } finally {
      commit(SET_LOADING_PAYMENT_METHOD_UPDATE, false);
    }
  },

  async [DEACTIVATE_PAYMENT_METHOD]({ commit, dispatch }, id: number) {
    commit(SET_LOADING_PAYMENT_METHOD_UPDATE, true);
    try {
      await PaymentMethodService.deactivate(id);
      await Promise.all([
        dispatch(LOAD_PAYMENT_METHODS),
        dispatch(LOAD_ACTIVE_PAYMENT_METHODS),
      ]);
      showSaved(commit);
    } catch (error) {
      console.error('Failed to deactivate payment method', error);
      throw error;
    } finally {
      commit(SET_LOADING_PAYMENT_METHOD_UPDATE, false);
    }
  },
};

export default actions;
