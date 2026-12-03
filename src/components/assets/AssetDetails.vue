<template>
  <div class="detail-page" :class="{ 'is-dark': isDark }">
    <v-container class="detail-container">
      <!-- ========== TOP BAR ========== -->
      <div class="d-flex align-center mb-4">
        <v-btn
          variant="text"
          :color="accentColor"
          class="back-btn"
          prepend-icon="mdi-arrow-left"
          :loading="isNavigatingBack"
          @click="goBack"
        >
          Back to Asset List
        </v-btn>
      </div>

      <!-- ========== HEADER BANNER ========== -->
      <header class="page-banner">
        <div class="d-flex align-center ga-4 banner-content">
          <div class="icon-tile icon-tile--lg icon-tile--white">
            <v-icon icon="mdi-information-outline" size="26" />
          </div>
          <div>
            <h1 class="page-title">Asset Details</h1>
            <p class="page-subtitle">Review and update asset information</p>
          </div>
        </div>

        <v-chip class="count-chip d-none d-sm-flex banner-content" variant="flat" prepend-icon="mdi-history">
          {{ assetDetails.length }} Record
        </v-chip>
      </header>

      <!-- ========== TABLE CARD ========== -->
      <v-card class="surface-card mt-6" rounded="xl" elevation="0">
        <v-card-text class="pa-4 pa-sm-6">
          <!-- Loading -->
          <v-skeleton-loader v-if="loading" type="table-heading, table-row@3" />

          <!-- Table -->
          <v-data-table-virtual
            v-else
            :headers="headerAssetDetail"
            :items="assetDetails"
            item-value="id"
            class="detail-table"
            hover
          >
            <template #[`item.flag`]="{ item }">
              <v-chip
                size="small"
                variant="flat"
                class="flag-chip"
                :class="isOutgoing(item) ? 'flag-chip--out' : 'flag-chip--in'"
              >
                <v-icon start size="14">
                  {{ isOutgoing(item) ? 'mdi-arrow-up-bold-circle' : 'mdi-arrow-down-bold-circle' }}
                </v-icon>
                {{ isOutgoing(item) ? 'Keluar' : 'Masuk' }}
              </v-chip>
            </template>

            <template #[`item.quantity`]="{ item }">
              <span class="qty" :class="isOutgoing(item) ? 'qty--out' : 'qty--in'">
                {{ formatQuantity(item) }}
              </span>
            </template>

            <template #[`item.selling_price`]="{ value }">
              {{ value ? formatPrice(value) : '-' }}
            </template>

            <template #[`item.cogs`]="{ value }">
              {{ value ? formatPrice(value) : '-' }}
            </template>

            <template #[`item.actions`]="{ item }">
              <v-tooltip text="Edit" location="top">
                <template #activator="{ props }">
                  <v-btn
                    v-bind="props"
                    icon="mdi-pencil-outline"
                    size="small"
                    variant="tonal"
                    :color="accentColor"
                    @click="openEditAssetDialog(item)"
                  />
                </template>
              </v-tooltip>
            </template>
          </v-data-table-virtual>
        </v-card-text>
      </v-card>

      <!-- ========== UPDATE DIALOG ========== -->
      <v-dialog v-model="dialogUpdateAssetDetail" max-width="620px" persistent>
        <v-card class="surface-card detail-dialog" :class="{ 'is-dark': isDark }" rounded="xl" elevation="0">
          <div class="section-head">
            <div class="icon-tile"><v-icon icon="mdi-pencil-outline" size="20" /></div>
            <div>
              <h2 class="section-title">Update Asset</h2>
              <p class="section-caption">Perbarui informasi dan pergerakan stok</p>
            </div>
          </div>

          <v-card-text class="pa-6 pb-2">
            <v-autocomplete
              v-model="assetToUpdate.item_id"
              :items="mItems"
              item-title="item_name"
              item-value="id"
              label="Asset Name"
              variant="outlined"
              rounded="lg"
              prepend-inner-icon="mdi-cube-outline"
              required
            />
            <v-autocomplete
              v-model="assetToUpdate.owner_id"
              :items="assetOwners"
              item-title="name"
              item-value="id"
              label="Owner Name"
              variant="outlined"
              rounded="lg"
              prepend-inner-icon="mdi-account-outline"
              required
            />

            <div class="mb-4">
              <label class="field-label">Tipe Transaksi (Stock Movement)</label>
              <v-btn-toggle
                v-model="assetToUpdate.flag"
                mandatory
                divided
                rounded="lg"
                variant="outlined"
                density="comfortable"
                class="segmented"
              >
                <v-btn
                  v-for="option in flagOptions"
                  :key="option.value"
                  :value="option.value"
                  :prepend-icon="option.icon"
                  :class="['segmented__btn', option.className]"
                >
                  {{ option.label }}
                </v-btn>
              </v-btn-toggle>
            </div>

            <v-text-field
              v-model.number="assetToUpdate.quantity"
              label="Quantity"
              type="number"
              variant="outlined"
              rounded="lg"
              prepend-inner-icon="mdi-counter"
              min="1"
              required
            />

            <!-- Optional Pricing -->
            <div class="pricing-box mb-5">
              <div class="d-flex align-center justify-space-between ga-4">
                <div class="d-flex align-center ga-3">
                  <div class="icon-tile icon-tile--sm" :class="{ 'icon-tile--muted': !showEditPricing }">
                    <v-icon icon="mdi-cash-multiple" size="18" />
                  </div>
                  <div>
                    <div class="pricing-title">Atur Modal &amp; Harga Jual (Opsional)</div>
                    <div class="section-caption">
                      Aktifkan bila ingin mencatat Cost of Goods (COGS) dan Selling Price
                    </div>
                  </div>
                </div>
                <v-switch v-model="showEditPricing" color="primary" density="compact" hide-details inset />
              </div>

              <v-expand-transition>
                <div v-if="showEditPricing" class="pricing-fields">
                  <v-row>
                    <v-col cols="12" sm="6">
                      <v-text-field
                        v-model.number="assetToUpdate.cogs"
                        label="Cost of Goods (COGS)"
                        prepend-inner-icon="mdi-cash-multiple"
                        type="number"
                        variant="outlined"
                        rounded="lg"
                        clearable
                        min="0"
                        hide-details
                      />
                    </v-col>
                    <v-col cols="12" sm="6">
                      <v-text-field
                        v-model.number="assetToUpdate.selling_price"
                        label="Selling Price"
                        prepend-inner-icon="mdi-currency-usd"
                        type="number"
                        variant="outlined"
                        rounded="lg"
                        clearable
                        min="0"
                        hide-details
                      />
                    </v-col>
                  </v-row>
                </div>
              </v-expand-transition>
            </div>

            <v-textarea
              v-model="assetToUpdate.description"
              label="Description"
              variant="outlined"
              rounded="lg"
              rows="3"
              auto-grow
              prepend-inner-icon="mdi-note-text-outline"
            />
          </v-card-text>

          <v-card-actions class="pa-4 pt-0">
            <v-spacer />
            <v-btn class="cancel-btn" variant="text" rounded="lg" @click="dialogUpdateAssetDetail = false">
              Cancel
            </v-btn>
            <v-btn
              class="primary-btn"
              rounded="lg"
              prepend-icon="mdi-content-save-outline"
              :loading="loadingButtonUpdate"
              @click="onUpdateAsset"
            >
              Update
            </v-btn>
          </v-card-actions>
        </v-card>
      </v-dialog>

      <!-- ========== FEEDBACK ========== -->
      <SnackbarError v-model="validationShowError" :messages="validationErrorMessages" :timeout="2000" />
      <SnackbarSuccess v-model="hasSaved" message="Action completed successfully!" :timeout="2000" />
    </v-container>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { useRoute } from 'vue-router';
import { useTheme } from 'vuetify';
import { Asset } from '@/types/Asset';
import { useAsset } from '@/composables/useAsset';
import { useGlobal } from '@/composables/useGlobal';
import { useMasterItem } from '@/composables/useMasterItem';
import { SnackbarError, SnackbarSuccess } from '@/components/globalComponent';

/* ------------------------------------------------------*
 * THEME                                                 *
 * ----------------------------------------------------- */
const theme = useTheme();
const isDark = computed(() => theme.global.current.value.dark);
const accentColor = computed(() => (isDark.value ? 'blue-lighten-2' : 'blue-darken-2'));

/* ------------------------------------------------------*
 * COMPOSABLES                                           *
 * ----------------------------------------------------- */
const {
  formatPrice,
  validationErrorMessages,
  validationShowError,
  validationError,
} = useGlobal();

const { mItems, loadMasterItem } = useMasterItem();

const {
  headerAssetDetail,
  loading,
  loadingButtonUpdate,
  assetToUpdate,
  updateAsset,
  loadAssetDetail,
  loadOwners,
  isNavigatingBack,
  goBack,
  hasSaved,
  assetOwners,
  assetDetails,
  resetAssetDetail,
} = useAsset();

/* ------------------------------------------------------*
 * STATIC CONFIG                                         *
 * ----------------------------------------------------- */
const flagOptions = [
  { value: 'MASUK', label: 'Stock Masuk', icon: 'mdi-arrow-down-bold-circle-outline', className: 'segmented__btn--in' },
  { value: 'KELUAR', label: 'Stock Keluar', icon: 'mdi-arrow-up-bold-circle-outline', className: 'segmented__btn--out' },
] as const;

/* ------------------------------------------------------*
 * STATE                                                 *
 * ----------------------------------------------------- */
const route = useRoute();
const ownerId = Number(route.params.owner_id);
const itemId = Number(route.params.item_id);

const dialogUpdateAssetDetail = ref(false);
const showEditPricing = ref(false);

/* ------------------------------------------------------*
 * HELPERS                                               *
 * ----------------------------------------------------- */
type StockRow = Pick<Asset, 'flag' | 'quantity'>;

/** Menjalankan aksi async dan menampilkan error lewat snackbar bila gagal. */
const runSafely = async (action: () => Promise<unknown>) => {
  try {
    await action();
  } catch (e) {
    validationError(e);
  }
};

/** Baris dianggap stok keluar bila flag KELUAR atau quantity negatif. */
const isOutgoing = (row: StockRow) => row.flag === 'KELUAR' || row.quantity < 0;

/** Menampilkan quantity bertanda: +5 untuk masuk, -5 untuk keluar. */
const formatQuantity = (row: StockRow) => {
  const amount = Math.abs(row.quantity);
  return isOutgoing(row) ? `-${amount}` : `+${amount}`;
};

/* ------------------------------------------------------*
 * ACTIONS                                               *
 * ----------------------------------------------------- */
const openEditAssetDialog = (asset: Asset) => {
  showEditPricing.value = Boolean(
    (asset.cogs && asset.cogs > 0) || (asset.selling_price && asset.selling_price > 0),
  );

  Object.assign(assetToUpdate, {
    ...asset,
    flag: asset.flag || (asset.quantity < 0 ? 'KELUAR' : 'MASUK'),
    quantity: Math.abs(asset.quantity),
    cogs: asset.cogs ?? null,
    selling_price: asset.selling_price ?? null,
  });
  dialogUpdateAssetDetail.value = true;
};

/** Menyusun payload update; harga hanya dikirim bila pricing diaktifkan. */
const buildUpdatePayload = () => ({
  ...assetToUpdate,
  quantity: Number(assetToUpdate.quantity),
  flag: assetToUpdate.flag || 'MASUK',
  cogs: showEditPricing.value && assetToUpdate.cogs ? Number(assetToUpdate.cogs) : null,
  selling_price: showEditPricing.value && assetToUpdate.selling_price ? Number(assetToUpdate.selling_price) : null,
});

const onUpdateAsset = () =>
  runSafely(async () => {
    await updateAsset(buildUpdatePayload());
    await loadAssetDetail(assetToUpdate.owner_id, assetToUpdate.item_id);
    dialogUpdateAssetDetail.value = false;
  });

const onLoadAssetDetail = () => {
  resetAssetDetail();
  return runSafely(() => loadAssetDetail(ownerId, itemId));
};

/* ------------------------------------------------------*
 * LIFECYCLE                                             *
 * ----------------------------------------------------- */
onMounted(() => {
  onLoadAssetDetail();
  runSafely(loadOwners);
  runSafely(loadMasterItem);
});
</script>

<style scoped>
/* ======================================================
 * THEME TOKENS — sama dengan halaman Asset Management.
 * Dialog di-teleport keluar dari halaman, jadi token
 * dideklarasikan juga untuk .detail-dialog.
 * ====================================================== */
.detail-page,
.detail-dialog {
  /* Warna primary Vuetify (fokus input, switch, loader) khusus komponen ini */
  --v-theme-primary: 37, 99, 235;

  --accent-from: #2f7cf6;
  --accent-to: #0ea5e9;
  --accent-soft: rgba(47, 124, 246, 0.1);
  --accent-glow: rgba(47, 124, 246, 0.35);

  --page-bg: #f3f8ff;
  --surface: #ffffff;
  --border: #d3e4fa;
  --shadow: 0 1px 2px rgba(30, 64, 120, 0.05), 0 10px 28px rgba(30, 64, 120, 0.07);
  --text: #0b1f3a;
  --muted: #5b7090;

  --banner-bg: linear-gradient(120deg, #3b82f6 0%, #38bdf8 100%);
  --banner-title: #ffffff;
  --banner-sub: rgba(255, 255, 255, 0.9);
  --head-bg: #e0f0ff;
  --th-bg: #dcecff;
  --row-hover: #eaf4ff;
  --box-bg: #f5faff;

  --success: #059669;
  --success-soft: rgba(16, 185, 129, 0.12);
  --danger: #e11d48;
  --danger-soft: rgba(244, 63, 94, 0.12);
}

.detail-page.is-dark,
.detail-dialog.is-dark {
  --v-theme-primary: 96, 165, 250;

  --accent-from: #3b82f6;
  --accent-to: #38bdf8;
  --accent-soft: rgba(96, 165, 250, 0.14);
  --accent-glow: rgba(59, 130, 246, 0.35);

  --page-bg: #060d1a;
  --surface: #0c1628;
  --border: rgba(147, 197, 253, 0.12);
  --shadow: 0 1px 2px rgba(0, 0, 0, 0.4), 0 14px 34px rgba(0, 0, 0, 0.4);
  --text: #e6f0ff;
  --muted: #8aa4c8;

  --banner-bg: linear-gradient(120deg, #1d4ed8 0%, #0284c7 100%);
  --head-bg: rgba(59, 130, 246, 0.07);
  --th-bg: rgba(59, 130, 246, 0.08);
  --row-hover: rgba(59, 130, 246, 0.1);
  --box-bg: rgba(59, 130, 246, 0.04);

  --success: #34d399;
  --success-soft: rgba(52, 211, 153, 0.14);
  --danger: #fb7185;
  --danger-soft: rgba(251, 113, 133, 0.14);
}

/* ======================================================
 * LAYOUT
 * ====================================================== */
.detail-page {
  background-color: var(--page-bg);
  min-height: 100vh;
}

.detail-container {
  max-width: 1100px;
}

.back-btn {
  text-transform: none;
  font-weight: 500;
  letter-spacing: 0;
}

/* ======================================================
 * HEADER BANNER (biru cerah)
 * ====================================================== */
.page-banner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 24px 28px;
  border-radius: 24px;
  background: var(--banner-bg);
  border: 1px solid rgba(255, 255, 255, 0.5);
  box-shadow: 0 10px 28px var(--accent-glow);
}

.detail-page.is-dark .page-banner {
  border-color: var(--border);
}

.page-title {
  font-size: 1.6rem;
  font-weight: 700;
  letter-spacing: -0.02em;
  color: var(--banner-title);
}

.page-subtitle {
  margin-top: 2px;
  font-size: 0.9rem;
  color: var(--banner-sub);
}

.count-chip {
  background: #ffffff !important;
  color: var(--accent-from) !important;
  font-weight: 600;
  box-shadow: 0 4px 12px rgba(30, 64, 120, 0.12);
}

.detail-page.is-dark .count-chip {
  background: rgba(255, 255, 255, 0.1) !important;
  color: #ffffff !important;
  box-shadow: none;
}

/* ======================================================
 * ICON TILE
 * ====================================================== */
.icon-tile {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  width: 40px;
  height: 40px;
  border-radius: 12px;
  color: #ffffff;
  background: linear-gradient(135deg, var(--accent-from), var(--accent-to));
  box-shadow: 0 6px 14px var(--accent-glow);
  transition: background 0.2s ease, color 0.2s ease, box-shadow 0.2s ease;
}

.icon-tile--lg {
  width: 52px;
  height: 52px;
  border-radius: 16px;
}

.icon-tile--sm {
  width: 34px;
  height: 34px;
  border-radius: 10px;
}

.icon-tile--white {
  color: var(--accent-from);
  background: #ffffff;
  box-shadow: 0 6px 16px rgba(30, 64, 120, 0.15);
}

.detail-page.is-dark .icon-tile--white {
  color: #ffffff;
  background: rgba(255, 255, 255, 0.12);
  box-shadow: none;
}

.icon-tile--muted {
  color: var(--muted);
  background: var(--accent-soft);
  box-shadow: none;
}

/* ======================================================
 * SURFACE CARD & SECTION HEAD (bar biru muda)
 * ====================================================== */
.surface-card {
  overflow: hidden;
  background-color: var(--surface) !important;
  border: 1px solid var(--border) !important;
  box-shadow: var(--shadow) !important;
}

.section-head {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 18px 24px;
  background-color: var(--head-bg);
  border-bottom: 1px solid var(--border);
}

.section-title {
  font-size: 1.05rem;
  font-weight: 600;
  color: var(--text);
}

.section-caption {
  font-size: 0.78rem;
  color: var(--muted);
}

.field-label {
  display: block;
  margin-bottom: 8px;
  font-size: 0.78rem;
  font-weight: 500;
  color: var(--muted);
}

/* ======================================================
 * TABLE
 * ====================================================== */
.detail-table {
  background: transparent !important;
  color: var(--text);
}

.detail-table :deep(.v-table__wrapper) {
  background-color: transparent !important;
}

.detail-table :deep(thead) {
  background-color: var(--th-bg);
}

.detail-table :deep(th) {
  padding: 12px 16px !important;
  color: var(--muted) !important;
  font-size: 0.72rem;
  font-weight: 600 !important;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  border-bottom: 1px solid var(--border) !important;
}

.detail-table :deep(td) {
  padding: 14px 16px !important;
  color: var(--text) !important;
  border-bottom: 1px solid var(--border) !important;
}

.detail-table :deep(tbody tr:last-child td) {
  border-bottom: none !important;
}

.detail-table :deep(tbody tr:hover td) {
  background-color: var(--row-hover) !important;
}

/* Chip & angka stok masuk / keluar */
.flag-chip {
  font-weight: 600;
}

.flag-chip--in {
  color: var(--success) !important;
  background-color: var(--success-soft) !important;
}

.flag-chip--out {
  color: var(--danger) !important;
  background-color: var(--danger-soft) !important;
}

.qty {
  font-weight: 700;
}

.qty--in {
  color: var(--success);
}

.qty--out {
  color: var(--danger);
}

/* ======================================================
 * SEGMENTED CONTROL (Stock Masuk / Keluar)
 * ====================================================== */
.segmented {
  width: 100%;
  height: 56px !important;
  border-color: var(--border) !important;
}

.segmented__btn {
  flex: 1;
  height: 100% !important;
  font-weight: 500;
  letter-spacing: 0;
  text-transform: none;
  color: var(--muted);
  border-color: var(--border) !important;
}

.segmented__btn--in.v-btn--active {
  color: var(--success);
  background-color: var(--success-soft);
}

.segmented__btn--out.v-btn--active {
  color: var(--danger);
  background-color: var(--danger-soft);
}

/* ======================================================
 * PRICING BOX
 * ====================================================== */
.pricing-box {
  padding: 16px;
  border-radius: 14px;
  border: 1px dashed var(--border);
  background-color: var(--box-bg);
}

.pricing-title {
  font-size: 0.9rem;
  font-weight: 600;
  color: var(--text);
}

.pricing-fields {
  margin-top: 16px;
  padding-top: 8px;
  border-top: 1px solid var(--border);
}

/* ======================================================
 * FORM CONTROLS (dialog)
 * ====================================================== */
.detail-dialog :deep(.v-field) {
  color: var(--text);
}

.detail-dialog :deep(.v-field__outline) {
  color: var(--border);
  --v-field-border-opacity: 1;
}

.detail-dialog :deep(.v-field:hover .v-field__outline) {
  color: var(--accent-from);
}

.detail-dialog :deep(.v-field--focused .v-field__outline) {
  color: rgb(var(--v-theme-primary));
}

.detail-dialog :deep(.v-label),
.detail-dialog :deep(.v-field__prepend-inner .v-icon) {
  color: var(--muted);
  opacity: 1;
}

/* ======================================================
 * BUTTONS
 * ====================================================== */
.cancel-btn {
  text-transform: none;
  font-weight: 500;
  color: var(--muted);
}

.primary-btn {
  background: linear-gradient(135deg, var(--accent-from), var(--accent-to)) !important;
  box-shadow: 0 8px 20px var(--accent-glow) !important;
  color: #ffffff !important;
  font-weight: 600;
  letter-spacing: 0.2px;
  text-transform: none;
  transition: transform 0.15s ease, box-shadow 0.15s ease;
}

.primary-btn:hover {
  transform: translateY(-1px);
  box-shadow: 0 12px 26px var(--accent-glow) !important;
}
</style>