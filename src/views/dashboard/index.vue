<template>
  <div class="dashboard-page" :class="{ 'is-dark': isDark }">
    <v-container fluid class="py-6 px-4 px-md-6">
      <!-- ================= TOP HEADER ================= -->
      <div class="d-flex flex-wrap align-center justify-space-between ga-3 mb-6">
        <div>
          <div class="d-flex align-center ga-2 flex-wrap">
            <h1 class="text-h5 font-weight-bold page-title">Dashboard Overview</h1>
            <v-chip
              size="x-small"
              color="teal"
              variant="tonal"
              class="font-weight-bold status-pill"
            >
              <span class="pulse-dot mr-1.5" />
              LIVE
            </v-chip>
          </div>
          <p class="text-body-2 page-subtitle mt-1 mb-0">
            Ringkasan stok tabung, performa penjualan, antrean kirim/titip, dan piutang aktif
          </p>
        </div>

        <div class="d-flex align-center ga-2 flex-wrap">
          <v-chip
            size="small"
            variant="outlined"
            class="date-chip font-weight-medium"
            prepend-icon="mdi-calendar-blank-outline"
          >
            {{ currentDateLabel }}
          </v-chip>

          <v-btn
            variant="tonal"
            color="teal"
            size="small"
            rounded="lg"
            prepend-icon="mdi-refresh"
            class="text-none font-weight-semibold"
            :loading="loading"
            @click="refreshDashboard"
          >
            Refresh
          </v-btn>
        </div>
      </div>

      <!-- ================= KPI METRIC CARDS ================= -->
      <v-row dense class="mb-4">
        <v-col cols="12" sm="6" md="3" v-for="(list, index) in lists" :key="index">
          <v-card v-if="loading" class="surface-card pa-4" elevation="0" rounded="xl">
            <v-skeleton-loader type="heading, text" />
          </v-card>

          <v-card v-else class="kpi-card surface-card pa-4" elevation="0" rounded="xl">
            <div class="d-flex align-start justify-space-between ga-2">
              <div class="min-w-0">
                <div class="text-caption font-weight-semibold text-uppercase kpi-label">
                  {{ list.title }}
                </div>

                <div class="d-flex align-baseline ga-1 mt-1">
                  <span
                    class="text-h5 font-weight-bold kpi-value"
                    :class="metricAccentClass(index)"
                  >
                    {{ Number(list.count ?? 0).toLocaleString('id-ID') }}
                  </span>
                  <span class="text-caption muted-text font-weight-medium">tabung</span>
                </div>
              </div>

              <div class="kpi-icon-box" :class="`kpi-icon-box--${index}`">
                <v-icon size="20">
                  {{ list.icon }}
                </v-icon>
              </div>
            </div>

            <!-- Detail kontekstual per kartu KPI -->
            <div class="kpi-meta mt-3 pt-2 d-flex align-center justify-space-between ga-2">
              <template v-if="index === 0">
                <span class="text-caption muted-text">vs Stok Kemarin</span>
                <v-chip
                  size="x-small"
                  variant="tonal"
                  :color="stockDeltaColor"
                  class="font-weight-bold"
                >
                  {{ stockDeltaLabel }}
                </v-chip>
              </template>

              <template v-else-if="index === 1">
                <span class="text-caption muted-text">Baseline penutupan</span>
                <span class="text-caption font-weight-semibold card-heading">H-1</span>
              </template>

              <template v-else-if="index === 2">
                <span class="text-caption muted-text">Tabung kosong tersedia</span>
                <span class="text-caption font-weight-semibold text-amber-darken-2">Retur / Isi Ulang</span>
              </template>

              <template v-else>
                <span class="text-caption muted-text">Kepemilikan aset</span>
                <span class="text-caption font-weight-semibold text-sky-400">Terdata</span>
              </template>
            </div>
          </v-card>
        </v-col>
      </v-row>

      <!-- ================= ANALYTICS SECTION ================= -->
      <v-row class="mb-5">
        <v-col cols="12" lg="8">
          <v-card class="surface-card h-100" elevation="0" rounded="xl">
            <div class="section-bar px-5 py-4 d-flex align-center justify-space-between ga-3">
              <div class="d-flex align-center ga-3">
                <div class="section-icon">
                  <v-icon size="18">mdi-chart-areaspline</v-icon>
                </div>
                <div>
                  <div class="text-subtitle-1 font-weight-bold card-heading">Statistik Penjualan</div>
                  <div class="text-caption muted-text">Performa penjualan &amp; pergerakan transaksi</div>
                </div>
              </div>
              <v-chip size="x-small" variant="tonal" color="teal" class="font-weight-semibold">
                ANALYTICS
              </v-chip>
            </div>

            <div class="pa-4 pa-sm-5">
              <v-skeleton-loader v-if="loading" type="image" />
              <SalesData v-else />
            </div>
          </v-card>
        </v-col>

        <v-col cols="12" lg="4">
          <v-card class="surface-card h-100" elevation="0" rounded="xl">
            <div class="section-bar px-5 py-4 d-flex align-center justify-space-between ga-3">
              <div class="d-flex align-center ga-3">
                <div class="section-icon">
                  <v-icon size="18">mdi-crown-outline</v-icon>
                </div>
                <div>
                  <div class="text-subtitle-1 font-weight-bold card-heading">Top Pelanggan</div>
                  <div class="text-caption muted-text">Kontribusi pembelian tertinggi</div>
                </div>
              </div>
            </div>

            <div class="pa-4 pa-sm-5">
              <v-skeleton-loader v-if="loading" type="image" />
              <TopBuyer v-else />
            </div>
          </v-card>
        </v-col>
      </v-row>

      <!-- ================= OPERATIONAL TABLES: KIRIM & TITIP ================= -->
      <v-row class="mb-5">
        <v-col cols="12" lg="6">
          <v-card class="surface-card pa-4 pa-sm-5 h-100" elevation="0" rounded="xl">
            <v-skeleton-loader v-if="loading" type="table-heading, table-row@4" />
            <TablePendingKirim v-else />
          </v-card>
        </v-col>

        <v-col cols="12" lg="6">
          <v-card class="surface-card pa-4 pa-sm-5 h-100" elevation="0" rounded="xl">
            <v-skeleton-loader v-if="loading" type="table-heading, table-row@4" />
            <TablePendingTitip v-else />
          </v-card>
        </v-col>
      </v-row>

      <!-- ================= OUTSTANDING PAYMENTS ================= -->
      <v-row>
        <v-col cols="12">
          <v-card class="surface-card pa-4 pa-sm-5" elevation="0" rounded="xl">
            <v-skeleton-loader v-if="loading" type="table-heading, table-row@4" />
            <TableOutstandingPayments v-else />
          </v-card>
        </v-col>
      </v-row>

      <!-- Feedback Snackbars -->
      <SnackbarError :messages="validationErrorMessages" v-model="validationShowError" :timeout="2500" />
      <SnackbarSuccess v-model="hasSaved" message="Perubahan berhasil disimpan!" :timeout="2500" />
    </v-container>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted } from 'vue';
import { useTheme } from 'vuetify';
import SalesData from '@/components/chart/SalesData.vue';
import TableOutstandingPayments from '@/components/dashboard/TableOutstandingPayments.vue';
import TablePendingKirim from '@/components/dashboard/TablePendingKirim.vue';
import TablePendingTitip from '@/components/dashboard/TablePendingTitip.vue';
import TopBuyer from '@/components/chart/TopBuyer.vue';
import { useStock } from '@/composables/useStock';
import { useDashboard } from '@/composables/useDashboard';
import { useGlobal } from '@/composables/useGlobal';
import { SnackbarError, SnackbarSuccess } from '@/components/globalComponent';

const theme = useTheme();
const isDark = computed(() => theme.global.current.value.dark);

const {
  validationError,
  validationShowError,
  validationErrorMessages,
} = useGlobal();

const {
  loading,
  hasSaved,
  stockDisplay,
  loadDisplayStock,
} = useStock();

const { lists, loadActivePaymentMethods } = useDashboard();

const currentDateLabel = computed(() =>
  new Intl.DateTimeFormat('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date())
);

const stockDelta = computed(() => {
  const running = Number(lists.value?.[0]?.count ?? 0);
  const yesterday = Number(lists.value?.[1]?.count ?? 0);
  return running - yesterday;
});

const stockDeltaLabel = computed(() => {
  if (stockDelta.value > 0) return `+${stockDelta.value.toLocaleString('id-ID')}`;
  if (stockDelta.value < 0) return stockDelta.value.toLocaleString('id-ID');
  return '0 (Stabil)';
});

const stockDeltaColor = computed(() => {
  if (stockDelta.value > 0) return 'teal';
  if (stockDelta.value < 0) return 'rose';
  return 'grey';
});

const metricAccentClass = (index: number) => {
  const classes = [
    'text-teal-accent-4',
    isDark.value ? 'text-white' : 'text-grey-darken-4',
    'text-amber-darken-2',
    'text-sky-400',
  ];
  return classes[index] ?? 'text-teal-accent-4';
};

const onLoadDisplayStock = async () => {
  try {
    await loadDisplayStock();
  } catch (e) {
    validationError(e);
  }
};

const fetchDataDisplayStock = () => {
  if (lists.value.length >= 4) {
    lists.value[0].count = stockDisplay.value?.running_stock ?? 0;
    lists.value[1].count = stockDisplay.value?.yesterday_stock ?? 0;
    lists.value[2].count = stockDisplay.value?.empty_gas ?? 0;
    lists.value[3].count = stockDisplay.value?.gas_owned ?? 0;
  }
};

const refreshDashboard = async () => {
  await onLoadDisplayStock();
  fetchDataDisplayStock();
  loadActivePaymentMethods();
};

onMounted(refreshDashboard);
</script>

<style scoped>
/* =====================================================
   PAGE & SURFACE (NEUTRAL CHARCOAL DARK MODE)
===================================================== */
.dashboard-page {
  min-height: 100vh;
  background-color: #f8fafc;
  color: #0f172a;
  transition: background-color 0.25s ease, color 0.25s ease;
}

.dashboard-page.is-dark {
  background-color: #121214;
  color: #f4f4f5;
}

.page-title,
.card-heading {
  color: #0f172a;
  letter-spacing: -0.02em;
}

.is-dark .page-title,
.is-dark .card-heading {
  color: #fafafa;
}

.page-subtitle,
.muted-text,
.kpi-label {
  color: #64748b;
}

.is-dark .page-subtitle,
.is-dark .muted-text,
.is-dark .kpi-label {
  color: #a1a1aa;
}

.kpi-label {
  letter-spacing: 0.06em;
}

.date-chip {
  border-color: rgba(100, 116, 139, 0.25);
  color: #475569;
}

.is-dark .date-chip {
  border-color: rgba(255, 255, 255, 0.12);
  color: #d4d4d8;
}

.pulse-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background-color: #14b8a6;
  display: inline-block;
}

/* =====================================================
   CARDS & SUBTLE BORDERS
===================================================== */
.surface-card {
  background-color: #ffffff !important;
  color: #0f172a !important;
  border: 1px solid #e2e8f0;
  box-shadow: 0 6px 24px -12px rgba(15, 23, 42, 0.06) !important;
  transition: transform 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease;
}

.is-dark .surface-card {
  background-color: #1e1e24 !important;
  color: #f4f4f5 !important;
  border-color: rgba(255, 255, 255, 0.08);
  box-shadow: 0 12px 30px -12px rgba(0, 0, 0, 0.6) !important;
}

.kpi-card:hover {
  transform: translateY(-2px);
  border-color: rgba(20, 184, 166, 0.35);
}

.kpi-meta {
  border-top: 1px solid #f1f5f9;
}

.is-dark .kpi-meta {
  border-top-color: rgba(255, 255, 255, 0.06);
}

/* =====================================================
   ICON BADGES
===================================================== */
.kpi-icon-box {
  width: 42px;
  height: 42px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.kpi-icon-box--0 {
  background-color: rgba(20, 184, 166, 0.14);
  color: #14b8a6;
}

.kpi-icon-box--1 {
  background-color: rgba(16, 185, 129, 0.14);
  color: #10b981;
}

.kpi-icon-box--2 {
  background-color: rgba(245, 158, 11, 0.14);
  color: #f59e0b;
}

.kpi-icon-box--3 {
  background-color: rgba(56, 189, 248, 0.14);
  color: #38bdf8;
}

.section-bar {
  border-bottom: 1px solid #f1f5f9;
}

.is-dark .section-bar {
  border-bottom-color: rgba(255, 255, 255, 0.07);
}

.section-icon {
  width: 34px;
  height: 34px;
  border-radius: 10px;
  background-color: rgba(20, 184, 166, 0.14);
  color: #14b8a6;
  display: flex;
  align-items: center;
  justify-content: center;
}
</style>