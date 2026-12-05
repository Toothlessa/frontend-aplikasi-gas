import {
  SET_ACTIVE_PAYMENT_METHODS,
  SET_LOADING_PAYMENT_METHOD,
  SET_LOADING_PAYMENT_METHOD_CREATE,
  SET_LOADING_PAYMENT_METHOD_UPDATE,
  SET_PAYMENT_METHODS,
  SET_PAYMENT_METHOD_HAS_SAVED,
} from '@/store/storeconstant';
import { PaymentMethod, PaymentMethodState } from '@/types';
import { MutationTree } from 'vuex';

const mutations: MutationTree<PaymentMethodState> = {
  [SET_PAYMENT_METHODS](state, payload: PaymentMethod[]) {
    state.paymentMethods = payload;
  },
  [SET_ACTIVE_PAYMENT_METHODS](state, payload: PaymentMethod[]) {
    state.activePaymentMethods = payload;
  },
  [SET_LOADING_PAYMENT_METHOD](state, loading: boolean) {
    state.loading = loading;
  },
  [SET_LOADING_PAYMENT_METHOD_CREATE](state, loading: boolean) {
    state.loadingButtonCreate = loading;
  },
  [SET_LOADING_PAYMENT_METHOD_UPDATE](state, loading: boolean) {
    state.loadingButtonUpdate = loading;
  },
  [SET_PAYMENT_METHOD_HAS_SAVED](state, value: boolean) {
    state.hasSaved = value;
  },
};

export default mutations;
