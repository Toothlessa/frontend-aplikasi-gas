<template>
  <div>
    <v-toolbar color="transparent" density="compact" class="px-0">
      <v-toolbar-title
        :class="isDark ? 'text-rose-accent-2 text-h6 font-weight-bold' : 'text-rose-darken-2 text-h6 font-weight-bold'"
      >
        <v-icon start size="22" :color="isDark ? 'rose-accent-2' : 'rose-darken-2'">
          mdi-cash-clock
        </v-icon>
        Outstanding Payments
      </v-toolbar-title>
      <v-spacer />
      <v-chip
        size="small"
        variant="tonal"
        :color="isDark ? 'rose-accent-2' : 'rose-darken-2'"
        prepend-icon="mdi-receipt-text-clock-outline"
      >
        {{ summary?.count ?? payments.length }} faktur
      </v-chip>
    </v-toolbar>

    <v-divider class="my-2" :style="isDark ? 'border-color: rgba(255,255,255,0.08);' : ''" />

    <v-row dense class="mb-2">
      <v-col cols="12" sm="4">
        <v-card
          variant="flat"
          rounded="lg"
          :class="isDark ? 'summary-card-dark' : 'summary-card-light'"
        >
          <v-card-text class="pa-3">
            <div class="text-caption font-weight-medium">Total Outstanding</div>
            <div class="text-subtitle-1 font-weight-bold text-rose-darken-2 mt-1">
              {{ formatPrice(summary?.total_outstanding ?? 0) }}
            </div>
          </v-card-text>
        </v-card>
      </v-col>
      <v-col cols="6" sm="4">
        <v-card
          variant="flat"
          rounded="lg"
          :class="isDark ? 'summary-card-dark' : 'summary-card-light'"
        >
          <v-card-text class="pa-3">
            <div class="text-caption font-weight-medium">Belum Bayar</div>
            <div class="text-subtitle-1 font-weight-bold text-red-darken-2 mt-1">
              {{ summary?.count_unpaid ?? 0 }} faktur
            </div>
          </v-card-text>
        </v-card>
      </v-col>
      <v-col cols="6" sm="4">
        <v-card
          variant="flat"
          rounded="lg"
          :class="isDark ? 'summary-card-dark' : 'summary-card-light'"
        >
          <v-card-text class="pa-3">
            <div class="text-caption font-weight-medium">Sebagian</div>
            <div class="text-subtitle-1 font-weight-bold text-amber-darken-3 mt-1">
              {{ summary?.count_partial ?? 0 }} faktur
            </div>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>

    <div class="d-flex align-center justify-space-between mb-2 flex-wrap ga-2">
      <v-btn-toggle
        v-model="outstandingStatusFilter"
        mandatory
        density="compact"
        rounded="lg"
        variant="outlined"
        divided
        class="filter-toggle"
      >
        <v-btn
          v-for="option in statusOptions"
          :key="option.value"
          :value="option.value"
          size="small"
          class="text-none"
        >
          {{ option.title }}
        </v-btn>
      </v-btn-toggle>
      <v-chip size="x-small" variant="text" prepend-icon="mdi-filter-variant">
        {{ filteredPayments.length }} ditampilkan
      </v-chip>
    </div>

    <div class="table-wrapper">
      <v-data-table-virtual
        :headers="headers"
        :items="filteredPayments"
        :loading="loading"
        :class="isDark ? 'modern-table-dark' : 'modern-table-light'"
        item-value="receivable_id"
        height="340"
        no-data-text="Tidak ada outstanding payment."
      >
        <template #[`item.invoice_number`]="{ item }">
          <div class="font-weight-medium">{{ item.invoice_number || '-' }}</div>
          <div class="text-caption text-medium-emphasis">{{ formatDate(item.invoice_date) }}</div>
        </template>

        <template #[`item.customer`]="{ item }">
          <div class="font-weight-medium">{{ item.customer?.customer_name || '-' }}</div>
          <div class="text-caption text-medium-emphasis">{{ item.customer?.phone || item.customer?.nik || '' }}</div>
        </template>

        <template #[`item.status`]="{ item }">
          <v-chip size="x-small" variant="tonal" :color="statusColor(item.status)">
            {{ item.status }}
          </v-chip>
        </template>

        <template #[`item.total_amount`]="{ item }">
          {{ formatPrice(item.total_amount) }}
        </template>

        <template #[`item.paid_amount`]="{ item }">
          <span class="text-teal-darken-1">{{ formatPrice(item.paid_amount) }}</span>
        </template>

        <template #[`item.remaining_amount`]="{ item }">
          <span class="text-rose-darken-2 font-weight-bold">{{ formatPrice(item.remaining_amount) }}</span>
        </template>

        <template #[`item.aging_days`]="{ item }">
          <v-chip size="x-small" variant="outlined" :color="agingColor(item)">
            {{ getAgingDays(item) }} hari
          </v-chip>
        </template>

        <template #[`item.source`]="{ item }">
          <div>{{ item.source?.trx_number || item.source_type || '-' }}</div>
          <div v-if="item.due_date" class="text-caption text-medium-emphasis">
            Jatuh tempo {{ formatDate(item.due_date) }}
          </div>
        </template>

        <template #[`item.fulfillment`]="{ item }">
          <v-chip
            v-if="item.fulfillment && Number(item.fulfillment.sisa) > 0"
            size="x-small"
            variant="tonal"
            :color="item.fulfillment.type === 'KIRIM' ? 'indigo-darken-2' : 'orange-darken-3'"
          >
            {{ item.fulfillment.type === 'KIRIM' ? 'Sisa Kirim' : 'Sisa Titip' }}:
            {{ item.fulfillment.sisa }}
          </v-chip>
          <span v-else class="text-caption text-medium-emphasis">-</span>
        </template>
      </v-data-table-virtual>
    </div>

    <SnackbarError
      :messages="validationErrorMessages"
      v-model="validationShowError"
      :timeout="2500"
    />
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted } from 'vue';
import { useTheme } from 'vuetify';
import { SnackbarError } from '@/components/globalComponent';
import { useDashboard } from '@/composables/useDashboard';
import { useGlobal } from '@/composables/useGlobal';
import type { DashboardOutstandingPayment } from '@/types';

const theme = useTheme();
const isDark = computed(() => theme.global.current.value.dark);

const {
  formatPrice,
  validationError,
  validationErrorMessages,
  validationShowError,
} = useGlobal();

const {
  outstandingStatusFilter,
  filteredOutstandingPayments,
  outstandingSummary,
  loadingOutstanding,
  fetchOutstandingPayments,
} = useDashboard();

const headers = [
  { title: 'Invoice', key: 'invoice_number', align: 'start' as const },
  { title: 'Customer', key: 'customer', align: 'start' as const },
  { title: 'Status', key: 'status', align: 'center' as const },
  { title: 'Total', key: 'total_amount', align: 'end' as const },
  { title: 'Dibayar', key: 'paid_amount', align: 'end' as const },
  { title: 'Sisa', key: 'remaining_amount', align: 'end' as const },
  { title: 'Umur', key: 'aging_days', align: 'center' as const },
  { title: 'Sumber', key: 'source', align: 'start' as const },
  { title: 'Pemenuhan', key: 'fulfillment', align: 'center' as const },
];

const statusOptions = [
  { title: 'Semua', value: 'ALL' },
  { title: 'UNPAID', value: 'UNPAID' },
  { title: 'PARTIAL', value: 'PARTIAL' },
];

const summary = computed(() => outstandingSummary.value);
const payments = computed(() => filteredOutstandingPayments.value);
const loading = computed(() => loadingOutstanding.value);
const filteredPayments = computed(() =>
  outstandingStatusFilter.value === 'ALL'
    ? payments.value
    : payments.value.filter(
        (item) => String(item.status).toUpperCase() === outstandingStatusFilter.value
      )
);

const statusColor = (status?: string) => {
  switch (String(status || '').toUpperCase()) {
    case 'UNPAID':
      return 'red-darken-2';
    case 'PARTIAL':
      return 'amber-darken-3';
    default:
      return 'grey';
  }
};

const getAgingDays = (item: DashboardOutstandingPayment): number => {
  if (item.aging_days !== undefined && item.aging_days !== null) {
    return Number(item.aging_days);
  }

  const baseDate = item.invoice_date || item.created_at;
  if (!baseDate) return 0;

  const start = new Date(baseDate);
  if (Number.isNaN(start.getTime())) return 0;

  const diff = Date.now() - start.getTime();
  return Math.max(0, Math.floor(diff / 86400000));
};

const agingColor = (item: DashboardOutstandingPayment) => {
  const days = getAgingDays(item);
  if (days >= 30) return 'red-darken-2';
  if (days >= 14) return 'amber-darken-3';
  return 'teal-darken-1';
};

const formatDate = (value?: string) => {
  if (!value) return '-';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date);
};

const loadData = async () => {
  try {
    await fetchOutstandingPayments();
  } catch (error) {
    validationError(error);
  }
};

onMounted(loadData);
</script>

<style scoped>
.summary-card-light {
  background-color: #fff7f8;
  border: 1px solid #fecdd3;
}

.summary-card-dark {
  background-color: rgba(244, 63, 94, 0.08);
  border: 1px solid rgba(244, 63, 94, 0.2);
}

.filter-toggle :deep(.v-btn) {
  text-transform: none;
  font-size: 0.75rem;
}

.table-wrapper {
  border-radius: 12px;
  overflow: hidden;
}

.modern-table-light :deep(.v-table__wrapper) {
  background-color: transparent !important;
}
.modern-table-light :deep(thead) {
  background-color: #f8fafc;
}
.modern-table-light :deep(th) {
  color: #475569 !important;
  font-weight: 600 !important;
  font-size: 0.75rem;
  text-transform: uppercase;
  letter-spacing: 0.4px;
  border-bottom: 1px solid #e2e8f0 !important;
  padding: 10px 12px !important;
}
.modern-table-light :deep(td) {
  color: #1e293b !important;
  padding: 10px 12px !important;
  border-bottom: 1px solid #f1f5f9 !important;
  background-color: transparent !important;
}
.modern-table-light :deep(tbody tr:hover td) {
  background-color: #fff1f2 !important;
}

.modern-table-dark :deep(.v-table__wrapper) {
  background-color: transparent !important;
}
.modern-table-dark :deep(thead) {
  background-color: rgba(255, 255, 255, 0.04);
}
.modern-table-dark :deep(th) {
  color: #cbd5e1 !important;
  font-weight: 600 !important;
  font-size: 0.75rem;
  text-transform: uppercase;
  letter-spacing: 0.4px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.08) !important;
  padding: 10px 12px !important;
}
.modern-table-dark :deep(td) {
  color: #f1f5f9 !important;
  padding: 10px 12px !important;
  border-bottom: 1px solid rgba(255, 255, 255, 0.05) !important;
  background-color: transparent !important;
}
.modern-table-dark :deep(tbody tr:hover td) {
  background-color: rgba(244, 63, 94, 0.12) !important;
}
</style>
