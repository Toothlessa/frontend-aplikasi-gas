import { Module } from 'vuex';
import { RootState } from '@/store/types';
import { PaymentMethodState } from '@/types';
import actions from './actions';
import getters from './getters';
import mutations from './mutations';

const state = (): PaymentMethodState => ({
  paymentMethods: [],
  activePaymentMethods: [],
  loading: false,
  loadingButtonCreate: false,
  loadingButtonUpdate: false,
  hasSaved: false,
});

const paymentmethod: Module<PaymentMethodState, RootState> = {
  namespaced: true,
  state,
  mutations,
  getters,
  actions,
};

export default paymentmethod;
