import { reactive, ref } from 'vue';
import { CustomerService } from '@/services/CustomerService';
import { MasterItemService } from '@/services/MasterItemService';
import { TitipTabungService, TitipTabungServiceError } from '@/services/TitipTabungService';
import type {
  Customer,
  MasterItem,
  Pengambilan,
  TitipTabung,
  TitipTabungFieldErrors,
  TitipTabungPayload,
  TitipTabungPengambilanPayload,
  TitipTabungRingkasan,
  TitipTabungStatus,
} from '@/types';
import { useFulfillmentPayment } from '@/composables/useFulfillmentPayment';
import {
  fillAmbilSemuaSisa,
  getTodayYYYYMMDD,
  splitValidationErrors,
} from '@/utils/titipTabungRules';
import { isRateLimitError, notifyRateLimit } from '@/utils/globalErrorNotifier';

export interface TitipTabungFormState {
  id: number | null;
  customer_id: number | null;
  item_id: number | null;
  jumlah: number;
  tanggal_titip: string;
  biaya: number | null;
  catatan: string;
  jumlah_diambil: number;
  status: TitipTabungStatus | '';
}

export interface PengambilanFormState {
  jumlah: number;
  tanggal_ambil: string;
  catatan: string;
}

const FORM_KNOWN_FIELDS = [
  'customer_id',
  'item_id',
  'jumlah',
  'tanggal_titip',
  'biaya',
  'catatan',
] as const;

const PENGAMBILAN_KNOWN_FIELDS = [
  'jumlah',
  'tanggal_ambil',
  'catatan',
  'payment.amount',
  'payment.payment_method_id',
  'payment.payment_method',
] as const;

const VOID_KNOWN_FIELDS = ['alasan'] as const;

function buildFullErrorMessages(error: unknown): string[] {
  if (error instanceof TitipTabungServiceError) {
    const msgs: string[] = [];
    if (error.errors && typeof error.errors === 'object') {
      for (const list of Object.values(error.errors)) {
        if (Array.isArray(list)) {
          msgs.push(...list);
        }
      }
    }
    if (error.message && !msgs.includes(error.message)) {
      msgs.unshift(error.message);
    }
    return msgs.length > 0 ? msgs : ['Terjadi kesalahan pada permintaan.'];
  }
  if (error instanceof Error) {
    return [error.message];
  }
  return ['Terjadi kesalahan yang tidak diketahui.'];
}

export function useTitipTabung() {
  const {
    paymentForm,
    paymentMethodOptions,
    activePaymentMethods,
    loadActivePaymentMethods,
    resetPayment,
    fillPaymentFull,
    onTogglePayment,
    buildPayment,
  } = useFulfillmentPayment();

  // List & Summary State
  const items = ref<TitipTabung[]>([]);
  const ringkasanList = ref<TitipTabungRingkasan[]>([]);
  const totalItems = ref(0);
  const page = ref(1);
  const perPage = ref(15);

  // Filters
  const filters = reactive<{
    status: TitipTabungStatus | '';
    tanggal_dari: string;
    tanggal_sampai: string;
    search: string;
  }>({
    status: '',
    tanggal_dari: '',
    tanggal_sampai: '',
    search: '',
  });

  // Loading & Error States
  const loadingList = ref(false);
  const loadingRingkasan = ref(false);
  const loadingDetail = ref(false);
  const loadingAction = ref(false);
  const loadingOptions = ref(false);
  const listError = ref<string | null>(null);

  // Dropdown Options
  const customerOptions = ref<Customer[]>([]);
  const gasItemOptions = ref<MasterItem[]>([]);

  // Notifications
  const snackbarSuccess = reactive({
    show: false,
    message: '',
  });
  const snackbarError = reactive({
    show: false,
    messages: [] as string[],
  });

  // Dialogs
  const dialogForm = ref(false);
  const dialogDetail = ref(false);
  const dialogPengambilan = ref(false);
  const dialogVoid = ref(false);
  const dialogConfirm = ref(false);

  const activeItem = ref<TitipTabung | null>(null);
  const detailItem = ref<TitipTabung | null>(null);
  const activePengambilan = ref<Pengambilan | null>(null);

  // Form Create/Edit
  const form = reactive<TitipTabungFormState>({
    id: null,
    customer_id: null,
    item_id: null,
    jumlah: 1,
    tanggal_titip: getTodayYYYYMMDD(),
    biaya: null,
    catatan: '',
    jumlah_diambil: 0,
    status: '',
  });

  const fieldErrors = ref<TitipTabungFieldErrors>({});
  const formNonFieldErrors = ref<string[]>([]);

  // Form Catat Pengambilan
  const pengambilanForm = reactive<PengambilanFormState>({
    jumlah: 1,
    tanggal_ambil: getTodayYYYYMMDD(),
    catatan: '',
  });
  const pengambilanFieldErrors = ref<TitipTabungFieldErrors>({});
  const pengambilanNonFieldErrors = ref<string[]>([]);

  // Form Void Pengambilan
  const voidReason = ref('');
  const voidFieldErrors = ref<TitipTabungFieldErrors>({});
  const voidNonFieldErrors = ref<string[]>([]);

  // Confirm Dialog State (hanya batalkan dan hapus)
  const confirmMode = ref<'batalkan' | 'hapus'>('batalkan');

  const notifySuccess = (message: string) => {
    snackbarSuccess.message = message;
    snackbarSuccess.show = true;
  };

  const notifyError = (error: unknown) => {
    if (isRateLimitError(error)) {
      notifyRateLimit(error);
      return;
    }

    snackbarError.messages = buildFullErrorMessages(error);
    snackbarError.show = true;
  };

  const fetchList = async () => {
    loadingList.value = true;
    listError.value = null;
    try {
      const response = await TitipTabungService.list({
        page: page.value,
        per_page: perPage.value,
        status: filters.status,
        tanggal_dari: filters.tanggal_dari,
        tanggal_sampai: filters.tanggal_sampai,
        search: filters.search,
      });
      items.value = response.data;
      totalItems.value = response.meta?.total ?? response.data.length;
    } catch (error) {
      listError.value =
        error instanceof Error ? error.message : 'Gagal memuat data titip tabung.';
    } finally {
      loadingList.value = false;
    }
  };

  const fetchRingkasan = async () => {
    loadingRingkasan.value = true;
    try {
      ringkasanList.value = await TitipTabungService.ringkasan();
    } catch (error) {
      notifyError(error);
    } finally {
      loadingRingkasan.value = false;
    }
  };

  const fetchDetail = async (id: number) => {
    loadingDetail.value = true;
    try {
      const fresh = await TitipTabungService.detail(id);
      detailItem.value = fresh;
    } catch (error) {
      notifyError(error);
    } finally {
      loadingDetail.value = false;
    }
  };

  const fetchDropdownOptions = async () => {
    loadingOptions.value = true;
    try {
      const [customers, gasItems] = await Promise.all([
        CustomerService.fetchCustomers(),
        MasterItemService.fetchItemGas(),
      ]);
      customerOptions.value = customers;
      gasItemOptions.value = gasItems;
    } catch (error) {
      notifyError(error);
    } finally {
      loadingOptions.value = false;
    }
  };

  const refreshAll = async () => {
    await Promise.all([fetchList(), fetchRingkasan()]);
  };

  const resetForm = () => {
    form.id = null;
    form.customer_id = null;
    form.item_id = null;
    form.jumlah = 1;
    form.tanggal_titip = getTodayYYYYMMDD();
    form.biaya = null;
    form.catatan = '';
    form.jumlah_diambil = 0;
    form.status = '';
    fieldErrors.value = {};
    formNonFieldErrors.value = [];
  };

  // const openCreateDialog = () => {
  //   resetForm();
  //   dialogForm.value = true;
  // };

  const openEditDialog = (item: TitipTabung) => {
    resetForm();
    form.id = item.id;
    form.customer_id = item.customer_id;
    form.item_id = item.item_id;
    form.jumlah = item.jumlah;
    form.tanggal_titip = item.tanggal_titip ? item.tanggal_titip.split('T')[0] : getTodayYYYYMMDD();
    form.biaya = item.biaya ?? null;
    form.catatan = item.catatan ?? '';
    form.jumlah_diambil = Number(item.jumlah_diambil ?? 0);
    form.status = item.status;
    dialogForm.value = true;
  };

  const openDetailDialog = async (item: TitipTabung) => {
    detailItem.value = item;
    dialogDetail.value = true;
    await fetchDetail(item.id);
  };

  const openPengambilanDialog = (item: TitipTabung) => {
    activeItem.value = item;
    const today = getTodayYYYYMMDD();
    const tglTitip = item.tanggal_titip ? item.tanggal_titip.split('T')[0] : today;
    pengambilanForm.jumlah = Number(item.sisa) > 0 ? 1 : 0;
    pengambilanForm.tanggal_ambil = today < tglTitip ? tglTitip : today;
    pengambilanForm.catatan = '';
    pengambilanFieldErrors.value = {};
    pengambilanNonFieldErrors.value = [];
    resetPayment(Number(item.receivable?.remaining_amount ?? 0));
    dialogPengambilan.value = true;
  };

  const onFillSemuaSisa = () => {
    if (!activeItem.value) return;
    pengambilanForm.jumlah = fillAmbilSemuaSisa(activeItem.value.sisa);
    const remaining = Number(activeItem.value.receivable?.remaining_amount ?? 0);
    if (remaining > 0) {
      fillPaymentFull(remaining);
    }
  };

  const openVoidDialog = (pengambilan: Pengambilan) => {
    activePengambilan.value = pengambilan;
    voidReason.value = '';
    voidFieldErrors.value = {};
    voidNonFieldErrors.value = [];
    dialogVoid.value = true;
  };

  const openConfirmDialog = (item: TitipTabung, mode: 'batalkan' | 'hapus') => {
    activeItem.value = item;
    confirmMode.value = mode;
    dialogConfirm.value = true;
  };

  const submitForm = async () => {
    loadingAction.value = true;
    fieldErrors.value = {};
    formNonFieldErrors.value = [];

    const payload: TitipTabungPayload = {
      customer_id: Number(form.customer_id),
      item_id: Number(form.item_id),
      jumlah: Number(form.jumlah),
      tanggal_titip: form.tanggal_titip,
      biaya:
        form.biaya !== null && form.biaya !== undefined && String(form.biaya) !== ''
          ? Number(form.biaya)
          : null,
      catatan: form.catatan && form.catatan.trim() !== '' ? form.catatan.trim() : null,
    };

    try {
      if (form.id) {
        await TitipTabungService.update(form.id, payload);
        notifySuccess('Data titip tabung berhasil diperbarui.');
      } else {
        await TitipTabungService.create(payload);
        notifySuccess('Data titip tabung berhasil ditambahkan.');
      }
      dialogForm.value = false;
      await refreshAll();
    } catch (error) {
      if (error instanceof TitipTabungServiceError && error.status === 422) {
        const split = splitValidationErrors(error.errors, FORM_KNOWN_FIELDS, error.message);
        fieldErrors.value = split.fieldErrors;
        formNonFieldErrors.value = split.nonFieldErrors;
      } else {
        notifyError(error);
      }
    } finally {
      loadingAction.value = false;
    }
  };

  const submitPengambilan = async () => {
    if (!activeItem.value) return;
    loadingAction.value = true;
    pengambilanFieldErrors.value = {};
    pengambilanNonFieldErrors.value = [];

    const payload: TitipTabungPengambilanPayload = {
      jumlah: Number(pengambilanForm.jumlah),
      tanggal_ambil: pengambilanForm.tanggal_ambil || getTodayYYYYMMDD(),
      catatan:
        pengambilanForm.catatan && pengambilanForm.catatan.trim() !== ''
          ? pengambilanForm.catatan.trim()
          : null,
    };

    const payment = buildPayment(
      Number(activeItem.value.receivable?.remaining_amount ?? 0)
    );
    if (payment) {
      payload.payment = payment;
    }

    const targetId = activeItem.value.id;

    try {
      const updated = await TitipTabungService.catatPengambilan(targetId, payload);
      dialogPengambilan.value = false;
      notifySuccess('Pengambilan tabung berhasil dicatat.');

      if (dialogDetail.value && detailItem.value?.id === targetId) {
        detailItem.value = updated;
        await Promise.all([fetchDetail(targetId), refreshAll()]);
      } else {
        await refreshAll();
      }
    } catch (error) {
      if (error instanceof TitipTabungServiceError && error.status === 422) {
        const split = splitValidationErrors(
          error.errors,
          PENGAMBILAN_KNOWN_FIELDS,
          error.message
        );
        pengambilanFieldErrors.value = split.fieldErrors;
        pengambilanNonFieldErrors.value = split.nonFieldErrors;
      } else {
        notifyError(error);
      }
    } finally {
      loadingAction.value = false;
    }
  };

  const submitVoid = async () => {
    if (!detailItem.value || !activePengambilan.value) return;
    loadingAction.value = true;
    voidFieldErrors.value = {};
    voidNonFieldErrors.value = [];

    const titipId = detailItem.value.id;
    const pengambilanId = activePengambilan.value.id;

    try {
      const updated = await TitipTabungService.voidPengambilan(
        titipId,
        pengambilanId,
        voidReason.value.trim()
      );
      dialogVoid.value = false;
      detailItem.value = updated;
      notifySuccess('Riwayat pengambilan berhasil di-void.');
      await Promise.all([fetchDetail(titipId), refreshAll()]);
    } catch (error) {
      if (error instanceof TitipTabungServiceError && error.status === 422) {
        const split = splitValidationErrors(error.errors, VOID_KNOWN_FIELDS, error.message);
        voidFieldErrors.value = split.fieldErrors;
        voidNonFieldErrors.value = split.nonFieldErrors;
      } else {
        notifyError(error);
      }
    } finally {
      loadingAction.value = false;
    }
  };

  const submitConfirmAction = async () => {
    if (!activeItem.value) return;
    loadingAction.value = true;

    try {
      if (confirmMode.value === 'batalkan') {
        await TitipTabungService.batalkan(activeItem.value.id);
        notifySuccess('Titip tabung berhasil dibatalkan.');
      } else if (confirmMode.value === 'hapus') {
        const res = await TitipTabungService.hapus(activeItem.value.id);
        notifySuccess(res.message);
      }
      dialogConfirm.value = false;
      await refreshAll();
    } catch (error) {
      dialogConfirm.value = false;
      notifyError(error);
    } finally {
      loadingAction.value = false;
    }
  };

  const resetFilters = () => {
    filters.status = '';
    filters.tanggal_dari = '';
    filters.tanggal_sampai = '';
    filters.search = '';
    page.value = 1;
    fetchList();
  };

  return {
    items,
    ringkasanList,
    totalItems,
    page,
    perPage,
    filters,
    loadingList,
    loadingRingkasan,
    loadingDetail,
    loadingAction,
    loadingOptions,
    listError,
    customerOptions,
    gasItemOptions,
    snackbarSuccess,
    snackbarError,
    dialogForm,
    dialogDetail,
    dialogPengambilan,
    dialogVoid,
    dialogConfirm,
    activeItem,
    detailItem,
    activePengambilan,
    form,
    fieldErrors,
    formNonFieldErrors,
    pengambilanForm,
    pengambilanFieldErrors,
    pengambilanNonFieldErrors,
    paymentForm,
    paymentMethodOptions,
    activePaymentMethods,
    loadActivePaymentMethods,
    onTogglePayment,
    voidReason,
    voidFieldErrors,
    voidNonFieldErrors,
    confirmMode,
    fetchList,
    fetchRingkasan,
    fetchDetail,
    fetchDropdownOptions,
    refreshAll,
    //openCreateDialog,
    openEditDialog,
    openDetailDialog,
    openPengambilanDialog,
    onFillSemuaSisa,
    openVoidDialog,
    openConfirmDialog,
    submitForm,
    submitPengambilan,
    submitVoid,
    submitConfirmAction,
    resetFilters,
  };
}
