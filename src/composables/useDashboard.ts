import { computed, ref } from "vue";
import store from "@/store/store";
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
} from "@/types";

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

    fetchOutstandingPayments,
    fetchPendingTitipKirim,
    refreshDashboard,
  };
}
