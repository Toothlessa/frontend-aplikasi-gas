<template>
  <div class="asset-page" :class="{ 'is-dark': isDark }">
    <v-container fluid class="py-6 px-4 px-md-6">
      <!-- ================= TOP HEADER ================= -->
      <div class="d-flex flex-wrap align-center justify-space-between ga-3 mb-5">
        <div>
          <div class="d-flex align-center ga-2">
            <h1 class="text-h5 font-weight-bold page-title">Manajemen Asset</h1>
            <v-chip size="x-small" color="teal" variant="tonal" class="font-weight-bold">
              ASSETS
            </v-chip>
          </div>
          <p class="text-body-2 page-subtitle mt-1 mb-0">
            Pantau stok tabung, pergerakan keluar/masuk asset, dan kepemilikan
          </p>
        </div>

        <div class="d-flex flex-wrap align-center ga-2">
          <v-btn
            v-if="isAdmin"
            variant="tonal"
            color="teal"
            rounded="lg"
            prepend-icon="mdi-account-cog-outline"
            class="text-none font-weight-semibold"
            @click="dialogOwner = true"
          >
            Kelola Owner
          </v-btn>

          <v-btn
            icon="mdi-refresh"
            variant="tonal"
            :color="isDark ? 'grey-lighten-1' : 'grey-darken-2'"
            size="small"
            rounded="lg"
            :loading="loading"
            title="Muat ulang data asset"
            @click="runSafely(loadAssets)"
          />
        </div>
      </div>

      <!-- ================= KPI SUMMARY CARDS ================= -->
      <v-row class="mb-4">
        <v-col cols="12" sm="4">
          <v-card class="kpi-card surface-card pa-4" elevation="0" rounded="xl">
            <div class="d-flex align-center justify-space-between">
              <div>
                <div class="text-caption font-weight-medium muted-text">Total Item Asset</div>
                <div class="text-h5 font-weight-bold mt-1 card-heading">
                  {{ assetStats.totalRecords }}
                  <span class="text-body-2 font-weight-regular muted-text">Jenis</span>
                </div>
              </div>
              <v-avatar size="44" rounded="lg" :color="isDark ? 'rgba(20, 184, 166, 0.16)' : 'teal-lighten-5'">
                <v-icon color="teal-darken-1" size="24">mdi-database-cog-outline</v-icon>
              </v-avatar>
            </div>
          </v-card>
        </v-col>

        <v-col cols="12" sm="4">
          <v-card class="kpi-card surface-card pa-4" elevation="0" rounded="xl">
            <div class="d-flex align-center justify-space-between">
              <div>
                <div class="text-caption font-weight-medium muted-text">Total Kuantitas Stok</div>
                <div class="text-h5 font-weight-bold mt-1 text-teal-accent-4">
                  {{ assetStats.totalQty.toLocaleString('id-ID') }}
                  <span class="text-body-2 font-weight-regular muted-text">Unit</span>
                </div>
              </div>
              <v-avatar size="44" rounded="lg" :color="isDark ? 'rgba(16, 185, 129, 0.16)' : 'green-lighten-5'">
                <v-icon color="green-darken-1" size="24">mdi-cube-outline</v-icon>
              </v-avatar>
            </div>
          </v-card>
        </v-col>

        <v-col cols="12" sm="4">
          <v-card class="kpi-card surface-card pa-4" elevation="0" rounded="xl">
            <div class="d-flex align-center justify-space-between">
              <div>
                <div class="text-caption font-weight-medium muted-text">Total Owner Terdaftar</div>
                <div class="text-h5 font-weight-bold mt-1 card-heading">
                  {{ assetOwners.length }}
                  <span class="text-body-2 font-weight-regular muted-text">Owner</span>
                </div>
              </div>
              <v-avatar size="44" rounded="lg" :color="isDark ? 'rgba(59, 130, 246, 0.16)' : 'blue-lighten-5'">
                <v-icon color="blue-darken-1" size="24">mdi-account-tie-outline</v-icon>
              </v-avatar>
            </div>
          </v-card>
        </v-col>
      </v-row>

      <!-- ================= MAIN CONTENT: FORM & TABLE ================= -->
      <v-row>
        <!-- LEFT COLUMN: CREATE ASSET MOVEMENT FORM -->
        <v-col cols="12" lg="4">
          <v-card class="surface-card overflow-hidden" elevation="0" rounded="xl">
            <div class="card-header px-6 py-4 d-flex align-center ga-3">
              <v-avatar color="rgba(255, 255, 255, 0.18)" size="40" rounded="lg">
                <v-icon color="white" size="22">mdi-plus-box-outline</v-icon>
              </v-avatar>
              <div>
                <div class="text-subtitle-1 font-weight-bold text-white">Catat Pergerakan Asset</div>
                <div class="text-caption text-white" style="opacity: 0.85;">
                  Tambah transaksi stok asset masuk atau keluar
                </div>
              </div>
            </div>

            <v-card-text class="pa-6">
              <v-form @submit.prevent="onCreateAsset">
                <!-- Asset Name -->
                <div class="mb-4">
                  <label class="field-label d-block mb-1">
                    Nama Asset <span class="text-error">*</span>
                  </label>
                  <v-autocomplete
                    v-model="assetData.item_id"
                    :items="mItems"
                    item-title="item_name"
                    item-value="id"
                    placeholder="Pilih item asset"
                    variant="outlined"
                    density="comfortable"
                    rounded="lg"
                    prepend-inner-icon="mdi-cube-outline"
                    hide-details="auto"
                    class="modern-field"
                    required
                  />
                </div>

                <!-- Owner -->
                <div class="mb-4">
                  <label class="field-label d-block mb-1">
                    Pemilik (Owner) <span class="text-error">*</span>
                  </label>
                  <div class="d-flex align-center ga-2">
                    <v-autocomplete
                      v-model="assetData.owner_id"
                      :items="assetActiveOwners"
                      item-title="name"
                      item-value="id"
                      placeholder="Pilih owner asset"
                      variant="outlined"
                      density="comfortable"
                      rounded="lg"
                      prepend-inner-icon="mdi-account-outline"
                      hide-details="auto"
                      class="modern-field flex-grow-1"
                      required
                    />
                    <v-tooltip v-if="isAdmin" text="Tambah Owner Baru" location="top">
                      <template #activator="{ props }">
                        <v-btn
                          v-bind="props"
                          icon="mdi-account-plus-outline"
                          variant="tonal"
                          color="teal"
                          rounded="lg"
                          height="48"
                          width="48"
                          @click="dialogOwner = true"
                        />
                      </template>
                    </v-tooltip>
                  </div>
                </div>

                <!-- Movement Type & Quantity -->
                <v-row dense class="mb-2">
                  <v-col cols="12" sm="7">
                    <label class="field-label d-block mb-1">Tipe Transaksi</label>
                    <v-btn-toggle
                      v-model="assetData.flag"
                      mandatory
                      divided
                      rounded="lg"
                      variant="outlined"
                      density="comfortable"
                      class="segmented w-100"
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

                  <v-col cols="12" sm="5">
                    <label class="field-label d-block mb-1">
                      Quantity <span class="text-error">*</span>
                    </label>
                    <v-text-field
                      v-model.number="assetData.quantity"
                      placeholder="0"
                      prepend-inner-icon="mdi-counter"
                      type="number"
                      variant="outlined"
                      density="comfortable"
                      rounded="lg"
                      hide-details="auto"
                      min="1"
                      class="modern-field"
                      required
                    />
                  </v-col>
                </v-row>

                <!-- Optional Pricing -->
                <div class="pricing-box my-4 pa-3 rounded-lg">
                  <div class="d-flex align-center justify-space-between ga-3">
                    <div class="d-flex align-center ga-2">
                      <v-icon size="20" :color="showPricing ? 'teal-darken-1' : 'grey'">
                        mdi-cash-multiple
                      </v-icon>
                      <div>
                        <div class="text-body-2 font-weight-semibold">Atur Modal &amp; Harga Jual</div>
                        <div class="text-caption muted-text">Opsional (COGS &amp; Selling Price)</div>
                      </div>
                    </div>
                    <v-switch v-model="showPricing" color="teal" density="compact" hide-details inset />
                  </div>

                  <v-expand-transition>
                    <div v-if="showPricing" class="mt-3 pt-3 pricing-divider">
                      <v-row dense>
                        <v-col cols="12" sm="6">
                          <label class="field-label d-block mb-1">Cost of Goods (COGS)</label>
                          <v-text-field
                            v-model.number="assetData.cogs"
                            placeholder="0"
                            prefix="Rp"
                            type="number"
                            variant="outlined"
                            density="compact"
                            rounded="lg"
                            clearable
                            min="0"
                            hide-details
                            class="modern-field"
                          />
                        </v-col>
                        <v-col cols="12" sm="6">
                          <label class="field-label d-block mb-1">Selling Price</label>
                          <v-text-field
                            v-model.number="assetData.selling_price"
                            placeholder="0"
                            prefix="Rp"
                            type="number"
                            variant="outlined"
                            density="compact"
                            rounded="lg"
                            clearable
                            min="0"
                            hide-details
                            class="modern-field"
                          />
                        </v-col>
                      </v-row>
                    </div>
                  </v-expand-transition>
                </div>

                <!-- Description -->
                <div class="mb-5">
                  <label class="field-label d-block mb-1">Keterangan / Catatan</label>
                  <v-textarea
                    v-model="assetData.description"
                    placeholder="Catatan tambahan pergerakan asset..."
                    variant="outlined"
                    density="comfortable"
                    rounded="lg"
                    rows="2"
                    auto-grow
                    hide-details="auto"
                    prepend-inner-icon="mdi-note-text-outline"
                    class="modern-field"
                  />
                </div>

                <v-btn
                  v-if="isAdmin"
                  type="submit"
                  color="teal-darken-1"
                  variant="elevated"
                  block
                  rounded="lg"
                  size="large"
                  prepend-icon="mdi-content-save-outline"
                  class="text-white text-none font-weight-bold"
                  :loading="loadingButtonCreate"
                >
                  Simpan Asset
                </v-btn>
              </v-form>
            </v-card-text>
          </v-card>
        </v-col>

        <!-- RIGHT COLUMN: ASSET INVENTORY TABLE -->
        <v-col cols="12" lg="8">
          <v-card class="surface-card overflow-hidden" elevation="0" rounded="xl">
            <div class="card-header px-6 py-4 d-flex flex-wrap align-center justify-space-between ga-3">
              <div class="d-flex align-center ga-3">
                <v-avatar color="rgba(255, 255, 255, 0.18)" size="40" rounded="lg">
                  <v-icon color="white" size="22">mdi-format-list-bulleted</v-icon>
                </v-avatar>
                <div>
                  <div class="text-subtitle-1 font-weight-bold text-white">Inventaris Asset</div>
                  <div class="text-caption text-white" style="opacity: 0.85;">
                    Menampilkan {{ filteredAssets.length }} dari {{ assets.length }} asset tercatat
                  </div>
                </div>
              </div>
            </div>

            <!-- Search Bar -->
            <div class="px-5 py-3 d-flex align-center justify-end filter-bar">
              <v-text-field
                v-model="searchAsset"
                placeholder="Cari nama asset atau owner..."
                prepend-inner-icon="mdi-magnify"
                variant="outlined"
                density="compact"
                rounded="lg"
                hide-details
                clearable
                style="max-width: 280px;"
                class="modern-field"
              />
            </div>

            <v-divider :class="isDark ? 'border-opacity-25' : ''" />

            <v-data-table-virtual
              :headers="headerAsset as any"
              :items="filteredAssets"
              :loading="loading"
              loading-text="Memuat inventaris asset..."
              :class="isDark ? 'modern-table-dark' : 'modern-table-light'"
              density="comfortable"
              fixed-header
              height="520px"
              hover
            >
              <template #[`item.quantity`]="{ item }">
                <v-chip
                  size="small"
                  :color="Number(item.quantity) > 0 ? 'teal-darken-1' : 'grey'"
                  variant="tonal"
                  class="font-weight-bold"
                >
                  {{ Number(item.quantity || 0).toLocaleString('id-ID') }} Unit
                </v-chip>
              </template>

              <template #[`item.cogs`]="{ item }">
                {{ item.cogs ? formatPrice(item.cogs) : '-' }}
              </template>

              <template #[`item.selling_price`]="{ item }">
                <span class="font-weight-semibold">
                  {{ item.selling_price ? formatPrice(item.selling_price) : '-' }}
                </span>
              </template>

              <template #[`item.actions`]="{ item }">
                <v-tooltip v-if="isAdmin" text="Lihat Riwayat & Detail" location="top">
                  <template #activator="{ props }">
                    <v-btn
                      v-bind="props"
                      icon="mdi-history"
                      variant="tonal"
                      size="small"
                      :color="isDark ? 'teal-accent-3' : 'teal-darken-1'"
                      :loading="loadingDetailKey === `${item.owner_id}-${item.item_id}`"
                      @click="goToAssetDetails(item.owner_id, item.item_id)"
                    />
                  </template>
                </v-tooltip>

                <span v-else class="text-medium-emphasis">-</span>
              </template>

              <template #no-data>
                <div class="py-10 text-center">
                  <v-icon size="46" color="grey" class="mb-2">mdi-cube-off-outline</v-icon>
                  <div class="text-subtitle-1 font-weight-medium">Belum ada data asset</div>
                  <div class="text-caption text-grey">
                    Tambahkan pergerakan asset baru melalui formulir di samping.
                  </div>
                </div>
              </template>
            </v-data-table-virtual>
          </v-card>
        </v-col>
      </v-row>

      <!-- ================= DIALOGS & FEEDBACK ================= -->
      <DialogOwner
        :dialog="dialogOwner"
        :headers="headerOwner"
        :owners="assetOwners"
        @close="dialogOwner = false"
      />

      <SnackbarSuccess v-model="hasSaved" message="Data asset berhasil disimpan!" :timeout="2500" />
      <SnackbarError v-model="validationShowError" :messages="validationErrorMessages" :timeout="2500" />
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

const theme = useTheme();
const isDark = computed(() => theme.global.current.value.dark);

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
  assetActiveOwners,
  assets,
  loading,
  loadingButtonCreate,
  loadAssets,
  loadOwners,
  loadActiveOwners,
  createAsset,
  loadingDetailKey,
  goToAssetDetails,
} = useAsset();

const { mItems, loadMasterItem } = useMasterItem();

const flagOptions = [
  { value: 'MASUK', label: 'Masuk', icon: 'mdi-arrow-down-bold-circle-outline', className: 'segmented__btn--in' },
  { value: 'KELUAR', label: 'Keluar', icon: 'mdi-arrow-up-bold-circle-outline', className: 'segmented__btn--out' },
] as const;

const showPricing = ref(false);
const searchAsset = ref('');

const assetStats = computed(() => {
  const list = assets.value || [];
  const totalQty = list.reduce((acc, item) => acc + (Number(item.quantity) || 0), 0);
  return {
    totalRecords: list.length,
    totalQty,
  };
});

const filteredAssets = computed(() => {
  const q = (searchAsset.value || '').toLowerCase().trim();
  if (!q) return assets.value || [];
  return (assets.value || []).filter((item) =>
    Object.values(item).some((val) => String(val ?? '').toLowerCase().includes(q))
  );
});

const runSafely = async (action: () => Promise<unknown>) => {
  try {
    await action();
  } catch (e) {
    validationError(e);
  }
};

const buildAssetPayload = () => ({
  ...assetData,
  quantity: Number(assetData.quantity),
  flag: assetData.flag || 'MASUK',
  cogs: showPricing.value && assetData.cogs ? Number(assetData.cogs) : null,
  selling_price: showPricing.value && assetData.selling_price ? Number(assetData.selling_price) : null,
});

const onCreateAsset = () =>
  runSafely(async () => {
    await createAsset(buildAssetPayload());
    await loadAssets();
    resetAssetForm();
    showPricing.value = false;
  });

onMounted(() => {
  runSafely(loadMasterItem);
  runSafely(loadAssets);
  //runSafely(loadOwners);
  runSafely(loadActiveOwners);
});
</script>

<style scoped>
/* =====================================================
   PAGE & SURFACE (NEUTRAL CHARCOAL DARK MODE)
===================================================== */
.asset-page {
  min-height: 100vh;
  background-color: #f8fafc;
  color: #0f172a;
  transition: background-color 0.25s ease, color 0.25s ease;
}

.asset-page.is-dark {
  background-color: #121214;
  color: #f4f4f5;
}

.page-title {
  color: #0f172a;
  letter-spacing: -0.4px;
}

.is-dark .page-title {
  color: #fafafa;
}

.page-subtitle,
.muted-text {
  color: #64748b;
}

.is-dark .page-subtitle,
.is-dark .muted-text {
  color: #a1a1aa;
}

.surface-card {
  background-color: #ffffff !important;
  color: #0f172a !important;
  border: 1px solid #e2e8f0;
  box-shadow: 0 10px 28px -10px rgba(15, 23, 42, 0.07) !important;
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.is-dark .surface-card {
  background-color: #1e1e24 !important;
  color: #f4f4f5 !important;
  border-color: rgba(255, 255, 255, 0.08);
  box-shadow: 0 14px 34px -10px rgba(0, 0, 0, 0.65) !important;
}

.kpi-card:hover {
  transform: translateY(-2px);
}

.card-heading {
  color: #0f172a;
}

.is-dark .card-heading {
  color: #fafafa;
}

/* =====================================================
   UNIFIED EMERALD / TEAL CARD HEADER
===================================================== */
.card-header {
  background: linear-gradient(135deg, #0d9488 0%, #10b981 100%);
}

.is-dark .card-header {
  background: linear-gradient(135deg, #0f766e 0%, #059669 100%);
  border-bottom: 1px solid rgba(255, 255, 255, 0.12);
}

.filter-bar {
  background-color: #ffffff;
}

.is-dark .filter-bar {
  background-color: #1e1e24;
}

.field-label {
  font-size: 0.82rem;
  font-weight: 600;
  color: #334155;
}

.is-dark .field-label {
  color: #d4d4d8;
}

/* =====================================================
   SEGMENTED CONTROL & PRICING BOX
===================================================== */
.segmented {
  height: 48px !important;
  border-color: #cbd5e1 !important;
}

.is-dark .segmented {
  border-color: rgba(255, 255, 255, 0.16) !important;
}

.segmented__btn {
  flex: 1;
  height: 100% !important;
  font-weight: 600;
  letter-spacing: 0;
  text-transform: none;
}

.segmented__btn--in.v-btn--active {
  color: #0d9488 !important;
  background-color: rgba(13, 148, 136, 0.14) !important;
}

.segmented__btn--out.v-btn--active {
  color: #e11d48 !important;
  background-color: rgba(225, 29, 72, 0.14) !important;
}

.pricing-box {
  background-color: #f8fafc;
  border: 1px dashed #cbd5e1;
}

.is-dark .pricing-box {
  background-color: #16161b;
  border-color: rgba(255, 255, 255, 0.12);
}

.pricing-divider {
  border-top: 1px solid #e2e8f0;
}

.is-dark .pricing-divider {
  border-top-color: rgba(255, 255, 255, 0.08);
}

/* =====================================================
   FORM FIELDS & DATA TABLE
===================================================== */
.is-dark :deep(.modern-field .v-field) {
  background-color: #141418;
}

.is-dark :deep(.modern-field .v-field__outline) {
  color: rgba(255, 255, 255, 0.16);
}

.is-dark :deep(.modern-field .v-field__input),
.is-dark :deep(.modern-field .v-field__prefix),
.is-dark :deep(.modern-field .v-icon) {
  color: #f4f4f5 !important;
}

.modern-table-light {
  background-color: #ffffff !important;
}

.modern-table-light :deep(thead th) {
  background-color: #f8fafc !important;
  color: #475569 !important;
  font-weight: 700 !important;
  font-size: 0.78rem;
  text-transform: uppercase;
  letter-spacing: 0.4px;
  border-bottom: 1px solid #e2e8f0 !important;
}

.modern-table-light :deep(td) {
  color: #1e293b !important;
  font-size: 0.9rem;
  border-bottom: 1px solid #f1f5f9 !important;
}

.modern-table-light :deep(tbody tr:hover td) {
  background-color: #f0fdfa !important;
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
  font-size: 0.78rem;
  text-transform: uppercase;
  letter-spacing: 0.4px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.09) !important;
}

.modern-table-dark :deep(td) {
  background-color: transparent !important;
  color: #f4f4f5 !important;
  font-size: 0.9rem;
  border-bottom: 1px solid rgba(255, 255, 255, 0.05) !important;
}

.modern-table-dark :deep(tbody tr:hover td) {
  background-color: rgba(255, 255, 255, 0.04) !important;
}
</style>