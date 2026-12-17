import { reactive, ref } from 'vue';
import { CustomerService } from '@/services/CustomerService';
import { MasterItemService } from '@/services/MasterItemService';
import { PengirimanService, PengirimanServiceError } from '@/services/PengirimanService';
import type {
    Customer,
    MasterItem,
    Pengiriman,
    PengirimanFieldErrors,
    PengirimanPayload,
    PengirimanPemenuhan,
    PengirimanPemenuhanPayload,
    PengirimanStatus,
} from '@/types';
import { useFulfillmentPayment } from '@/composables/useFulfillmentPayment';
import {
    fillAmbilSemuaSisa,
    getTodayYYYYMMDD,
    splitValidationErrors,
} from '@/utils/titipTabungRules';
import { isRateLimitError, notifyRateLimit } from '@/utils/globalErrorNotifier';

const FORM_KNOWN_FIELDS = ['customer_id', 'item_id', 'jumlah', 'tanggal_kirim', 'catatan'] as const;
const PEMENUHAN_KNOWN_FIELDS = [
    'jumlah',
    'tanggal_pemenuhan',
    'catatan',
    'payment.amount',
    'payment.payment_method_id',
    'payment.payment_method',
] as const;
const VOID_KNOWN_FIELDS = ['alasan'] as const;

function buildFullErrorMessages(error: unknown): string[] {
    if (error instanceof PengirimanServiceError) {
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

export function usePengiriman() {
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

    const items = ref<Pengiriman[]>([]);
    const totalItems = ref(0);
    const page = ref(1);
    const perPage = ref(15);

    const filters = reactive<{
        status: PengirimanStatus | '';
        search: string;
    }>({
        status: '',
        search: '',
    });

    const loadingList = ref(false);
    const loadingDetail = ref(false);
    const loadingAction = ref(false);
    const loadingOptions = ref(false);
    const listError = ref<string | null>(null);

    const customerOptions = ref<Customer[]>([]);
    const gasItemOptions = ref<MasterItem[]>([]);

    const snackbarSuccess = reactive({ show: false, message: '' });
    const snackbarError = reactive({ show: false, messages: [] as string[] });

    const dialogCreate = ref(false);
    const dialogDetail = ref(false);
    const dialogPemenuhan = ref(false);
    const dialogVoid = ref(false);
    const dialogBatalkan = ref(false);

    const activeItem = ref<Pengiriman | null>(null);
    const detailItem = ref<Pengiriman | null>(null);
    const activePemenuhan = ref<PengirimanPemenuhan | null>(null);

    const createForm = reactive({
        customer_id: null as number | null,
        item_id: null as number | null,
        jumlah: 1,
        tanggal_kirim: getTodayYYYYMMDD(),
        catatan: '',
    });
    const formFieldErrors = ref<PengirimanFieldErrors>({});
    const formNonFieldErrors = ref<string[]>([]);

    const pemenuhanForm = reactive({
        jumlah: 1,
        tanggal_pemenuhan: getTodayYYYYMMDD(),
        catatan: '',
    });
    const pemenuhanFieldErrors = ref<PengirimanFieldErrors>({});
    const pemenuhanNonFieldErrors = ref<string[]>([]);

    const voidReason = ref('');
    const voidFieldErrors = ref<PengirimanFieldErrors>({});
    const voidNonFieldErrors = ref<string[]>([]);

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
            const response = await PengirimanService.list({
                page: page.value,
                per_page: perPage.value,
                status: filters.status,
                search: filters.search,
            });
            items.value = response.data;
            totalItems.value = response.meta?.total ?? response.data.length;
        } catch (error) {
            listError.value =
                error instanceof Error ? error.message : 'Gagal memuat data pengiriman.';
        } finally {
            loadingList.value = false;
        }
    };

    const fetchDetail = async (id: number) => {
        loadingDetail.value = true;
        try {
            detailItem.value = await PengirimanService.detail(id);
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

    // const openCreateDialog = () => {
    //     createForm.customer_id = null;
    //     createForm.item_id = gasItemOptions.value[0]?.id ?? null;
    //     createForm.jumlah = 1;
    //     createForm.tanggal_kirim = getTodayYYYYMMDD();
    //     createForm.catatan = '';
    //     formFieldErrors.value = {};
    //     formNonFieldErrors.value = [];
    //     dialogCreate.value = true;
    // };

    const openDetailDialog = async (item: Pengiriman) => {
        detailItem.value = item;
        dialogDetail.value = true;
        await fetchDetail(item.id);
    };

    const openPemenuhanDialog = (item: Pengiriman) => {
        activeItem.value = item;
        const today = getTodayYYYYMMDD();
        const tglKirim = item.tanggal_kirim ? item.tanggal_kirim.split('T')[0] : today;
        pemenuhanForm.jumlah = Number(item.sisa) > 0 ? Number(item.sisa) : 0;
        pemenuhanForm.tanggal_pemenuhan = today < tglKirim ? tglKirim : today;
        pemenuhanForm.catatan = '';
        pemenuhanFieldErrors.value = {};
        pemenuhanNonFieldErrors.value = [];
        resetPayment(Number(item.receivable?.remaining_amount ?? 0));
        dialogPemenuhan.value = true;
    };

    const onFillSemuaSisa = () => {
        if (!activeItem.value) return;
        pemenuhanForm.jumlah = fillAmbilSemuaSisa(activeItem.value.sisa);
        const remaining = Number(activeItem.value.receivable?.remaining_amount ?? 0);
        if (remaining > 0) {
            fillPaymentFull(remaining);
        }
    };

    const openVoidDialog = (pemenuhan: PengirimanPemenuhan) => {
        activePemenuhan.value = pemenuhan;
        voidReason.value = '';
        voidFieldErrors.value = {};
        voidNonFieldErrors.value = [];
        dialogVoid.value = true;
    };

    const openBatalkanDialog = (item: Pengiriman) => {
        activeItem.value = item;
        dialogBatalkan.value = true;
    };

    const submitCreate = async () => {
        loadingAction.value = true;
        formFieldErrors.value = {};
        formNonFieldErrors.value = [];

        const payload: PengirimanPayload = {
            customer_id: Number(createForm.customer_id),
            item_id: Number(createForm.item_id),
            jumlah: Number(createForm.jumlah),
            tanggal_kirim: createForm.tanggal_kirim,
            catatan: createForm.catatan.trim() !== '' ? createForm.catatan.trim() : null,
        };

        try {
            await PengirimanService.create(payload);
            dialogCreate.value = false;
            notifySuccess('Antrean pengiriman berhasil ditambahkan.');
            await fetchList();
        } catch (error) {
            if (error instanceof PengirimanServiceError && error.status === 422) {
                const split = splitValidationErrors(error.errors, FORM_KNOWN_FIELDS, error.message);
                formFieldErrors.value = split.fieldErrors;
                formNonFieldErrors.value = split.nonFieldErrors;
            } else {
                notifyError(error);
            }
        } finally {
            loadingAction.value = false;
        }
    };

    const submitPemenuhan = async () => {
        if (!activeItem.value) return;
        loadingAction.value = true;
        pemenuhanFieldErrors.value = {};
        pemenuhanNonFieldErrors.value = [];

        const payload: PengirimanPemenuhanPayload = {
            jumlah: Number(pemenuhanForm.jumlah),
            tanggal_pemenuhan: pemenuhanForm.tanggal_pemenuhan || getTodayYYYYMMDD(),
            catatan: pemenuhanForm.catatan.trim() !== '' ? pemenuhanForm.catatan.trim() : null,
        };

        const payment = buildPayment(
            Number(activeItem.value.receivable?.remaining_amount ?? 0)
        );
        if (payment) {
            payload.payment = payment;
        }

        const targetId = activeItem.value.id;

        try {
            const updated = await PengirimanService.catatPemenuhan(targetId, payload);
            dialogPemenuhan.value = false;
            notifySuccess('Pengantaran tabung berhasil dicatat.');

            if (dialogDetail.value && detailItem.value?.id === targetId) {
                detailItem.value = updated;
                await Promise.all([fetchDetail(targetId), fetchList()]);
            } else {
                await fetchList();
            }
        } catch (error) {
            if (error instanceof PengirimanServiceError && error.status === 422) {
                const split = splitValidationErrors(
                    error.errors,
                    PEMENUHAN_KNOWN_FIELDS,
                    error.message
                );
                pemenuhanFieldErrors.value = split.fieldErrors;
                pemenuhanNonFieldErrors.value = split.nonFieldErrors;
            } else {
                notifyError(error);
            }
        } finally {
            loadingAction.value = false;
        }
    };

    const submitVoid = async () => {
        if (!detailItem.value || !activePemenuhan.value) return;
        loadingAction.value = true;
        voidFieldErrors.value = {};
        voidNonFieldErrors.value = [];

        const pengirimanId = detailItem.value.id;
        const pemenuhanId = activePemenuhan.value.id;

        try {
            const updated = await PengirimanService.voidPemenuhan(
                pengirimanId,
                pemenuhanId,
                voidReason.value.trim()
            );
            dialogVoid.value = false;
            detailItem.value = updated;
            notifySuccess('Riwayat pengantaran berhasil di-void.');
            await Promise.all([fetchDetail(pengirimanId), fetchList()]);
        } catch (error) {
            if (error instanceof PengirimanServiceError && error.status === 422) {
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

    const submitBatalkan = async () => {
        if (!activeItem.value) return;
        loadingAction.value = true;
        try {
            await PengirimanService.batalkan(activeItem.value.id);
            dialogBatalkan.value = false;
            notifySuccess('Antrean pengiriman berhasil dibatalkan.');
            await fetchList();
        } catch (error) {
            dialogBatalkan.value = false;
            notifyError(error);
        } finally {
            loadingAction.value = false;
        }
    };

    const resetFilters = () => {
        filters.status = '';
        filters.search = '';
        page.value = 1;
        fetchList();
    };

    return {
        items,
        totalItems,
        page,
        perPage,
        filters,
        loadingList,
        loadingDetail,
        loadingAction,
        loadingOptions,
        listError,
        customerOptions,
        gasItemOptions,
        snackbarSuccess,
        snackbarError,
        dialogCreate,
        dialogDetail,
        dialogPemenuhan,
        dialogVoid,
        dialogBatalkan,
        activeItem,
        detailItem,
        activePemenuhan,
        createForm,
        formFieldErrors,
        formNonFieldErrors,
        pemenuhanForm,
        pemenuhanFieldErrors,
        pemenuhanNonFieldErrors,
        paymentForm,
        paymentMethodOptions,
        activePaymentMethods,
        loadActivePaymentMethods,
        onTogglePayment,
        voidReason,
        voidFieldErrors,
        voidNonFieldErrors,
        fetchList,
        fetchDetail,
        fetchDropdownOptions,
        //openCreateDialog,
        openDetailDialog,
        openPemenuhanDialog,
        onFillSemuaSisa,
        openVoidDialog,
        openBatalkanDialog,
        submitCreate,
        submitPemenuhan,
        submitVoid,
        submitBatalkan,
        resetFilters,
    };
}