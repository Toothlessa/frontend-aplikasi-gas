import { computed, reactive, ref } from 'vue';
import store from '@/store/store';
import {
  LOAD_RECEIVABLES,
  LOAD_OUTSTANDING_RECEIVABLES,
  LOAD_RECEIVABLE_SUMMARY,
  LOAD_RECEIVABLE_DETAIL,
  ADD_RECEIVABLE_PAYMENT,
} from '@/store/storeconstant';
import {
  Receivable,
  ReceivablePaymentPayload,
  ReceivableSummary,
  headerReceivable,
} from '@/types';

export function useReceivable() {
  /* ----------------------------------------------------*
   * REACTIVE STATE & DIALOGS                            *
   * ----------------------------------------------------*/
  const searchQuery = ref('');
  const statusFilter = ref<string>('ALL'); // ALL, OUTSTANDING, UNPAID, PARTIAL, PAID
  const selectedCustomerId = ref<number | null>(null);

  const dialogDetail = ref(false);
  const dialogPayment = ref(false);

  const paymentForm = reactive<ReceivablePaymentPayload>({
    amount: 0,
    payment_method: 'CASH',
    payment_method_id: null,
    description: '',
  });

  const activeReceivable = ref<Receivable | null>(null);

  const getDefaultPaymentMethod = () => {
    const methods = store.state.paymentmethod.activePaymentMethods;
    return methods.find((method) => method.code === 'CASH') ?? methods[0] ?? null;
  };

  /* ----------------------------------------------------*
   * COMPUTED PROPERTIES FROM STORE                      *
   * ----------------------------------------------------*/
  const receivables = computed<Receivable[]>(() => store.state.receivable.receivables);
  const outstandingReceivables = computed<Receivable[]>(() => store.state.receivable.outstandingReceivables);
  const summary = computed<ReceivableSummary | null>(() => store.state.receivable.summary);
  const selectedReceivable = computed<Receivable | null>(() => store.state.receivable.selectedReceivable);

  const loading = computed<boolean>(() => store.state.receivable.loading);
  const loadingSummary = computed<boolean>(() => store.state.receivable.loadingSummary);
  const loadingPayment = computed<boolean>(() => store.state.receivable.loadingPayment);
  const hasSaved = computed<boolean>(() => store.state.receivable.hasSaved);

  /* ----------------------------------------------------*
   * FILTERED RECEIVABLES (CLIENT-SIDE SEARCH & FILTER)  *
   * ----------------------------------------------------*/
  const filteredReceivables = computed<Receivable[]>(() => {
    let list = receivables.value;

    if (statusFilter.value === 'OUTSTANDING') {
      list = list.filter((r) => r.status === 'UNPAID' || r.status === 'PARTIAL');
    } else if (statusFilter.value !== 'ALL') {
      list = list.filter((r) => r.status === statusFilter.value);
    }

    if (selectedCustomerId.value) {
      list = list.filter((r) => r.customer?.id === selectedCustomerId.value || r.customer_id === selectedCustomerId.value);
    }

    if (searchQuery.value.trim()) {
      const q = searchQuery.value.toLowerCase().trim();
      list = list.filter((r) => {
        const inv = r.invoice_number?.toLowerCase() || '';
        const cust = r.customer?.customer_name?.toLowerCase() || '';
        const nik = r.customer?.nik?.toLowerCase() || '';
        return inv.includes(q) || cust.includes(q) || nik.includes(q);
      });
    }

    return list;
  });

  /* ----------------------------------------------------*
   * UI HELPERS                                          *
   * ----------------------------------------------------*/
  const getStatusColor = (status?: string): string => {
    switch (status?.toUpperCase()) {
      case 'PAID':
        return 'teal-darken-1';
      case 'PARTIAL':
        return 'amber-darken-2';
      case 'UNPAID':
        return 'red-darken-1';
      default:
        return 'grey';
    }
  };

  const getStatusText = (status?: string): string => {
    switch (status?.toUpperCase()) {
      case 'PAID':
        return 'Lunas';
      case 'PARTIAL':
        return 'Sebagian';
      case 'UNPAID':
        return 'Belum Bayar';
      default:
        return status || '-';
    }
  };

  const getStatusIcon = (status?: string): string => {
    switch (status?.toUpperCase()) {
      case 'PAID':
        return 'mdi-check-circle-outline';
      case 'PARTIAL':
        return 'mdi-progress-clock';
      case 'UNPAID':
        return 'mdi-clock-alert-outline';
      default:
        return 'mdi-help-circle-outline';
    }
  };

  const calcProgress = (item: Receivable): number => {
    if (!item.total_amount || item.total_amount <= 0) return 0;
    const pct = Math.round((item.paid_amount / item.total_amount) * 100);
    return Math.min(Math.max(pct, 0), 100);
  };

  /* ----------------------------------------------------*
   * ACTIONS & STORE DISPATCHES                          *
   * ----------------------------------------------------*/
  const fetchReceivables = (status?: string, customerId?: number) => {
    return store.dispatch(`receivable/${LOAD_RECEIVABLES}`, { status, customerId });
  };

  const fetchOutstanding = (customerId?: number) => {
    return store.dispatch(`receivable/${LOAD_OUTSTANDING_RECEIVABLES}`, customerId);
  };

  const fetchSummary = () => {
    return store.dispatch(`receivable/${LOAD_RECEIVABLE_SUMMARY}`);
  };

  const fetchDetail = (id: number) => {
    return store.dispatch(`receivable/${LOAD_RECEIVABLE_DETAIL}`, id);
  };

  const openDetail = async (item: Receivable) => {
    activeReceivable.value = item;
    dialogDetail.value = true;
    try {
      const full = await fetchDetail(item.id);
      if (full) {
        activeReceivable.value = full;
      }
    } catch (e) {
      console.error('Error fetching detail', e);
    }
  };

  const openPayment = (item: Receivable) => {
    const defaultMethod = getDefaultPaymentMethod();

    activeReceivable.value = item;
    paymentForm.amount = item.remaining_amount > 0 ? item.remaining_amount : 0;
    paymentForm.payment_method = defaultMethod?.code ?? 'CASH';
    paymentForm.payment_method_id = defaultMethod?.id ?? null;
    paymentForm.description = '';
    dialogPayment.value = true;
  };

  const submitPayment = async () => {
    if (!activeReceivable.value) return;
    const selectedPaymentMethod = store.state.paymentmethod.activePaymentMethods.find(
      (method) => method.id === paymentForm.payment_method_id
    );
    const payload = {
      ...paymentForm,
      payment_method: selectedPaymentMethod?.code ?? paymentForm.payment_method,
    };
    const result = await store.dispatch(`receivable/${ADD_RECEIVABLE_PAYMENT}`, {
      id: activeReceivable.value.id,
      payload,
    });
    dialogPayment.value = false;
    if (dialogDetail.value && result) {
      activeReceivable.value = result;
    }
    return result;
  };

  return {
    // State
    searchQuery,
    statusFilter,
    selectedCustomerId,
    dialogDetail,
    dialogPayment,
    paymentForm,
    activeReceivable,

    // Store State
    receivables,
    outstandingReceivables,
    summary,
    selectedReceivable,
    filteredReceivables,
    headerReceivable,

    // Loading & Feedback
    loading,
    loadingSummary,
    loadingPayment,
    hasSaved,

    // Helpers
    getStatusColor,
    getStatusText,
    getStatusIcon,
    calcProgress,

    // Actions
    fetchReceivables,
    fetchOutstanding,
    fetchSummary,
    fetchDetail,
    openDetail,
    openPayment,
    submitPayment,
  };
}

