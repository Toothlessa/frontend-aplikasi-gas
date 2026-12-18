import { GetterTree } from 'vuex';
import { RootState } from '@/store/types';
import { PaymentMethodState } from '@/types';

const getters: GetterTree<PaymentMethodState, RootState> = {
  paymentMethods: (state) => state.paymentMethods,
  activePaymentMethods: (state) => state.activePaymentMethods,
  loading: (state) => state.loading,
  loadingButtonCreate: (state) => state.loadingButtonCreate,
  loadingButtonUpdate: (state) => state.loadingButtonUpdate,
  hasSaved: (state) => state.hasSaved,
};

export default getters;
