import { computed, reactive } from 'vue';
import store from '@/store/store';
import {
  CREATE_PAYMENT_METHOD,
  DEACTIVATE_PAYMENT_METHOD,
  LOAD_ACTIVE_PAYMENT_METHODS,
  LOAD_PAYMENT_METHODS,
  UPDATE_PAYMENT_METHOD,
} from '@/store/storeconstant';
import { PaymentMethod, PaymentMethodPayload } from '@/types';

const emptyForm = (): PaymentMethodPayload => ({
  code: '',
  name: '',
  is_active: true,
  sort_order: 0,
});

export function usePaymentMethod() {
  const form = reactive<PaymentMethodPayload>(emptyForm());

  const paymentMethods = computed<PaymentMethod[]>(
    () => store.state.paymentmethod.paymentMethods
  );
  const activePaymentMethods = computed<PaymentMethod[]>(
    () => store.state.paymentmethod.activePaymentMethods
  );
  const loading = computed(() => store.state.paymentmethod.loading);
  const loadingButtonCreate = computed(
    () => store.state.paymentmethod.loadingButtonCreate
  );
  const loadingButtonUpdate = computed(
    () => store.state.paymentmethod.loadingButtonUpdate
  );
  const hasSaved = computed(() => store.state.paymentmethod.hasSaved);

  const resetForm = () => Object.assign(form, emptyForm());

  const setForm = (paymentMethod: PaymentMethod) => {
    Object.assign(form, {
      code: paymentMethod.code,
      name: paymentMethod.name,
      is_active: paymentMethod.is_active,
      sort_order: paymentMethod.sort_order,
    });
  };

  const loadPaymentMethods = () =>
    store.dispatch(`paymentmethod/${LOAD_PAYMENT_METHODS}`);

  const loadActivePaymentMethods = () =>
    store.dispatch(`paymentmethod/${LOAD_ACTIVE_PAYMENT_METHODS}`);

  const createPaymentMethod = (payload: PaymentMethodPayload) =>
    store.dispatch(`paymentmethod/${CREATE_PAYMENT_METHOD}`, payload);

  const updatePaymentMethod = (id: number, payload: PaymentMethodPayload) =>
    store.dispatch(`paymentmethod/${UPDATE_PAYMENT_METHOD}`, { id, payload });

  const deactivatePaymentMethod = (id: number) =>
    store.dispatch(`paymentmethod/${DEACTIVATE_PAYMENT_METHOD}`, id);

  return {
    form,

    paymentMethods,
    activePaymentMethods,
    loading,
    loadingButtonCreate,
    loadingButtonUpdate,
    hasSaved,

    resetForm,
    setForm,
    loadPaymentMethods,
    loadActivePaymentMethods,
    createPaymentMethod,
    updatePaymentMethod,
    deactivatePaymentMethod,
  };
}
