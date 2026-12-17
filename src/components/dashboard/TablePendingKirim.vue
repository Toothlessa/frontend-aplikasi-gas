<template>
  <div>
    <!-- Header -->
    <v-toolbar color="transparent" density="compact" class="px-0">
      <v-toolbar-title
        :class="isDark ? 'text-indigo-accent-1 text-h6 font-weight-bold' : 'text-indigo-darken-2 text-h6 font-weight-bold'"
      >
        <v-icon start size="22" :color="isDark ? 'indigo-accent-1' : 'indigo-darken-2'">
          mdi-truck-delivery-outline
        </v-icon>
        Pending Kirim
      </v-toolbar-title>
      <v-spacer />
      <v-chip
        size="small"
        variant="tonal"
        :color="isDark ? 'indigo-accent-1' : 'indigo-darken-2'"
        prepend-icon="mdi-format-list-bulleted"
      >
        {{ kirimItems.length }} item
      </v-chip>
    </v-toolbar>

    <v-divider class="my-2" :style="isDark ? 'border-color: rgba(255,255,255,0.08);' : ''" />

    <!-- Summary Kirim -->
    <v-row dense class="mb-2">
      <v-col cols="6">
        <v-card variant="flat" rounded="lg" :class="isDark ? 'summary-card-dark' : 'summary-card-light'">
          <v-card-text class="pa-3">
            <div class="text-caption font-weight-medium muted-text">Kirim Aktif</div>
            <div class="text-subtitle-1 font-weight-bold text-indigo-accent-1 mt-1">
              {{ kirimActiveCount }}
            </div>
          </v-card-text>
        </v-card>
      </v-col>
      <v-col cols="6">
        <v-card variant="flat" rounded="lg" :class="isDark ? 'summary-card-dark' : 'summary-card-light'">
          <v-card-text class="pa-3">
            <div class="text-caption font-weight-medium muted-text">Sisa Kirim</div>
            <div class="text-subtitle-1 font-weight-bold text-indigo-accent-1 mt-1">
              {{ kirimRemainingTotal }}
            </div>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>

    <!-- Table Kirim -->
    <div class="table-wrapper">
      <v-data-table-virtual
        :headers="headers"
        :items="kirimItems"
        :loading="loading"
        :class="isDark ? 'modern-table-dark' : 'modern-table-light'"
        item-value="id"
        height="340"
        no-data-text="Tidak ada pending kirim."
      >
        <template #[`item.tanggal_titip`]="{ item }">
          {{ formatDate(item.tanggal_titip) }}
        </template>

        <template #[`item.customer`]="{ item }">
          <div class="font-weight-medium">{{ item.customer?.customer_name || '-' }}</div>
          <div class="text-caption text-medium-emphasis">
            {{ item.customer?.phone || item.customer?.nik || '' }}
          </div>
        </template>

        <template #[`item.item`]="{ item }">
          <div>{{ item.item?.item_name || '-' }}</div>
          <div class="text-caption text-medium-emphasis">{{ item.item?.item_code || '' }}</div>
        </template>

        <template #[`item.sisa`]="{ item }">
          <v-chip
            size="x-small"
            variant="tonal"
            :color="Number(item.sisa) > 0 ? 'indigo-darken-2' : 'teal-darken-2'"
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
            color="indigo-darken-2"
            @click="openFulfillmentDialog(item)"
          >
            Antar
          </v-btn>
        </template>
      </v-data-table-virtual>
    </div>

    <!-- Dialog Proses Pengantaran -->
    <v-dialog v-model="dialogFulfillment" max-width="520" persistent>
      <v-card :class="isDark ? 'dialog-dark' : 'dialog-light'" rounded="xl">
        <v-card-title class="text-h6 font-weight-bold pa-4">
          Catat Pengantaran Tabung
        </v-card-title>
        <v-divider />
        <v-card-text class="pa-4">
          <v-alert type="info" variant="tonal" density="compact" class="mb-3">
            Customer: <strong>{{ activeFulfillment?.customer?.customer_name || '-' }}</strong><br />
            Item: <strong>{{ activeFulfillment?.item?.item_name || '-' }}</strong><br />
            Sisa belum diantar: <strong>{{ activeFulfillment?.sisa ?? 0 }} tabung</strong>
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
              label="Jumlah Diantar Sekarang *"
              variant="outlined"
              density="comfortable"
              :error-messages="fulfillmentFieldErrors.jumlah"
              class="flex-grow-1"
            />
            <v-btn
              variant="tonal"
              color="indigo-darken-2"
              class="mb-5"
              @click="onFillAllSisa"
            >
              Semua Sisa
            </v-btn>
          </div>

          <v-text-field
            v-model="fulfillmentForm.tanggal"
            type="date"
            label="Tanggal Pengantaran *"
            variant="outlined"
            density="comfortable"
            :error-messages="fulfillmentFieldErrors.tanggal_pemenuhan"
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
              color="indigo-darken-2"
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
            color="indigo-darken-2"
            variant="elevated"
            :loading="loadingFulfillment"
            @click="onSubmitFulfillment"
          >
            Simpan Pengantaran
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
import type { DashboardPendingTitipKirim } from '@/types';

const theme = useTheme();
const isDark = computed(() => theme.global.current.value.dark);

const {
  formatPrice,
  validationError,
  validationErrorMessages,
  validationShowError,
} = useGlobal();

const {
  pendingTitipKirim,
  loadingPending,
  fetchPendingTitipKirim,
  dialogFulfillment,
  fulfillmentMode,
  activeFulfillment,
  fulfillmentForm,
  paymentForm,
  paymentMethodOptions,
  loadingFulfillment,
  fulfillmentFieldErrors,
  fulfillmentNonFieldErrors,
  openFulfillmentDialog: baseOpenFulfillmentDialog,
  onFillAllSisa,
  onTogglePayment,
  submitFulfillment,
} = useDashboard();

const headers = [
  { title: 'Tanggal', key: 'tanggal_titip', align: 'start' as const },
  { title: 'Customer', key: 'customer', align: 'start' as const },
  { title: 'Item', key: 'item', align: 'start' as const },
  { title: 'Jumlah', key: 'jumlah', align: 'end' as const },
  { title: 'Diantar', key: 'jumlah_diambil', align: 'end' as const },
  { title: 'Sisa', key: 'sisa', align: 'center' as const },
  { title: 'Status', key: 'status', align: 'center' as const },
  { title: 'Tagihan', key: 'receivable', align: 'center' as const },
  { title: 'Aksi', key: 'actions', align: 'center' as const },
];

const snackbarSuccess = reactive({ show: false, message: '' });

const getType = (item: DashboardPendingTitipKirim): 'KIRIM' | 'TITIP' => {
  const raw = String(item.type || (item as unknown as Record<string, unknown>).jenis || '').toUpperCase();
  return raw === 'KIRIM' ? 'KIRIM' : 'TITIP';
};

const isActivePending = (item: DashboardPendingTitipKirim): boolean =>
  String(item.status || '').toUpperCase() !== 'VOID' && Number(item.sisa || 0) > 0;

const kirimItems = computed(() =>
  (pendingTitipKirim.value || []).filter(
    (item) => getType(item) === 'KIRIM' && isActivePending(item)
  )
);

const kirimActiveCount = computed(() => kirimItems.value.length);

const kirimRemainingTotal = computed(
  () => kirimItems.value.reduce((sum, item) => sum + Number(item.sisa || 0), 0)
);

const loading = computed(() => loadingPending.value);

const activeRemaining = computed(() =>
  Number(activeFulfillment.value?.receivable?.remaining_amount ?? 0)
);

const isReceivablePaid = (receivable?: DashboardPendingTitipKirim['receivable']) => {
  if (!receivable) return true;
  return String(receivable.status).toUpperCase() === 'PAID' || Number(receivable.remaining_amount ?? 0) <= 0;
};

const statusColor = (status?: string) => {
  switch (String(status || '').toUpperCase()) {
    case 'COMPLETED':
    case 'DONE':
    case 'SELESAI':
      return 'teal-darken-2';
    case 'PARTIAL':
    case 'SEBAGIAN':
      return 'amber-darken-3';
    case 'VOID':
    case 'DIBATALKAN':
      return 'error';
    default:
      return 'indigo-darken-2';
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

const openFulfillmentDialog = (item: DashboardPendingTitipKirim) => {
  fulfillmentMode.value = 'KIRIM';
  baseOpenFulfillmentDialog(item);
};

//const onFillAllSisa = () => FillAllSisa();
//const onTogglePayment = (maxAmount: number) => togglePayment(maxAmount);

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
    await fetchPendingTitipKirim();
  } catch (error) {
    validationError(error);
  }
};

onMounted(async () => {
  try {
    await fetchPendingTitipKirim();
  } catch (error) {
    validationError(error);
  }
});
</script>

<style scoped>
.muted-text {
  color: #64748b;
}

.summary-card-light {
  background-color: #eef2ff;
  border: 1px solid #c7d2fe;
}

.summary-card-dark {
  background-color: #141418;
  border: 1px solid rgba(255, 255, 255, 0.08);
}

.dialog-light {
  background-color: #ffffff;
}

.dialog-dark {
  background-color: #1e1e24;
  color: #f4f4f5;
  border: 1px solid rgba(255, 255, 255, 0.08);
}

.table-wrapper {
  border-radius: 12px;
  overflow: hidden;
}

.modern-table-light :deep(.v-table__wrapper) {
  background-color: #ffffff;
}

.modern-table-light :deep(thead th) {
  background-color: #f8fafc !important;
  color: #475569 !important;
  font-weight: 700 !important;
  font-size: 0.76rem;
  text-transform: uppercase;
  border-bottom: 1px solid #e2e8f0 !important;
}

.modern-table-dark {
  background-color: #18181d !important;
  color: #f4f4f5 !important;
}

.modern-table-dark :deep(.v-table__wrapper) {
  background-color: #18181d !important;
}

.modern-table-dark :deep(thead th) {
  background-color: #121214 !important;
  color: #d4d4d8 !important;
  font-weight: 700 !important;
  font-size: 0.76rem;
  text-transform: uppercase;
  border-bottom: 1px solid rgba(255, 255, 255, 0.09) !important;
}

.modern-table-dark :deep(td) {
  background-color: transparent !important;
  color: #f4f4f5 !important;
  font-size: 0.88rem;
  border-bottom: 1px solid rgba(255, 255, 255, 0.05) !important;
}

.modern-table-dark :deep(tbody tr:hover td) {
  background-color: rgba(255, 255, 255, 0.04) !important;
}
</style>