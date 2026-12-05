<template>
  <div class="asset-page" :class="{ 'asset-page--dark': isDark }">
    <v-container class="asset-container">
      <!-- ========== HEADER BANNER ========== -->
      <header class="page-banner">
        <div class="d-flex align-center ga-4 banner-content">
          <div class="icon-tile icon-tile--lg icon-tile--white">
            <v-icon icon="mdi-database-cog-outline" size="26" />
          </div>
          <div>
            <h1 class="page-title">Asset Management</h1>
            <p class="page-subtitle">Streamline your asset tracking and management</p>
          </div>
        </div>

        <v-chip class="count-chip d-none d-sm-flex banner-content" variant="flat" prepend-icon="mdi-cube-outline">
          {{ assets.length }} Asset
        </v-chip>
      </header>

      <!-- ========== CREATE ASSET FORM ========== -->
      <v-card class="surface-card mt-8" elevation="0" rounded="xl">
        <div class="section-head">
          <div class="icon-tile"><v-icon icon="mdi-plus" size="20" /></div>
          <div>
            <h2 class="section-title">Create New Asset</h2>
            <p class="section-caption">Catat pergerakan stok asset baru</p>
          </div>
        </div>

        <v-card-text class="pa-6">
          <v-form @submit.prevent="onCreateAsset">
            <v-row>
              <v-col cols="12" md="6">
                <v-select
                  v-model="assetData.item_id"
                  :items="mItems"
                  item-title="item_name"
                  item-value="id"
                  label="Asset Name"
                  variant="outlined"
                  rounded="lg"
                  prepend-inner-icon="mdi-cube-outline"
                  required
                />
              </v-col>

              <v-col cols="12" md="6">
                <div class="d-flex align-start ga-3">
                  <v-select
                    v-model="assetData.owner_id"
                    :items="assetOwners"
                    item-title="name"
                    item-value="id"
                    label="Owner"
                    variant="outlined"
                    rounded="lg"
                    prepend-inner-icon="mdi-account-outline"
                    required
                    class="flex-grow-1"
                  />
                  <v-tooltip v-if="isAdmin" text="Create Owner" location="top">
                    <template #activator="{ props }">
                      <v-btn
                        v-bind="props"
                        icon="mdi-account-plus-outline"
                        variant="tonal"
                        rounded="lg"
                        size="large"
                        :color="accentColor"
                        @click="dialogOwner = true"
                      />
                    </template>
                  </v-tooltip>
                </div>
              </v-col>
            </v-row>

            <v-row>
              <v-col cols="12" md="6">
                <label class="field-label">Tipe Transaksi (Stock Movement)</label>
                <v-btn-toggle
                  v-model="assetData.flag"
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
              </v-col>

              <v-col cols="12" md="6">
                <label class="field-label">Jumlah (Quantity)</label>
                <v-text-field
                  v-model.number="assetData.quantity"
                  label="Quantity"
                  prepend-inner-icon="mdi-counter"
                  type="number"
                  variant="outlined"
                  rounded="lg"
                  min="1"
                  required
                />
              </v-col>
            </v-row>

            <!-- Optional Pricing -->
            <div class="pricing-box my-2">
              <div class="d-flex align-center justify-space-between ga-4">
                <div class="d-flex align-center ga-3">
                  <div class="icon-tile icon-tile--sm" :class="{ 'icon-tile--muted': !showPricing }">
                    <v-icon icon="mdi-cash-multiple" size="18" />
                  </div>
                  <div>
                    <div class="pricing-title">Atur Modal &amp; Harga Jual (Opsional)</div>
                    <div class="section-caption">
                      Aktifkan bila ingin mencatat Cost of Goods (COGS) dan Selling Price
                    </div>
                  </div>
                </div>
                <v-switch v-model="showPricing" color="primary" density="compact" hide-details inset />
              </div>

              <v-expand-transition>
                <div v-if="showPricing" class="pricing-fields">
                  <v-row>
                    <v-col cols="12" md="6">
                      <v-text-field
                        v-model.number="assetData.cogs"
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
                    <v-col cols="12" md="6">
                      <v-text-field
                        v-model.number="assetData.selling_price"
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
              v-model="assetData.description"
              label="Description"
              variant="outlined"
              rounded="lg"
              rows="3"
              auto-grow
              class="mt-4"
              prepend-inner-icon="mdi-note-text-outline"
            />

            <v-btn
              type="submit"
              class="submit-btn mt-2"
              :loading="loadingButtonCreate"
              block
              rounded="lg"
              size="large"
              prepend-icon="mdi-plus"
            >
              Create Asset
            </v-btn>
          </v-form>
        </v-card-text>
      </v-card>

      <!-- ========== ASSET LIST ========== -->
      <v-card class="surface-card mt-8" elevation="0" rounded="xl">
        <div class="section-head">
          <div class="icon-tile"><v-icon icon="mdi-format-list-bulleted" size="20" /></div>
          <div>
            <h2 class="section-title">Asset Inventory</h2>
            <p class="section-caption">Daftar seluruh asset yang tercatat</p>
          </div>
        </div>

        <v-card-text class="pa-4">
          <v-data-table
            :headers="headerAsset"
            :items="assets"
            :loading="loading"
            class="asset-table"
            hover
          >
            <template #[`item.cogs`]="{ item }">
              {{ item.cogs ? formatPrice(item.cogs) : '-' }}
            </template>

            <template #[`item.selling_price`]="{ item }">
              {{ item.selling_price ? formatPrice(item.selling_price) : '-' }}
            </template>

            <template #[`item.actions`]="{ item }">
              <v-tooltip text="Details" location="top">
                <template #activator="{ props }">
                  <v-btn
                    v-bind="props"
                    icon="mdi-information-outline"
                    variant="text"
                    size="small"
                    :color="accentColor"
                    :loading="loadingDetailKey === `${item.owner_id}-${item.item_id}`"
                    @click="goToAssetDetails(item.owner_id, item.item_id)"
                  />
                </template>
              </v-tooltip>
            </template>
          </v-data-table>
        </v-card-text>
      </v-card>

      <!-- ========== DIALOGS & FEEDBACK ========== -->
      <DialogOwner
        :dialog="dialogOwner"
        :headers="headerOwner"
        :owners="assetOwners"
        @close="dialogOwner = false"
      />

      <SnackbarSuccess v-model="hasSaved" message="Action completed successfully!" :timeout="2000" />
      <SnackbarError v-model="validationShowError" :messages="validationErrorMessages" :timeout="2000" />
    </v-container>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { useTheme } from 'vuetify';
import { headerOwner } from '@/types/Asset';
import { useAsset } from '@/composables/useAsset';
import { useMasterItem } from '@/composables/useMasterItem';
import { useGlobal } from '@/composables/useGlobal';
import { useAuth } from '@/composables/useAuth';
import { SnackbarError, SnackbarSuccess } from '../globalComponent';
import DialogOwner from './DialogOwner.vue';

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

const { isAdmin } = useAuth();

const {
  dialogOwner,
  headerAsset,
  assetData,
  hasSaved,
  resetAssetForm,
  assetOwners,
  assets,
  loading,
  loadingButtonCreate,
  loadAssets,
  loadOwners,
  createAsset,
  loadingDetailKey,
  goToAssetDetails,
} = useAsset();

const { mItems, loadMasterItem } = useMasterItem();

/* ------------------------------------------------------*
 * STATIC CONFIG                                         *
 * ----------------------------------------------------- */
const flagOptions = [
  { value: 'MASUK', label: 'Stock Masuk', icon: 'mdi-arrow-down-bold-circle-outline', className: 'segmented__btn--in' },
  { value: 'KELUAR', label: 'Stock Keluar', icon: 'mdi-arrow-up-bold-circle-outline', className: 'segmented__btn--out' },
] as const;

/* ------------------------------------------------------*
 * LOCAL STATE                                           *
 * ----------------------------------------------------- */
const showPricing = ref(false);

/* ------------------------------------------------------*
 * HELPERS                                               *
 * ----------------------------------------------------- */
/** Menjalankan aksi async dan menampilkan error lewat snackbar bila gagal. */
const runSafely = async (action: () => Promise<unknown>) => {
  try {
    await action();
  } catch (e) {
    validationError(e);
  }
};

/** Menyusun payload create; harga hanya dikirim bila pricing diaktifkan. */
const buildAssetPayload = () => ({
  ...assetData,
  quantity: Number(assetData.quantity),
  flag: assetData.flag || 'MASUK',
  cogs: showPricing.value && assetData.cogs ? Number(assetData.cogs) : null,
  selling_price: showPricing.value && assetData.selling_price ? Number(assetData.selling_price) : null,
});

/* ------------------------------------------------------*
 * ACTIONS                                               *
 * ----------------------------------------------------- */
const onCreateAsset = () =>
  runSafely(async () => {
    await createAsset(buildAssetPayload());
    await loadAssets();
    resetAssetForm();
    showPricing.value = false;
  });

/* ------------------------------------------------------*
 * LIFECYCLE                                             *
 * ----------------------------------------------------- */
onMounted(() => {
  runSafely(loadMasterItem);
  runSafely(loadAssets);
  runSafely(loadOwners);
});
</script>

<style scoped>
/* ======================================================
 * THEME TOKENS — semua warna light/dark ada di sini saja
 * Palet: biru & putih, bar/header biru muda
 * ====================================================== */
.asset-page {
  /* Warna primary Vuetify (fokus input, switch, loader) khusus halaman ini */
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

  background-color: var(--page-bg);
  min-height: 100vh;
}

.asset-page--dark {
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
  --banner-title: #ffffff;
  --banner-sub: #bcd4f3;
  --head-bg: rgba(59, 130, 246, 0.07);
  --th-bg: rgba(59, 130, 246, 0.08);
  --row-hover: rgba(59, 130, 246, 0.1);
  --box-bg: rgba(59, 130, 246, 0.04);

  --success: #34d399;
  --success-soft: rgba(52, 211, 153, 0.14);
  --danger: #fb7185;
  --danger-soft: rgba(251, 113, 133, 0.14);
}

.asset-container {
  max-width: 1100px;
}

/* ======================================================
 * HEADER BANNER (biru muda)
 * ====================================================== */
.page-banner {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 24px 28px;
  overflow: hidden;
  border-radius: 24px;
  background: var(--banner-bg);
  border: 1px solid rgba(255, 255, 255, 0.5);
  box-shadow: 0 10px 28px var(--accent-glow);
}

.asset-page--dark .page-banner {
  border-color: var(--border);
}

.banner-content {
  position: relative;
  z-index: 1;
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

.asset-page--dark .count-chip {
  background: rgba(255, 255, 255, 0.1) !important;
  color: #ffffff !important;
  box-shadow: none;
}

/* ======================================================
 * ICON TILE (dipakai header, section, pricing)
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

.asset-page--dark .icon-tile--white {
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
 * FORM CONTROLS
 * ====================================================== */
.asset-page :deep(.v-field) {
  color: var(--text);
}

.asset-page :deep(.v-field__outline) {
  color: var(--border);
  --v-field-border-opacity: 1;
}

.asset-page :deep(.v-field:hover .v-field__outline) {
  color: var(--accent-from);
}

.asset-page :deep(.v-field--focused .v-field__outline) {
  color: rgb(var(--v-theme-primary));
}

.asset-page :deep(.v-label),
.asset-page :deep(.v-field__prepend-inner .v-icon) {
  color: var(--muted);
  opacity: 1;
}

/* ======================================================
 * BUTTONS
 * ====================================================== */
.submit-btn {
  background: linear-gradient(135deg, var(--accent-from), var(--accent-to)) !important;
  box-shadow: 0 8px 20px var(--accent-glow) !important;
  color: #ffffff !important;
  font-weight: 600;
  letter-spacing: 0.2px;
  text-transform: none;
  transition: transform 0.15s ease, box-shadow 0.15s ease;
}

.submit-btn:hover {
  transform: translateY(-1px);
  box-shadow: 0 12px 26px var(--accent-glow) !important;
}

/* ======================================================
 * DATA TABLE
 * ====================================================== */
.asset-table {
  background: transparent !important;
  color: var(--text);
}

.asset-table :deep(.v-table__wrapper) {
  background-color: transparent !important;
}

.asset-table :deep(thead) {
  background-color: var(--th-bg);
}

.asset-table :deep(th) {
  padding: 12px 16px !important;
  color: var(--muted) !important;
  font-size: 0.72rem;
  font-weight: 600 !important;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  border-bottom: 1px solid var(--border) !important;
}

.asset-table :deep(td) {
  padding: 14px 16px !important;
  color: var(--text) !important;
  border-bottom: 1px solid var(--border) !important;
}

.asset-table :deep(tbody tr:last-child td) {
  border-bottom: none !important;
}

.asset-table :deep(tbody tr:hover td) {
  background-color: var(--row-hover) !important;
}

.asset-table :deep(.v-data-table-footer) {
  color: var(--muted);
  border-top: 1px solid var(--border);
}
</style>