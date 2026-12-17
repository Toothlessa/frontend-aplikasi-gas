import { computed, reactive, ref } from 'vue';
import store from '@/store/store';
import {
  LOAD_RECEIVABLES,
  LOAD_OUTSTANDING_RECEIVABLES,
  LOAD_RECEIVABLE_SUMMARY,
  LOAD_RECEIVABLE_DETAIL,
  CREATE_MANUAL_RECEIVABLE,
  ADD_RECEIVABLE_PAYMENT,
  VOID_RECEIVABLE,
} from '@/store/storeconstant';
import {
  Receivable,
  ReceivableManualPayload,
  ReceivablePaymentPayload,
  ReceivableSummary,
  ReceivableVoidPayload,
  headerReceivable,
} from '@/types';

export function useReceivable() {
  /* ----------------------------------------------------*
   * REACTIVE STATE & DIALOGS                            *
   * ----------------------------------------------------*/
  const searchQuery = ref<string | null>('');
  const statusFilter = ref<string>('ALL'); // ALL, OUTSTANDING, UNPAID, PARTIAL, PAID
  const selectedCustomerId = ref<number | null>(null);

  const dialogDetail = ref(false);
  const dialogPayment = ref(false);
  const dialogVoid = ref(false);
  const dialogManual = ref(false);
  const voidTarget = ref<Receivable | null>(null);
  const voidReason = ref('');

  const todayISO = () => new Date().toISOString().slice(0, 10);

  const createEmptyManualForm = (): ReceivableManualPayload => ({
    customer_id: null,
    invoice_date: todayISO(),
    due_date: '',
    total_amount: 0,
    paid_amount: 0,
    notes: '',
    payment_method_id: null,
    items: [],
  });

  const manualForm = reactive<ReceivableManualPayload>(createEmptyManualForm());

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
  const loadingVoid = computed<boolean>(() => store.state.receivable.loadingVoid);
  const loadingCreate = computed<boolean>(() => store.state.receivable.loadingCreate);
  const hasSaved = computed<boolean>(() => store.state.receivable.hasSaved);
  const hasVoided = computed<boolean>(() => store.state.receivable.hasVoided);
  const hasCreated = computed<boolean>(() => store.state.receivable.hasCreated);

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

    if (searchQuery.value?.trim()) {
      const q = searchQuery.value.toLowerCase().trim();
      list = list.filter((r) => {
        const inv = r.invoice_number?.toLowerCase() || '';
        const trx = r.trx_number?.toLowerCase() || '';
        const cust = r.customer?.customer_name?.toLowerCase() || '';
        const nik = r.customer?.nik?.toLowerCase() || '';
        return inv.includes(q) || trx.includes(q) || cust.includes(q) || nik.includes(q);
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
      case 'VOID':
        return 'error';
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
      case 'VOID':
        return 'VOID';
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
      case 'VOID':
        return 'mdi-cancel';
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

  const openVoidDialog = (item: Receivable) => {
    voidTarget.value = item;
    voidReason.value = '';
    dialogVoid.value = true;
  };

  const closeVoidDialog = () => {
    dialogVoid.value = false;
    setTimeout(() => {
      voidTarget.value = null;
      voidReason.value = '';
    }, 300);
  };

  const openManualDialog = () => {
    Object.assign(manualForm, createEmptyManualForm());
    const defaultMethod = getDefaultPaymentMethod();
    manualForm.payment_method_id = defaultMethod?.id ?? null;
    dialogManual.value = true;
  };

  const closeManualDialog = () => {
    dialogManual.value = false;
  };

  const submitManual = async (formData: ReceivableManualPayload) => {
    const payload: ReceivableManualPayload = {
      ...formData,
      customer_id: formData.customer_id ? Number(formData.customer_id) : null,
      total_amount: Number(formData.total_amount ?? 0),
      due_date: formData.due_date ? formData.due_date : null,
      paid_amount: Number(formData.paid_amount ?? 0),
      payment_method_id: formData.payment_method_id
        ? Number(formData.payment_method_id)
        : null,
      items: (formData.items ?? [])
        .filter((item) => item.item_id)
        .map((item) => ({
          item_id: Number(item.item_id),
          qty: Number(item.qty),
          price: Number(item.price),
        })),
    };

    const result = await store.dispatch(
      `receivable/${CREATE_MANUAL_RECEIVABLE}`,
      payload
    );
    dialogManual.value = false;
    return result;
  };

  const submitVoid = async () => {
    if (!voidTarget.value) return;
    const payload: ReceivableVoidPayload = { reason: voidReason.value || null };
    const result = await store.dispatch(`receivable/${VOID_RECEIVABLE}`, {
      id: voidTarget.value.id,
      reason: payload.reason,
    });
    dialogVoid.value = false;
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
    dialogVoid,
    dialogManual,
    voidTarget,
    voidReason,
    paymentForm,
    manualForm,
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
    loadingVoid,
    loadingCreate,
    hasSaved,
    hasVoided,
    hasCreated,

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
    openVoidDialog,
    closeVoidDialog,
    submitVoid,
    openManualDialog,
    closeManualDialog,
    submitManual,
  };
}

