<template>
  <div>
    <v-toolbar color="transparent" density="compact" class="px-0">
      <v-toolbar-title
        :class="isDark ? 'text-orange-accent-2 text-h6 font-weight-bold' : 'text-orange-darken-3 text-h6 font-weight-bold'"
      >
        <v-icon start size="22" :color="isDark ? 'orange-accent-2' : 'orange-darken-3'">
          mdi-gas-cylinder
        </v-icon>
        Pending Titip / Kirim
      </v-toolbar-title>
      <v-spacer />
      <v-chip
        size="small"
        variant="tonal"
        :color="isDark ? 'orange-accent-2' : 'orange-darken-3'"
        prepend-icon="mdi-format-list-bulleted"
      >
        {{ items.length }} item
      </v-chip>
    </v-toolbar>

    <v-divider class="my-2" :style="isDark ? 'border-color: rgba(255,255,255,0.08);' : ''" />

    <v-row dense class="mb-2">
      <v-col cols="6" sm="3">
        <v-card variant="flat" rounded="lg" :class="isDark ? 'summary-card-dark' : 'summary-card-light'">
          <v-card-text class="pa-3">
            <div class="text-caption font-weight-medium">Titip Aktif</div>
            <div class="text-subtitle-1 font-weight-bold text-orange-darken-3 mt-1">
              {{ summary?.titip_active ?? 0 }}
            </div>
          </v-card-text>
        </v-card>
      </v-col>
      <v-col cols="6" sm="3">
        <v-card variant="flat" rounded="lg" :class="isDark ? 'summary-card-dark' : 'summary-card-light'">
          <v-card-text class="pa-3">
            <div class="text-caption font-weight-medium">Sisa Titip</div>
            <div class="text-subtitle-1 font-weight-bold text-orange-darken-3 mt-1">
              {{ summary?.titip_remaining ?? 0 }}
            </div>
          </v-card-text>
        </v-card>
      </v-col>
      <v-col cols="6" sm="3">
        <v-card variant="flat" rounded="lg" :class="isDark ? 'summary-card-dark' : 'summary-card-light'">
          <v-card-text class="pa-3">
            <div class="text-caption font-weight-medium">Kirim Aktif</div>
            <div class="text-subtitle-1 font-weight-bold text-indigo-darken-2 mt-1">
              {{ summary?.pengiriman_active ?? 0 }}
            </div>
          </v-card-text>
        </v-card>
      </v-col>
      <v-col cols="6" sm="3">
        <v-card variant="flat" rounded="lg" :class="isDark ? 'summary-card-dark' : 'summary-card-light'">
          <v-card-text class="pa-3">
            <div class="text-caption font-weight-medium">Sisa Kirim</div>
            <div class="text-subtitle-1 font-weight-bold text-indigo-darken-2 mt-1">
              {{ summary?.pengiriman_remaining ?? 0 }}
            </div>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>

    <div class="table-wrapper">
      <v-data-table-virtual
        :headers="headers"
        :items="items"
        :loading="loading"
        :class="isDark ? 'modern-table-dark' : 'modern-table-light'"
        item-value="id"
        height="390"
        no-data-text="Tidak ada data titip atau kirim."
      >
        <template #[`item.type`]="{ item }">
          <v-chip
            size="x-small"
            variant="flat"
            :color="getType(item) === 'KIRIM' ? 'indigo-darken-2' : 'orange-darken-3'"
          >
            <v-icon start size="12">
              {{ getType(item) === 'KIRIM' ? 'mdi-truck-delivery-outline' : 'mdi-gas-cylinder' }}
            </v-icon>
            {{ getType(item) }}
          </v-chip>
        </template>

        <template #[`item.tanggal_titip`]="{ item }">
          {{ formatDate(item.tanggal_titip) }}
        </template>

        <template #[`item.customer`]="{ item }">
          <div class="font-weight-medium">{{ item.customer?.customer_name || '-' }}</div>
          <div class="text-caption text-medium-emphasis">{{ item.customer?.phone || item.customer?.nik || '' }}</div>
        </template>

        <template #[`item.item`]="{ item }">
          <div>{{ item.item?.item_name || '-' }}</div>
          <div class="text-caption text-medium-emphasis">{{ item.item?.item_code || '' }}</div>
        </template>

        <template #[`item.jumlah`]="{ item }">
          {{ item.jumlah }}
        </template>

        <template #[`item.jumlah_diambil`]="{ item }">
          {{ item.jumlah_diambil }}
        </template>

        <template #[`item.sisa`]="{ item }">
          <v-chip
            size="x-small"
            variant="tonal"
            :color="Number(item.sisa) > 0 ? 'orange-darken-3' : 'teal-darken-2'"
          >
            {{ item.sisa }}
          </v-chip>
        </template>

        <template #[`item.status`]="{ item }">
          <v-chip size="x-small" variant="tonal" :color="statusColor(item.status)">
            {{ item.status || '-' }}
          </v-chip>
        </template>

        <template #[`item.receivable`]="{ item }">
          <v-chip
            v-if="isReceivablePaid(item.receivable)"
            size="x-small"
            variant="tonal"
            color="teal-darken-2"
            prepend-icon="mdi-check-circle-outline"
          >
            LUNAS
          </v-chip>
          <v-chip
            v-else
            size="x-small"
            variant="tonal"
            color="orange-darken-3"
            prepend-icon="mdi-cash-clock"
          >
            Belum Lunas: {{ formatPrice(Number(item.receivable?.remaining_amount ?? 0)) }}
          </v-chip>
        </template>

        <template #[`item.actions`]="{ item }">
          <v-btn
            size="x-small"
            variant="tonal"
            :color="getType(item) === 'KIRIM' ? 'indigo-darken-2' : 'orange-darken-3'"
            @click="openFulfillmentDialog(item)"
          >
            {{ getType(item) === 'KIRIM' ? 'Antar' : 'Ambil' }}
          </v-btn>
        </template>
      </v-data-table-virtual>
    </div>

    <v-dialog v-model="dialogFulfillment" max-width="520" persistent>
      <v-card rounded="lg">
        <v-card-title class="text-h6 font-weight-bold pa-4">
          {{ fulfillmentMode === 'KIRIM' ? 'Catat Pengantaran Tabung' : 'Catat Pengambilan Tabung' }}
        </v-card-title>
        <v-divider />
        <v-card-text class="pa-4">
          <v-alert type="info" variant="tonal" density="compact" class="mb-3">
            Customer: <strong>{{ activeFulfillment?.customer?.customer_name || '-' }}</strong><br />
            Item: <strong>{{ activeFulfillment?.item?.item_name || '-' }}</strong><br />
            Sisa belum dipenuhi:
            <strong>{{ activeFulfillment?.sisa ?? 0 }} tabung</strong>
          </v-alert>

          <v-alert
            v-if="fulfillmentNonFieldErrors.length"
            type="error"
            variant="tonal"
            class="mb-3"
          >
            <div v-for="(err, idx) in fulfillmentNonFieldErrors" :key="idx">{{ err }}</div>
          </v-alert>

          <div class="d-flex align-center ga-2 mb-2">
            <v-text-field
              v-model.number="fulfillmentForm.jumlah"
              type="number"
              min="1"
              :max="activeFulfillment?.sisa"
              :label="fulfillmentMode === 'KIRIM' ? 'Jumlah Diantar Sekarang *' : 'Jumlah Diambil Sekarang *'"
              variant="outlined"
              density="comfortable"
              :error-messages="fulfillmentFieldErrors.jumlah"
              class="flex-grow-1"
            />
            <v-btn
              variant="tonal"
              :color="fulfillmentMode === 'KIRIM' ? 'indigo-darken-2' : 'orange-darken-3'"
              class="mb-5"
              @click="onFillAllSisa"
            >
              Semua Sisa
            </v-btn>
          </div>

          <v-text-field
            v-model="fulfillmentForm.tanggal"
            type="date"
            :label="fulfillmentMode === 'KIRIM' ? 'Tanggal Pengantaran *' : 'Tanggal Pengambilan *'"
            variant="outlined"
            density="comfortable"
            :error-messages="
              fulfillmentMode === 'KIRIM'
                ? fulfillmentFieldErrors.tanggal_pemenuhan
                : fulfillmentFieldErrors.tanggal_ambil
            "
            class="mb-2"
          />

          <v-textarea
            v-model="fulfillmentForm.catatan"
            label="Catatan (opsional)"
            rows="2"
            variant="outlined"
            density="comfortable"
            :error-messages="fulfillmentFieldErrors.catatan"
          />

          <v-sheet v-if="activeRemaining > 0" variant="tonal" rounded="lg" class="pa-3">
            <div class="d-flex align-center ga-2 mb-1">
              <v-icon color="orange-darken-3" size="20">mdi-cash-clock</v-icon>
              <span class="font-weight-bold">Pembayaran Tagihan</span>
              <v-spacer />
              <v-chip size="x-small" variant="tonal" color="orange-darken-3">
                Sisa {{ formatPrice(activeRemaining) }}
              </v-chip>
            </div>

            <v-checkbox
              v-model="paymentForm.enabled"
              label="Sekaligus catat pembayaran"
              density="compact"
              hide-details
              color="orange-darken-3"
              @update:model-value="onTogglePayment(activeRemaining)"
            />

            <template v-if="paymentForm.enabled">
              <v-row dense class="mt-2">
                <v-col cols="12" sm="6">
                  <v-text-field
                    v-model.number="paymentForm.amount"
                    type="number"
                    min="1"
                    :max="activeRemaining"
                    label="Nominal Bayar"
                    prefix="Rp"
                    variant="outlined"
                    density="comfortable"
                    :error-messages="fulfillmentFieldErrors['payment.amount']"
                  />
                </v-col>
                <v-col cols="12" sm="6">
                  <v-select
                    v-model="paymentForm.payment_method_id"
                    :items="paymentMethodOptions"
                    item-title="title"
                    item-value="value"
                    label="Metode Pembayaran"
                    variant="outlined"
                    density="comfortable"
                    :error-messages="fulfillmentFieldErrors['payment.payment_method_id']"
                  />
                </v-col>
              </v-row>
              <div class="text-caption text-medium-emphasis">
                Nominal otomatis dibatasi maksimum sisa tagihan.
              </div>
            </template>
          </v-sheet>
          <v-chip
            v-else
            size="small"
            variant="tonal"
            color="teal-darken-2"
            prepend-icon="mdi-check-circle-outline"
            class="mt-1"
          >
            Tagihan Sudah Lunas
          </v-chip>
        </v-card-text>
        <v-divider />
        <v-card-actions class="pa-3 justify-end">
          <v-btn variant="text" :disabled="loadingFulfillment" @click="dialogFulfillment = false">
            Batal
          </v-btn>
          <v-btn
            :color="fulfillmentMode === 'KIRIM' ? 'indigo-darken-2' : 'orange-darken-3'"
            variant="flat"
            :loading="loadingFulfillment"
            :disabled="!canSubmitFulfillment"
            @click="onSubmitFulfillment"
          >
            {{ fulfillmentMode === 'KIRIM' ? 'Konfirmasi Antar' : 'Simpan Pengambilan' }}
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <SnackbarSuccess
      v-model="snackbarSuccess.show"
      :message="snackbarSuccess.message"
      :timeout="3000"
    />

    <SnackbarError
      :messages="validationErrorMessages"
      v-model="validationShowError"
      :timeout="2500"
    />
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive } from 'vue';
import { useTheme } from 'vuetify';
import { SnackbarError, SnackbarSuccess } from '@/components/globalComponent';
import { useDashboard } from '@/composables/useDashboard';
import { useGlobal } from '@/composables/useGlobal';
import type { DashboardPendingTitipKirim, ReceivableSnapshot } from '@/types';

const theme = useTheme();
const isDark = computed(() => theme.global.current.value.dark);

const {
  formatPrice,
  validationError,
  validationErrorMessages,
  validationShowError,
} = useGlobal();

const snackbarSuccess = reactive({ show: false, message: '' });

const {
  pendingTitipKirim,
  pendingSummary,
  loadingPending,
  fetchPendingTitipKirim,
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
} = useDashboard();

const headers = [
  { title: 'Tipe', key: 'type', align: 'center' as const },
  { title: 'Tanggal', key: 'tanggal_titip', align: 'start' as const },
  { title: 'Customer', key: 'customer', align: 'start' as const },
  { title: 'Item', key: 'item', align: 'start' as const },
  { title: 'Jumlah', key: 'jumlah', align: 'end' as const },
  { title: 'Diambil', key: 'jumlah_diambil', align: 'end' as const },
  { title: 'Sisa', key: 'sisa', align: 'end' as const },
  { title: 'Status Bayar', key: 'receivable', align: 'center' as const },
  { title: 'Status', key: 'status', align: 'center' as const },
  { title: 'Aksi', key: 'actions', align: 'center' as const, sortable: false },
];

const items = computed(() => pendingTitipKirim.value);
const summary = computed(() => pendingSummary.value);
const loading = computed(() => loadingPending.value);

const getType = (item: DashboardPendingTitipKirim): string =>
  String(item.type ?? 'TITIP').toUpperCase();

const isReceivablePaid = (receivable?: ReceivableSnapshot | null) => {
  if (!receivable) return true;
  return (
    String(receivable.status).toUpperCase() === 'PAID' ||
    Number(receivable.remaining_amount) <= 0
  );
};

const activeRemaining = computed(() =>
  Number(activeFulfillment.value?.receivable?.remaining_amount ?? 0)
);

const canSubmitFulfillment = computed(() => {
  if (loadingFulfillment.value) return false;
  const jumlah = Number(fulfillmentForm.jumlah);
  if (jumlah < 1 || jumlah > Number(activeFulfillment.value?.sisa ?? 0)) return false;
  if (paymentForm.enabled) {
    const amount = Number(paymentForm.amount);
    if (amount < 1 || amount > activeRemaining.value) return false;
  }
  return true;
});

const onSubmitFulfillment = async () => {
  try {
    const ok = await submitFulfillment();
    if (ok) {
      snackbarSuccess.message =
        fulfillmentMode.value === 'KIRIM'
          ? 'Pengantaran tabung berhasil dicatat.'
          : 'Pengambilan tabung berhasil dicatat.';
      snackbarSuccess.show = true;
    }
  } catch (error) {
    validationError(error);
  }
};

const statusColor = (status?: string) => {
  switch (String(status || '').toUpperCase()) {
    case 'PENDING':
    case 'DITITIPKAN':
    case 'AKTIF':
    case 'ACTIVE':
      return 'orange-darken-3';
    case 'SEBAGIAN':
      return 'amber-darken-3';
    case 'SELESAI':
    case 'DONE':
    case 'COMPLETED':
      return 'teal-darken-2';
    case 'DIBATALKAN':
    case 'CANCELLED':
      return 'red-darken-2';
    default:
      return 'grey';
  }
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
    await fetchPendingTitipKirim();
  } catch (error) {
    validationError(error);
  }
};

onMounted(async () => {
  await Promise.all([
    loadData(),
    loadActivePaymentMethods().catch(() => undefined),
  ]);
});
</script>

<style scoped>
.summary-card-light {
  background-color: #fffaf0;
  border: 1px solid #fed7aa;
}

.summary-card-dark {
  background-color: rgba(249, 115, 22, 0.08);
  border: 1px solid rgba(249, 115, 22, 0.2);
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
  background-color: #fff7ed !important;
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
  background-color: rgba(249, 115, 22, 0.12) !important;
}
</style>
