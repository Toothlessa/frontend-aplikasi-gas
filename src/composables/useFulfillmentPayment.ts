import { computed, reactive } from 'vue';
import { usePaymentMethod } from '@/composables/usePaymentMethod';
import type { FulfillmentPayment, PaymentMethod } from '@/types';

export interface FulfillmentPaymentFormState {
  enabled: boolean;
  amount: number;
  payment_method_id: number | null;
  payment_method: string;
}

/**
 * State form pembayaran yang dipakai bersama oleh modal pemenuhan pengiriman,
 * pengambilan titip tabung, dan aksi cepat dashboard.
 */
export function useFulfillmentPayment() {
  const { activePaymentMethods, loadActivePaymentMethods } = usePaymentMethod();

  const form = reactive<FulfillmentPaymentFormState>({
    enabled: false,
    amount: 0,
    payment_method_id: null,
    payment_method: 'CASH',
  });

  const paymentMethodOptions = computed(() =>
    activePaymentMethods.value.map((method) => ({
      title: `${method.name} (${method.code})`,
      value: method.id,
    }))
  );

  const getDefaultPaymentMethod = (): PaymentMethod | null => {
    const methods = activePaymentMethods.value;
    return methods.find((method) => method.code === 'CASH') ?? methods[0] ?? null;
  };

  const applyDefaultPaymentMethod = () => {
    const current = activePaymentMethods.value.find(
      (method) => method.id === form.payment_method_id
    );
    if (current) {
      form.payment_method = current.code;
      return;
    }

    const method = getDefaultPaymentMethod();
    if (method) {
      form.payment_method_id = method.id;
      form.payment_method = method.code;
    }
  };

  const resetPayment = (remainingAmount: number) => {
    form.enabled = false;
    form.amount = remainingAmount > 0 ? remainingAmount : 0;
    form.payment_method_id = null;
    form.payment_method = 'CASH';
    applyDefaultPaymentMethod();
  };

  const fillPaymentFull = (remainingAmount: number) => {
    if (remainingAmount <= 0) return;
    form.enabled = true;
    form.amount = remainingAmount;
    applyDefaultPaymentMethod();
  };

  const onTogglePayment = (remainingAmount: number) => {
    if (!form.enabled) return;
    if (remainingAmount > 0 && Number(form.amount) <= 0) {
      form.amount = remainingAmount;
    }
    applyDefaultPaymentMethod();
  };

  const buildPayment = (remainingAmount: number): FulfillmentPayment | undefined => {
    if (!form.enabled || remainingAmount <= 0) return undefined;

    const amount = Number(form.amount);
    if (!Number.isFinite(amount) || amount <= 0) return undefined;

    const selected = activePaymentMethods.value.find(
      (method) => method.id === form.payment_method_id
    );

    return {
      amount: Math.min(amount, remainingAmount),
      payment_method_id: form.payment_method_id ?? null,
      payment_method: selected?.code ?? form.payment_method,
    };
  };

  return {
    paymentForm: form,
    paymentMethodOptions,
    activePaymentMethods,
    loadActivePaymentMethods,
    resetPayment,
    fillPaymentFull,
    onTogglePayment,
    buildPayment,
  };
}
