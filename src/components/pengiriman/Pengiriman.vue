<template>
  <v-container fluid class="pa-4">
    <!-- Header -->
    <v-card class="mb-4" rounded="lg" elevation="2">
      <v-card-text class="d-flex flex-wrap align-center justify-space-between ga-3">
        <div>
          <div class="d-flex align-center ga-2">
            <v-icon color="indigo-darken-2" size="28">mdi-truck-delivery-outline</v-icon>
            <h1 class="text-h5 font-weight-bold">Pengiriman Tabung</h1>
          </div>
          <p class="text-body-2 text-medium-emphasis mt-1 mb-0">
            Kelola antrean pengiriman tabung gas ke pelanggan dan catat pengantaran bertahap.
          </p>
        </div>

        <div class="d-flex ga-2">
          <v-btn
            variant="tonal"
            color="indigo-darken-2"
            prepend-icon="mdi-refresh"
            :loading="loadingList"
            @click="fetchList"
          >
            Muat Ulang
          </v-btn>
          <!-- <v-btn
            color="indigo-darken-2"
            prepend-icon="mdi-plus"
            @click="openCreateDialog"
          >
            Tambah Pengiriman
          </v-btn> -->
        </div>
      </v-card-text>
    </v-card>

    <!-- Filter -->
    <v-card class="mb-4" rounded="lg" elevation="1">
      <v-card-text>
        <v-row dense align="center">
          <v-col cols="12" sm="4">
            <v-select
              v-model="filters.status"
              :items="statusFilterOptions"
              item-title="title"
              item-value="value"
              label="Status Pengiriman"
              density="compact"
              variant="outlined"
              hide-details
              clearable
              @update:model-value="onFilterChange"
            />
          </v-col>
          <v-col cols="12" sm="5">
            <v-text-field
              v-model="filters.search"
              label="Cari nama customer..."
              prepend-inner-icon="mdi-magnify"
              density="compact"
              variant="outlined"
              hide-details
              clearable
              @keyup.enter="onFilterChange"
              @click:clear="onFilterChange"
            />
          </v-col>
          <v-col cols="12" sm="3" class="d-flex ga-2">
            <v-btn color="indigo-darken-2" variant="tonal" @click="onFilterChange">
              Cari
            </v-btn>
            <v-btn variant="text" @click="resetFilters">Reset</v-btn>
          </v-col>
        </v-row>
      </v-card-text>
    </v-card>

    <!-- Error Alert -->
    <v-alert v-if="listError" type="error" variant="tonal" class="mb-4">
      {{ listError }}
    </v-alert>

    <!-- Tabel Utama -->
    <v-card rounded="lg" elevation="2">
      <v-data-table-server
        v-model:page="page"
        v-model:items-per-page="perPage"
        :headers="headers"
        :items="items"
        :items-length="totalItems"
        :loading="loadingList"
        item-value="id"
        no-data-text="Belum ada data pengiriman."
        @update:options="fetchList"
      >
        <template #[`item.tanggal_kirim`]="{ item }">
          {{ formatDate(item.tanggal_kirim) }}
        </template>

        <template #[`item.customer`]="{ item }">
          <div class="font-weight-medium">{{ item.customer?.customer_name || '-' }}</div>
          <div class="text-caption text-medium-emphasis">
            {{ item.customer?.phone || item.customer?.nik || '' }}
          </div>
        </template>

        <template #[`item.item`]="{ item }">
          <div>{{ item.item?.item_name || '-' }}</div>
          <v-chip
            v-if="item.transaction_id"
            size="x-small"
            variant="tonal"
            color="teal-darken-2"
            class="mt-1"
          >
            TRX #{{ item.transaction_id }}
          </v-chip>
        </template>

        <template #[`item.sisa`]="{ item }">
          <v-chip
            size="small"
            variant="tonal"
            :color="Number(item.sisa) > 0 ? 'indigo-darken-2' : 'teal-darken-2'"
          >
            {{ item.sisa }}
          </v-chip>
        </template>

        <template #[`item.receivable`]="{ item }">
          <v-chip
            v-if="isReceivablePaid(item.receivable)"
            size="small"
            variant="tonal"
            color="teal-darken-2"
            prepend-icon="mdi-check-circle-outline"
          >
            LUNAS
          </v-chip>
          <v-chip
            v-else
            size="small"
            variant="tonal"
            color="orange-darken-3"
            prepend-icon="mdi-cash-clock"
          >
            Belum Lunas: {{ formatPrice(Number(item.receivable?.remaining_amount ?? 0)) }}
          </v-chip>
        </template>

        <template #[`item.status`]="{ item }">
          <v-chip size="small" variant="flat" :color="getStatusColor(item.status)">
            {{ item.status_label || item.status }}
          </v-chip>
        </template>

        <template #[`item.actions`]="{ item }">
          <div class="d-flex align-center justify-center ga-1">
            <v-btn
              v-if="canDeliver(item)"
              size="small"
              color="indigo-darken-2"
              variant="tonal"
              prepend-icon="mdi-truck-check-outline"
              @click="openPemenuhanDialog(item)"
            >
              Antar
            </v-btn>

            <v-btn
              size="small"
              icon="mdi-eye-outline"
              variant="text"
              title="Detail & Riwayat"
              @click="openDetailDialog(item)"
            />

            <v-btn
              v-if="isAdmin && canCancel(item)"
              size="small"
              icon="mdi-cancel"
              color="error"
              variant="text"
              title="Batalkan Pengiriman"
              @click="openBatalkanDialog(item)"
            />
          </div>
        </template>
      </v-data-table-server>
    </v-card>

    <!-- Dialog Buat Pengiriman Mandiri -->
    <v-dialog v-model="dialogCreate" max-width="520" persistent>
      <v-card rounded="lg">
        <v-card-title class="text-h6 font-weight-bold pa-4">
          Tambah Antrean Pengiriman
        </v-card-title>
        <v-divider />
        <v-card-text class="pa-4">
          <v-alert v-if="formNonFieldErrors.length" type="error" variant="tonal" class="mb-3">
            <div v-for="(err, idx) in formNonFieldErrors" :key="idx">{{ err }}</div>
          </v-alert>

          <v-autocomplete
            v-model="createForm.customer_id"
            :items="customerOptions"
            item-title="customer_name"
            item-value="id"
            label="Customer *"
            variant="outlined"
            density="comfortable"
            :error-messages="formFieldErrors.customer_id"
            class="mb-2"
          />

          <v-select
            v-model="createForm.item_id"
            :items="gasItemOptions"
            item-title="item_name"
            item-value="id"
            label="Jenis Tabung Gas *"
            variant="outlined"
            density="comfortable"
            :error-messages="formFieldErrors.item_id"
            class="mb-2"
          />

          <v-row dense>
            <v-col cols="6">
              <v-text-field
                v-model.number="createForm.jumlah"
                type="number"
                min="1"
                label="Jumlah Tabung *"
                variant="outlined"
                density="comfortable"
                :error-messages="formFieldErrors.jumlah"
              />
            </v-col>
            <v-col cols="6">
              <v-text-field
                v-model="createForm.tanggal_kirim"
                type="date"
                label="Tanggal Rencana Kirim *"
                variant="outlined"
                density="comfortable"
                :error-messages="formFieldErrors.tanggal_kirim"
              />
            </v-col>
          </v-row>

          <v-textarea
            v-model="createForm.catatan"
            label="Catatan / Alamat Antar"
            rows="2"
            variant="outlined"
            density="comfortable"
            :error-messages="formFieldErrors.catatan"
          />
        </v-card-text>
        <v-divider />
        <v-card-actions class="pa-3 justify-end">
          <v-btn variant="text" :disabled="loadingAction" @click="dialogCreate = false">
            Batal
          </v-btn>
          <v-btn
            color="indigo-darken-2"
            variant="flat"
            :loading="loadingAction"
            :disabled="!createForm.customer_id || !createForm.item_id || createForm.jumlah < 1"
            @click="submitCreate"
          >
            Simpan
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <!-- Dialog Catat Pengantaran (Partial / Full) -->
    <v-dialog v-model="dialogPemenuhan" max-width="480" persistent>
      <v-card rounded="lg">
        <v-card-title class="text-h6 font-weight-bold pa-4">
          Catat Pengantaran Tabung
        </v-card-title>
        <v-divider />
        <v-card-text class="pa-4">
          <v-alert type="info" variant="tonal" density="compact" class="mb-3">
            Customer: <strong>{{ activeItem?.customer?.customer_name }}</strong><br />
            Sisa belum terkirim: <strong>{{ activeItem?.sisa ?? 0 }} tabung</strong>
          </v-alert>

          <v-alert v-if="pemenuhanNonFieldErrors.length" type="error" variant="tonal" class="mb-3">
            <div v-for="(err, idx) in pemenuhanNonFieldErrors" :key="idx">{{ err }}</div>
          </v-alert>

          <div class="d-flex align-center ga-2 mb-2">
            <v-text-field
              v-model.number="pemenuhanForm.jumlah"
              type="number"
              min="1"
              :max="activeItem?.sisa"
              label="Jumlah Diantar Sekarang *"
              variant="outlined"
              density="comfortable"
              :error-messages="pemenuhanFieldErrors.jumlah"
              class="flex-grow-1"
            />
            <v-btn
              variant="tonal"
              color="indigo-darken-2"
              class="mb-5"
              @click="onFillSemuaSisa"
            >
              Semua Sisa
            </v-btn>
          </div>

          <v-text-field
            v-model="pemenuhanForm.tanggal_pemenuhan"
            type="date"
            label="Tanggal Pengantaran *"
            variant="outlined"
            density="comfortable"
            :error-messages="pemenuhanFieldErrors.tanggal_pemenuhan"
            class="mb-2"
          />

          <v-textarea
            v-model="pemenuhanForm.catatan"
            label="Catatan Pengantaran (opsional)"
            rows="2"
            variant="outlined"
            density="comfortable"
            :error-messages="pemenuhanFieldErrors.catatan"
          />

          <v-sheet
            v-if="activeItem?.receivable && Number(activeItem.receivable.remaining_amount) > 0"
            variant="tonal"
            rounded="lg"
            class="pa-3"
          >
            <div class="d-flex align-center ga-2 mb-1">
              <v-icon color="orange-darken-3" size="20">mdi-cash-clock</v-icon>
              <span class="font-weight-bold">Pembayaran Tagihan</span>
              <v-spacer />
              <v-chip size="x-small" variant="tonal" color="orange-darken-3">
                Sisa {{ formatPrice(Number(activeItem.receivable.remaining_amount)) }}
              </v-chip>
            </div>

            <v-checkbox
              v-model="paymentForm.enabled"
              label="Sekaligus catat pembayaran"
              density="compact"
              hide-details
              color="orange-darken-3"
              @update:model-value="onTogglePayment(Number(activeItem?.receivable?.remaining_amount ?? 0))"
            />

            <template v-if="paymentForm.enabled">
              <v-row dense class="mt-2">
                <v-col cols="12" sm="6">
                  <v-text-field
                    v-model.number="paymentForm.amount"
                    type="number"
                    min="1"
                    :max="Number(activeItem.receivable.remaining_amount)"
                    label="Nominal Bayar"
                    prefix="Rp"
                    variant="outlined"
                    density="comfortable"
                    :error-messages="pemenuhanFieldErrors['payment.amount']"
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
                    :error-messages="pemenuhanFieldErrors['payment.payment_method_id']"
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
          <v-btn variant="text" :disabled="loadingAction" @click="dialogPemenuhan = false">
            Batal
          </v-btn>
          <v-btn
            color="indigo-darken-2"
            variant="flat"
            :loading="loadingAction"
            :disabled="
              pemenuhanForm.jumlah < 1 ||
              pemenuhanForm.jumlah > (activeItem?.sisa ?? 0) ||
              (paymentForm.enabled &&
                (Number(paymentForm.amount) < 1 ||
                  Number(paymentForm.amount) >
                    Number(activeItem?.receivable?.remaining_amount ?? 0)))
            "
            @click="submitPemenuhan"
          >
            Konfirmasi Antar
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <!-- Dialog Detail & Riwayat Pengantaran -->
    <v-dialog v-model="dialogDetail" max-width="640">
      <v-card rounded="lg">
        <v-card-title class="d-flex align-center justify-space-between pa-4">
          <span class="text-h6 font-weight-bold">Detail Pengiriman #{{ detailItem?.id }}</span>
          <v-chip v-if="detailItem" size="small" :color="getStatusColor(detailItem.status)">
            {{ detailItem.status_label || detailItem.status }}
          </v-chip>
        </v-card-title>
        <v-divider />
        <v-card-text class="pa-4">
          <v-progress-linear v-if="loadingDetail" indeterminate color="indigo-darken-2" class="mb-3" />

          <div v-if="detailItem" class="mb-4">
            <v-row dense>
              <v-col cols="6">
                <div class="text-caption text-medium-emphasis">Customer</div>
                <div class="font-weight-bold">{{ detailItem.customer?.customer_name || '-' }}</div>
              </v-col>
              <v-col cols="6">
                <div class="text-caption text-medium-emphasis">Item</div>
                <div class="font-weight-bold">{{ detailItem.item?.item_name || '-' }}</div>
              </v-col>
              <v-col cols="4" class="mt-2">
                <div class="text-caption text-medium-emphasis">Total Pesan</div>
                <div class="font-weight-bold">{{ detailItem.jumlah }}</div>
              </v-col>
              <v-col cols="4" class="mt-2">
                <div class="text-caption text-medium-emphasis">Terkirim</div>
                <div class="font-weight-bold text-teal-darken-2">{{ detailItem.jumlah_terkirim }}</div>
              </v-col>
              <v-col cols="4" class="mt-2">
                <div class="text-caption text-medium-emphasis">Sisa</div>
                <div class="font-weight-bold text-indigo-darken-2">{{ detailItem.sisa }}</div>
              </v-col>
            </v-row>
            <div v-if="detailItem.catatan" class="mt-2 text-body-2">
              <strong>Catatan:</strong> {{ detailItem.catatan }}
            </div>
          </div>

          <div class="text-subtitle-2 font-weight-bold mb-2">Riwayat Pengantaran</div>
          <v-table density="compact">
            <thead>
              <tr>
                <th>Tanggal</th>
                <th class="text-end">Jumlah</th>
                <th>Catatan</th>
                <th>Petugas</th>
                <th v-if="isAdmin" class="text-center">Aksi</th>
              </tr>
            </thead>
            <tbody>
              <tr v-if="!detailItem?.pemenuhan?.length">
                <td :colspan="isAdmin ? 5 : 4" class="text-center text-medium-emphasis py-3">
                  Belum ada riwayat pengantaran.
                </td>
              </tr>
              <tr
                v-for="row in detailItem?.pemenuhan"
                :key="row.id"
                :class="{ 'text-decoration-line-through text-medium-emphasis': row.is_void }"
              >
                <td>{{ formatDate(row.tanggal_pemenuhan) }}</td>
                <td class="text-end font-weight-medium">{{ row.jumlah }}</td>
                <td>
                  {{ row.catatan || '-' }}
                  <div v-if="row.is_void" class="text-caption text-error">
                    Void: {{ row.void_reason }}
                  </div>
                </td>
                <td>{{ row.user?.username || '-' }}</td>
                <td v-if="isAdmin" class="text-center">
                  <v-btn
                    v-if="!row.is_void"
                    size="x-small"
                    color="error"
                    variant="text"
                    @click="openVoidDialog(row)"
                  >
                    Void
                  </v-btn>
                </td>
              </tr>
            </tbody>
          </v-table>
        </v-card-text>
        <v-divider />
        <v-card-actions class="pa-3 justify-end">
          <v-btn variant="text" @click="dialogDetail = false">Tutup</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <!-- Dialog Void Pengantaran (Admin) -->
    <v-dialog v-model="dialogVoid" max-width="440" persistent>
      <v-card rounded="lg">
        <v-card-title class="text-h6 font-weight-bold pa-4">
          Void Riwayat Pengantaran
        </v-card-title>
        <v-divider />
        <v-card-text class="pa-4">
          <v-alert v-if="voidNonFieldErrors.length" type="error" variant="tonal" class="mb-3">
            <div v-for="(err, idx) in voidNonFieldErrors" :key="idx">{{ err }}</div>
          </v-alert>
          <v-text-field
            v-model="voidReason"
            label="Alasan Void *"
            variant="outlined"
            density="comfortable"
            :error-messages="voidFieldErrors.alasan"
          />
        </v-card-text>
        <v-divider />
        <v-card-actions class="pa-3 justify-end">
          <v-btn variant="text" :disabled="loadingAction" @click="dialogVoid = false">
            Batal
          </v-btn>
          <v-btn
            color="error"
            variant="flat"
            :loading="loadingAction"
            :disabled="!voidReason.trim()"
            @click="submitVoid"
          >
            Void Data
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <!-- Dialog Konfirmasi Batalkan (Admin) -->
    <v-dialog v-model="dialogBatalkan" max-width="420">
      <v-card rounded="lg">
        <v-card-title class="text-h6 font-weight-bold pa-4">
          Batalkan Pengiriman?
        </v-card-title>
        <v-card-text>
          Antrean pengiriman untuk <strong>{{ activeItem?.customer?.customer_name }}</strong> akan dibatalkan.
        </v-card-text>
        <v-card-actions class="pa-3 justify-end">
          <v-btn variant="text" :disabled="loadingAction" @click="dialogBatalkan = false">
            Tidak
          </v-btn>
          <v-btn
            color="error"
            variant="flat"
            :loading="loadingAction"
            @click="submitBatalkan"
          >
            Ya, Batalkan
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <!-- Snackbars -->
    <v-snackbar v-model="snackbarSuccess.show" color="success" timeout="2500">
      {{ snackbarSuccess.message }}
    </v-snackbar>
    <v-snackbar v-model="snackbarError.show" color="error" timeout="3500">
      <div v-for="(msg, i) in snackbarError.messages" :key="i">{{ msg }}</div>
    </v-snackbar>
  </v-container>
</template>

<script setup lang="ts">
import { computed, onMounted } from 'vue';
import store from '@/store/store';
import { IS_ADMIN_GETTER } from '@/store/storeconstant';
import { useGlobal } from '@/composables/useGlobal';
import { usePengiriman } from '@/composables/usePengiriman';
import type { Pengiriman, PengirimanStatus, ReceivableSnapshot } from '@/types';

const { formatPrice } = useGlobal();

const isAdmin = computed(() => Boolean(store.getters[`auth/${IS_ADMIN_GETTER}`]));

const {
  items,
  totalItems,
  page,
  perPage,
  filters,
  loadingList,
  loadingDetail,
  loadingAction,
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
  createForm,
  formFieldErrors,
  formNonFieldErrors,
  pemenuhanForm,
  pemenuhanFieldErrors,
  pemenuhanNonFieldErrors,
  paymentForm,
  paymentMethodOptions,
  loadActivePaymentMethods,
  onTogglePayment,
  voidReason,
  voidFieldErrors,
  voidNonFieldErrors,
  fetchList,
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
} = usePengiriman();

const headers = [
  { title: 'Tanggal', key: 'tanggal_kirim', align: 'start' as const },
  { title: 'Customer', key: 'customer', align: 'start' as const },
  { title: 'Item', key: 'item', align: 'start' as const },
  { title: 'Pesan', key: 'jumlah', align: 'end' as const },
  { title: 'Terkirim', key: 'jumlah_terkirim', align: 'end' as const },
  { title: 'Sisa', key: 'sisa', align: 'end' as const },
  { title: 'Status Bayar', key: 'receivable', align: 'center' as const },
  { title: 'Status', key: 'status', align: 'center' as const },
  { title: 'Aksi', key: 'actions', align: 'center' as const, sortable: false },
];

const statusFilterOptions = [
  { title: 'Semua Status', value: '' },
  { title: 'Pending', value: 'pending' },
  { title: 'Sebagian', value: 'sebagian' },
  { title: 'Selesai', value: 'selesai' },
  { title: 'Dibatalkan', value: 'dibatalkan' },
];

const isReceivablePaid = (receivable?: ReceivableSnapshot | null) => {
  if (!receivable) return true;
  return (
    String(receivable.status).toUpperCase() === 'PAID' ||
    Number(receivable.remaining_amount) <= 0
  );
};

const canDeliver = (item: Pengiriman) =>
  ['pending', 'sebagian'].includes(item.status) && Number(item.sisa) > 0;

const canCancel = (item: Pengiriman) =>
  item.status === 'pending' && Number(item.jumlah_terkirim) === 0;

const getStatusColor = (status?: PengirimanStatus | string) => {
  switch (status) {
    case 'pending':
      return 'orange-darken-3';
    case 'sebagian':
      return 'amber-darken-3';
    case 'selesai':
      return 'teal-darken-2';
    case 'dibatalkan':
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

const onFilterChange = () => {
  page.value = 1;
  fetchList();
};

onMounted(async () => {
  await Promise.all([
    fetchList(),
    fetchDropdownOptions(),
    loadActivePaymentMethods().catch(() => undefined),
  ]);
});
</script>