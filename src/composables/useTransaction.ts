import store from "@/store/store";
import {
  CREATE_TRANSACTION,
  LOAD_LAST_30_DAYS_TRANSACTION,
  LOAD_OUTSTANDING_TRANSACTION,
  LOAD_TRANSACTION_BY_DATE,
  VOID_TRANSACTION
} from "@/store/storeconstant";
import {
  headerOutstanding,
  headerTransaction,
  Transaction,
  FulfillmentType
} from "@/types/Transaction";
import { computed, reactive, ref } from "vue";
import { useTheme } from "vuetify/lib/framework.mjs";

export function useTransaction() {
  const theme = useTheme();

  /* ----------------------------------------------------*
   * CONSTANTS                                           *
   * ----------------------------------------------------*/
  const search = ref("");
  const editedIndex = ref(-1);

  // Dialogs
  const DialogDate = ref(false);
  const DialogUpdate = ref(false);
  const DialogUpdateDescription = ref(false);
  const DialogVoid = ref(false);
  const voidTarget = ref<Transaction | null>(null);
  const voidReason = ref('');
  const loadingVoid = ref(false);

  // UI State
  const isEditAmt = ref(false);
  const isEditing = ref(false);
  const isSend = ref(false);
  const fieldDisabled = ref(true);
  const alert = ref(false);

  // Date Filter
  const dateTitle = ref("");
  const pickDate = ref(new Date());

  // Table Headers
  const headersLocal = headerTransaction;
  const headersOutsandingLocal = headerOutstanding;

  const transactionUpdate = reactive<Partial<Transaction>>({});
  const transactionUpdateDescription = reactive<Partial<Transaction>>({});

  /* -----------------------------------------------------*
   * LOCALS FUNCTIONS                                     *
   * -----------------------------------------------------*/
  const getDefaultPaymentMethodId = (): number | null => {
    const methods = store.state.paymentmethod.activePaymentMethods;
    const cash = methods.find((method) => method.code === 'CASH');
    return cash?.id ?? methods[0]?.id ?? null;
  };

  const transactionData = reactive<Partial<Transaction>>({
    amount: 19000,
    quantity: null,
    stock: 0,
    total: 0,
    description: "",
    customer_id: null,
    item_id: store.getters['masteritem/getMItemsGasIsi']?.[0]?.id ?? undefined,
    payment_method: 'CASH',
    payment_method_id: getDefaultPaymentMethodId(),
    paid_amount: null,
    fulfillment_type: 'STANDARD',
  });

  const getDefaultItem = (currentItemId?: Transaction['item_id']): Partial<Transaction> => {
    const defaultGasItemId = store.getters['masteritem/getMItemsGasIsi']?.[0]?.id;
    return {
      id: null,
      quantity: null,
      stock: 0,
      amount: 19000,
      total: 0,
      description: "",
      item_id: currentItemId ?? transactionData.item_id ?? defaultGasItemId,
      stockId: 0,
      customer_id: null,
      payment_method: 'CASH',
      payment_method_id: getDefaultPaymentMethodId(),
      paid_amount: null,
      fulfillment_type: 'STANDARD',
    };
  };

  // Price Options
  const price = [
    { name: "Rp 16.000", value: 16000 },
    { name: "Rp 17.000", value: 17000 },
    { name: "Rp 18.000", value: 18000 },
    { name: "Rp 19.000", value: 19000 },
    { name: "Rp 20.000", value: 20000 }
  ];

  const calculatedTotal = computed(() => (Number(transactionData.amount) || 0) * (Number(transactionData.quantity) || 0));
  const remainingReceivable = computed(() => Math.max(calculatedTotal.value - (Number(transactionData.paid_amount) || 0), 0));

  const calculatedUpdateTotal = computed(() => (Number(transactionUpdate.amount) || 0) * (Number(transactionUpdate.quantity) || 0));
  const remainingUpdateReceivable = computed(() => Math.max(calculatedUpdateTotal.value - (Number(transactionUpdate.paid_amount) || 0), 0));

  const resetTransactionData = () => {
    const defaultGasItemId = store.getters['masteritem/getMItemsGasIsi']?.[0]?.id;
    const currentItemId = transactionData.item_id ?? defaultGasItemId;

    // Langsung assign default tanpa delete key
    Object.assign(transactionData, {
      id: null,
      quantity: null,
      stock: 0,
      amount: 19000,
      total: 0,
      description: "",
      customer_id: null,
      stockId: 0,
      item_id: currentItemId, // Pertahankan item_id yang aktif
      payment_method: 'CASH',
      payment_method_id: getDefaultPaymentMethodId(),
      paid_amount: null,
      fulfillment_type: 'STANDARD',
    });

    editedIndex.value = -1;
    isSend.value = false;
  };

  const resetTransactionUpdate = () => {
    Object.assign(transactionUpdate, getDefaultItem());
    editedIndex.value = -1;
    isSend.value = false;
  };

  const getColorByDescription = (description: string | null) => {
    if (!description) return "grey";

    const text = description.toLowerCase();
    if (text.startsWith("kirim")) return "cyan";
    if (text.startsWith("titip")) return "orange";
    if (text.startsWith("pisah")) return "deep-purple";
    if (text.startsWith("uang")) return "amber";
    if (text.startsWith("done")) return "green";
    return "yellow";
  };

  const getDateOptions = (dateConv: Date) => {
    const date = new Date(dateConv);
    date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
    return date.toISOString().split("T")[0];
  };

  const fulfillmentOptions = [
    { label: 'Ambil', value: 'STANDARD' as FulfillmentType, icon: 'mdi-store-check-outline', color: 'teal-darken-2' },
    { label: 'Titip', value: 'TITIP' as FulfillmentType, icon: 'mdi-gas-cylinder', color: 'orange-darken-3' },
    { label: 'Kirim', value: 'KIRIM' as FulfillmentType, icon: 'mdi-truck-delivery-outline', color: 'indigo-darken-2' },
  ];

  const onFulfillmentTypeChange = (type: FulfillmentType) => {
    transactionData.fulfillment_type = type;
    if (type === 'KIRIM') {
      transactionData.amount = 20000;
    } else if (transactionData.amount === 20000) {
      transactionData.amount = 19000;
    }
  };

  const isPartialPayment = (item: any, value?: any): boolean => {
    if (!item && !value) return false;
    const raw = item?.raw || item || {};

    const pm = String(raw.payment_method || raw.paymentMethod || raw.payment_type || value || '').toUpperCase();
    const ps = String(raw.payment_status || raw.paymentStatus || '').toUpperCase();
    const status = String(raw.status || '').toUpperCase();

    // Calculate total amount and paid amount
    const totalAmount = Number(raw.total || ((Number(raw.amount || 0)) * (Number(raw.quantity || 0))) || 0);
    const paidAmount = (raw.paid_amount !== undefined && raw.paid_amount !== null) ? Number(raw.paid_amount) : null;

    // 1. Check Paid-in-Full indicators FIRST
    const hasZeroRemaining = (raw.remaining_amount !== undefined && raw.remaining_amount !== null && Number(raw.remaining_amount) <= 0) ||
      (raw.sisa !== undefined && raw.sisa !== null && Number(raw.sisa) <= 0) ||
      (raw.receivable && raw.receivable.remaining_amount !== undefined && Number(raw.receivable.remaining_amount) <= 0);

    const isPaidCoversTotal = totalAmount > 0 && paidAmount !== null && paidAmount >= totalAmount;

    const isStatusPaid = ps === 'PAID' || status === 'PAID' || (raw.receivable && String(raw.receivable.status).toUpperCase() === 'PAID');

    const hasReceivablesList = Array.isArray(raw.receivables) && raw.receivables.length > 0;
    const allReceivablesPaid = hasReceivablesList && raw.receivables.every((r: any) => String(r.status).toUpperCase() === 'PAID' || Number(r.remaining_amount) <= 0);

    if (isPaidCoversTotal || isStatusPaid || (hasZeroRemaining && !['UNPAID', 'PARTIAL'].includes(ps)) || allReceivablesPaid) {
      return false; // Confirmed LUNAS!
    }

    // Explicit cash/transfer payment method with no remaining balance is LUNAS
    const isExplicitCash = ['CASH', 'TUNAI', 'TRANSFER', 'QRIS', 'DEBIT'].includes(pm);
    if (isExplicitCash) {
      const hasPositiveRemaining = (raw.remaining_amount !== undefined && Number(raw.remaining_amount) > 0) ||
        (raw.sisa !== undefined && Number(raw.sisa) > 0) ||
        (raw.receivable && Number(raw.receivable.remaining_amount) > 0 && String(raw.receivable.status).toUpperCase() !== 'PAID');
      if (!hasPositiveRemaining) {
        return false; // Confirmed LUNAS!
      }
    }

    // 2. Check Partial / Belum Lunas indicators
    if (['PARTIAL', 'TEMPO', 'CICIL', 'UNPAID', 'CREDIT'].includes(pm)) {
      return true;
    }

    if (['PARTIAL', 'UNPAID', 'TEMPO', 'CICIL'].includes(ps) || ['PARTIAL', 'UNPAID', 'TEMPO', 'CICIL'].includes(status)) {
      return true;
    }

    if (raw.receivable) {
      const recRemaining = Number(raw.receivable.remaining_amount);
      const recStatus = String(raw.receivable.status || '').toUpperCase();
      if (recRemaining > 0 || (recStatus && recStatus !== 'PAID')) {
        return true;
      }
    }

    if (hasReceivablesList) {
      const anyUnpaid = raw.receivables.some((r: any) => Number(r.remaining_amount) > 0 || String(r.status || '').toUpperCase() !== 'PAID');
      if (anyUnpaid) return true;
    }

    if (raw.remaining_amount !== undefined && raw.remaining_amount !== null && Number(raw.remaining_amount) > 0) {
      return true;
    }

    if (raw.sisa !== undefined && raw.sisa !== null && Number(raw.sisa) > 0) {
      return true;
    }

    if (totalAmount > 0 && paidAmount !== null && paidAmount < totalAmount) {
      return true;
    }

    if (raw.is_paid === false || raw.is_paid === 0 || raw.isPaid === false) {
      return true;
    }

    return false;
  };

  const isVoidTransaction = (item?: Transaction | null): boolean =>
    String(item?.status ?? '').toUpperCase() === 'VOID';

  const editTransaction = (item: Transaction) => {
    if (isVoidTransaction(item)) {
      return;
    }

    console.log("ITEM DATA:", item);
    editedIndex.value = transactions.value.findIndex(t => t.id === item.id);
    const isPartial = isPartialPayment(item);
    const itemTotal = Number(item.total || ((Number(item.amount) || 0) * (Number(item.quantity) || 0)));
    const receivablePayments =
      item.receivable?.receivable_payments ?? item.receivable?.receivable_payment ?? [];
    const firstPayment = receivablePayments[0];

    Object.assign(transactionUpdate, {
      ...item,
      total: itemTotal,
      payment_method: isPartial ? 'PARTIAL' : (item.payment_method === 'PARTIAL' ? 'CASH' : (item.payment_method || 'CASH')),
      payment_method_id:
        firstPayment?.payment_method_id ??
        item.payment_method_id ??
        getDefaultPaymentMethodId(),
      paid_amount: isPartial ? (item.paid_amount ?? 0) : (item.paid_amount ?? itemTotal),
      fulfillment_type: item.fulfillment_type ?? 'STANDARD',
    });

    // Ensure customer_id is assigned as a number, as backend might return string
    if (item.customer_id) {
      transactionUpdate.customer_id = Number(item.customer_id);
    } else if (!transactionUpdate.customer_id && item.customer?.id) {
      transactionUpdate.customer_id = Number(item.customer.id);
    }

    if (item.item_id) {
      transactionUpdate.item_id = Number(item.item_id);
    } else {
      transactionUpdate.item_id = transactionData.item_id ?? store.getters['masteritem/getMItemsGasIsi']?.[0]?.id;
    }

    console.log("transactionUpdate.customer_id:", transactionUpdate.customer_id);
    DialogUpdate.value = true;
  };

  const close = () => {
    DialogUpdate.value = false;
    setTimeout(() => {
      resetTransactionData();
      resetTransactionUpdate();
      editedIndex.value = -1;
    }, 300);
  };

  const openVoidDialog = (item: Transaction) => {
    if (isVoidTransaction(item)) {
      return;
    }

    voidTarget.value = item;
    voidReason.value = item.description ?? '';
    DialogVoid.value = true;
  };

  const closeVoidDialog = () => {
    DialogVoid.value = false;
    setTimeout(() => {
      voidTarget.value = null;
      voidReason.value = '';
    }, 300);
  };

  const submitVoid = async () => {
    if (!voidTarget.value?.id) return;

    loadingVoid.value = true;
    try {
      return await store.dispatch(`transaction/${VOID_TRANSACTION}`, {
        id: voidTarget.value.id,
        reason: voidReason.value || null,
      });
    } finally {
      loadingVoid.value = false;
    }
  };

  const checkIsSend = () => {
    transactionData.amount = isSend.value ? 19000 : 20000;
  };

  /* ----------------------------------------------------*
   * STATE - VARIABLE                                    *
   * ----------------------------------------------------*/
  const loading = computed(
    () => store.getters["transaction/loading"]
  );

  const loadingData = computed(
    () => store.state.transaction.loadingData
  );

  const loadingButtonSave = computed(
    () => store.getters["transaction/loadingButtonCreate"]
  );

  const loadingButtonUpdate = computed(
    () => store.getters["transaction/loadingButtonUpdate"]
  );

  /* ---------------------------------------------------*
  * STATE - DATA                                        *
  * ----------------------------------------------------*/

  const hasSaved = computed(
    () => store.getters["transaction/hasSaved"]
  );

  const transactionWarnings = computed(
    () => store.state.transaction.lastWarnings
  );

  const isSaveDisabled = computed(
    () => !(transactionData.customer_id && transactionData.quantity && transactionData.item_id)
  );

  const isUpdateDisabled = computed(
    () => !(transactionUpdate.customer_id && transactionUpdate.quantity)
  );

  const transactions = computed<Transaction[]>(
    () => store.getters["transaction/transactions"]
  );

  const outstandingTransaction = computed(
    () => store.state.transaction.outstandingTransaction
  );

  const last30DaysTransaction = computed(
    () => store.state.transaction.dailySaleTransaction
  );

  /* ----------------------------------------------------
   * ACTIONS
   * ---------------------------------------------------- */
  const fetchLast30DaysSale = () => store.dispatch(`transaction/${LOAD_LAST_30_DAYS_TRANSACTION}`);
  const fetchOustandingTransaction = () => store.dispatch(`transaction/${LOAD_OUTSTANDING_TRANSACTION}`);
  const createTransaction = (postData: Transaction) => store.dispatch(`transaction/${CREATE_TRANSACTION}`, postData);
  const updateDescriptionTransaction = () => store.dispatch(`transaction/${CREATE_TRANSACTION}`, transactionUpdateDescription);
  const getTransactionByDate = () => store.dispatch(`transaction/${LOAD_TRANSACTION_BY_DATE}`, getDateOptions(pickDate.value ?? new Date()));


  /* ----------------------------------------------------
   * RETURN API
   * ---------------------------------------------------- */
  return {
    // theme
    theme,

    // dialogs
    DialogDate,
    DialogUpdate,
    DialogUpdateDescription,
    DialogVoid,
    voidTarget,
    voidReason,
    loadingVoid,

    // state
    search,
    editedIndex,
    transactionData,
    transactionUpdate,
    transactionUpdateDescription,
    isEditAmt,
    isEditing,
    isSend,
    hasSaved,
    transactionWarnings,
    loadingButtonSave,
    loadingButtonUpdate,
    fieldDisabled,
    alert,

    // headers & static
    headersLocal,
    headersOutsandingLocal,
    price,

    // date
    dateTitle,
    pickDate,

    // computed
    transactions,
    outstandingTransaction,
    last30DaysTransaction,
    loading,
    loadingData,
    isSaveDisabled,
    isUpdateDisabled,
    calculatedTotal,
    remainingReceivable,
    calculatedUpdateTotal,
    remainingUpdateReceivable,

    // utilities
    getColorByDescription,
    getDateOptions,
    isPartialPayment,
    isVoidTransaction,

    resetTransactionData,
    resetTransactionUpdate,

    // actions
    createTransaction,
    updateDescriptionTransaction,
    editTransaction,
    close,
    openVoidDialog,
    closeVoidDialog,
    submitVoid,
    checkIsSend,
    getTransactionByDate,
    fetchOustandingTransaction,
    fetchLast30DaysSale,

    fulfillmentOptions,
    onFulfillmentTypeChange,
  };
}
