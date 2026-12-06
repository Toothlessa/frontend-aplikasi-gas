import { computed, reactive, ref } from "vue";
import store from "@/store/store";
import { useFulfillmentPayment } from "@/composables/useFulfillmentPayment";
import { PengirimanService } from "@/services/PengirimanService";
import { TitipTabungService } from "@/services/TitipTabungService";
import {
  LOAD_DASHBOARD_OUTSTANDING_PAYMENTS,
  LOAD_DASHBOARD_PENDING_TITIP_KIRIM,
} from "@/store/storeconstant";
import type {
  DashboardOutstandingPayment,
  DashboardOutstandingStatus,
  DashboardOutstandingSummary,
  DashboardPendingSummary,
  DashboardPendingTitipKirim,
  PengirimanPemenuhanPayload,
  TitipTabungPengambilanPayload,
} from "@/types";
import { getTodayYYYYMMDD, splitValidationErrors } from "@/utils/titipTabungRules";

export function useDashboard() {
  /* -------------------------------------------------------*
   * 📌 CONSTANT                                           *
   * -------------------------------------------------------*/
  const lists = ref([
    {
      icon: "mdi-gas-cylinder",
      title: "Running Stock",
      count: 0,
    },
    {
      icon: "mdi-calendar-check",
      title: "Yesterday Stock",
      count: 0,
    },
    {
      icon: "mdi-gas-station-off",
      title: "Empty Gas",
      count: 0,
    },
    {
      icon: "mdi-account-hard-hat",
      title: "Owned Gas",
      count: 0,
    },
  ]);

  const outstandingStatusFilter = ref<DashboardOutstandingStatus>("ALL");

  /* -------------------------------------------------------*
   * 📌 AKSI CEPAT PEMENUHAN / PENGAMBILAN                  *
   * -------------------------------------------------------*/
  const dialogFulfillment = ref(false);
  const fulfillmentMode = ref<"KIRIM" | "TITIP">("KIRIM");
  const activeFulfillment = ref<DashboardPendingTitipKirim | null>(null);
  const loadingFulfillment = ref(false);
  const fulfillmentForm = reactive({
    jumlah: 0,
    tanggal: getTodayYYYYMMDD(),
    catatan: "",
  });
  const fulfillmentFieldErrors = ref<Record<string, string[]>>({});
  const fulfillmentNonFieldErrors = ref<string[]>([]);

  const {
    paymentForm,
    paymentMethodOptions,
    loadActivePaymentMethods,
    resetPayment,
    fillPaymentFull,
    onTogglePayment,
    buildPayment,
  } = useFulfillmentPayment();

  /* -------------------------------------------------------*
   * 📌 COMPUTED                                            *
   * -------------------------------------------------------*/
  const outstandingPayments = computed<DashboardOutstandingPayment[]>(
    () => store.state.dashboard.outstandingPayments
  );
  const outstandingSummary = computed<DashboardOutstandingSummary | null>(
    () => store.state.dashboard.outstandingSummary
  );
  const pendingTitipKirim = computed<DashboardPendingTitipKirim[]>(
    () => store.state.dashboard.pendingTitipKirim
  );
  const pendingSummary = computed<DashboardPendingSummary | null>(
    () => store.state.dashboard.pendingSummary
  );
  const loadingOutstanding = computed(
    () => store.state.dashboard.loadingOutstanding
  );
  const loadingPending = computed(
    () => store.state.dashboard.loadingPending
  );

  const filteredOutstandingPayments = computed<DashboardOutstandingPayment[]>(() => {
    if (outstandingStatusFilter.value === "ALL") {
      return outstandingPayments.value;
    }

    return outstandingPayments.value.filter(
      (item) =>
        String(item.status).toUpperCase() === outstandingStatusFilter.value
    );
  });

  /* ----------------------------------------------------*
   * 📌 ACTIONS                                          *
   * ----------------------------------------------------*/
  const fetchOutstandingPayments = (params?: {
    status?: string;
    customer_id?: number;
  }) =>
    store.dispatch(
      `dashboard/${LOAD_DASHBOARD_OUTSTANDING_PAYMENTS}`,
      params
    );

  const fetchPendingTitipKirim = (customerId?: number) =>
    store.dispatch(
      `dashboard/${LOAD_DASHBOARD_PENDING_TITIP_KIRIM}`,
      customerId
    );

  const refreshDashboard = () =>
    Promise.all([
      fetchOutstandingPayments(),
      fetchPendingTitipKirim(),
    ]);

  const resolveFulfillmentType = (
    item: DashboardPendingTitipKirim
  ): "KIRIM" | "TITIP" =>
    String(item.type ?? "TITIP").toUpperCase() === "KIRIM" ? "KIRIM" : "TITIP";

  const getReceivableRemaining = (): number =>
    Number(activeFulfillment.value?.receivable?.remaining_amount ?? 0);

  const openFulfillmentDialog = (item: DashboardPendingTitipKirim) => {
    activeFulfillment.value = item;
    fulfillmentMode.value = resolveFulfillmentType(item);

    const today = getTodayYYYYMMDD();
    const tanggal = item.tanggal_titip ? item.tanggal_titip.split("T")[0] : today;

    fulfillmentForm.jumlah = Number(item.sisa) > 0 ? Number(item.sisa) : 0;
    fulfillmentForm.tanggal = today < tanggal ? tanggal : today;
    fulfillmentForm.catatan = "";
    fulfillmentFieldErrors.value = {};
    fulfillmentNonFieldErrors.value = [];
    resetPayment(getReceivableRemaining());

    dialogFulfillment.value = true;
  };

  const onFillAllSisa = () => {
    if (!activeFulfillment.value) return;
    fulfillmentForm.jumlah = Number(activeFulfillment.value.sisa ?? 0);
    const remaining = getReceivableRemaining();
    if (remaining > 0) {
      fillPaymentFull(remaining);
    }
  };

  const submitFulfillment = async (): Promise<boolean> => {
    if (!activeFulfillment.value) return false;

    loadingFulfillment.value = true;
    fulfillmentFieldErrors.value = {};
    fulfillmentNonFieldErrors.value = [];

    const isKirim = fulfillmentMode.value === "KIRIM";
    const targetId = activeFulfillment.value.id;
    const catatan = fulfillmentForm.catatan.trim();
    const payment = buildPayment(getReceivableRemaining());

    try {
      if (isKirim) {
        const payload: PengirimanPemenuhanPayload = {
          jumlah: Number(fulfillmentForm.jumlah),
          tanggal_pemenuhan: fulfillmentForm.tanggal || getTodayYYYYMMDD(),
          catatan: catatan !== "" ? catatan : null,
        };
        if (payment) payload.payment = payment;
        await PengirimanService.catatPemenuhan(targetId, payload);
      } else {
        const payload: TitipTabungPengambilanPayload = {
          jumlah: Number(fulfillmentForm.jumlah),
          tanggal_ambil: fulfillmentForm.tanggal || getTodayYYYYMMDD(),
          catatan: catatan !== "" ? catatan : null,
        };
        if (payment) payload.payment = payment;
        await TitipTabungService.catatPengambilan(targetId, payload);
      }

      dialogFulfillment.value = false;
      await Promise.all([fetchPendingTitipKirim(), fetchOutstandingPayments()]);
      return true;
    } catch (error) {
      const knownFields = isKirim
        ? [
            "jumlah",
            "tanggal_pemenuhan",
            "catatan",
            "payment.amount",
            "payment.payment_method_id",
            "payment.payment_method",
          ]
        : [
            "jumlah",
            "tanggal_ambil",
            "catatan",
            "payment.amount",
            "payment.payment_method_id",
            "payment.payment_method",
          ];
      const serviceError = error as {
        status?: number;
        errors?: Record<string, string[]>;
        message?: string;
      };

      if (serviceError?.status === 422) {
        const split = splitValidationErrors(
          serviceError.errors,
          knownFields,
          serviceError.message
        );
        fulfillmentFieldErrors.value = split.fieldErrors;
        fulfillmentNonFieldErrors.value = split.nonFieldErrors;
        return false;
      }

      throw error;
    } finally {
      loadingFulfillment.value = false;
    }
  };

  /* ----------------------------------------------------
   * 📌 RETURN EXPORT
   * ---------------------------------------------------- */
  return {
    lists,

    outstandingStatusFilter,
    outstandingPayments,
    filteredOutstandingPayments,
    outstandingSummary,
    pendingTitipKirim,
    pendingSummary,
    loadingOutstanding,
    loadingPending,

    dialogFulfillment,
    fulfillmentMode,
    activeFulfillment,
    loadingFulfillment,
    fulfillmentForm,
    fulfillmentFieldErrors,
    fulfillmentNonFieldErrors,
    paymentForm,
    paymentMethodOptions,
    loadActivePaymentMethods,

    openFulfillmentDialog,
    onFillAllSisa,
    onTogglePayment,
    submitFulfillment,

    fetchOutstandingPayments,
    fetchPendingTitipKirim,
    refreshDashboard,
  };
}
