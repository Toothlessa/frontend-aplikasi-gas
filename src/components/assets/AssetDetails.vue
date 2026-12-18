<template>
  <div class="detail-page" :class="{ 'is-dark': isDark }">
    <v-container class="py-6 px-4 px-md-6" style="max-width: 1140px;">
      <!-- ================= TOP BAR ================= -->
      <div class="d-flex flex-wrap align-center justify-space-between ga-3 mb-5">
        <div class="d-flex align-center ga-3">
          <v-btn
            variant="tonal"
            color="teal"
            rounded="lg"
            prepend-icon="mdi-arrow-left"
            class="text-none font-weight-semibold"
            :loading="isNavigatingBack"
            @click="goBack"
          >
            Kembali
          </v-btn>

          <div>
            <h1 class="text-h5 font-weight-bold page-title">Riwayat Detail Asset</h1>
            <p class="text-body-2 page-subtitle mb-0">
              Audit mutasi stok masuk/keluar dan perbarui catatan transaksi asset
            </p>
          </div>
        </div>

        <v-chip color="teal" variant="tonal" class="font-weight-bold">
          <v-icon start size="16">mdi-history</v-icon>
          {{ assetDetails.length }} Mutasi
        </v-chip>
      </div>

      <!-- ================= MAIN TABLE CARD ================= -->
      <v-card class="surface-card overflow-hidden" rounded="xl" elevation="0">
        <!-- Unified Emerald/Teal Header -->
        <div class="card-header px-6 py-4 d-flex align-center justify-space-between">
          <div class="d-flex align-center ga-3">
            <v-avatar color="rgba(255, 255, 255, 0.18)" size="40" rounded="lg">
              <v-icon color="white" size="22">mdi-clipboard-text-clock-outline</v-icon>
            </v-avatar>
            <div>
              <div class="text-subtitle-1 font-weight-bold text-white">Log Pergerakan Asset</div>
              <div class="text-caption text-white" style="opacity: 0.85;">
                Klik tombol edit pada baris transaksi untuk memperbarui kuantitas atau harga
              </div>
            </div>
          </div>
        </div>

        <v-card-text class="pa-0">
          <v-skeleton-loader v-if="loading" type="table-heading, table-row@4" class="pa-4" />

          <v-data-table-virtual
            v-else
            :headers="headerAssetDetail as any"
            :items="assetDetails"
            item-value="id"
            :class="isDark ? 'modern-table-dark' : 'modern-table-light'"
            density="comfortable"
            fixed-header
            height="500px"
            hover
          >
            <template #[`item.flag`]="{ item }">
              <v-chip
                size="small"
                :color="isOutgoing(item) ? 'red-darken-1' : 'teal-darken-1'"
                variant="tonal"
                class="font-weight-bold"
              >
                <v-icon start size="14">
                  {{ isOutgoing(item) ? 'mdi-arrow-up-bold-circle' : 'mdi-arrow-down-bold-circle' }}
                </v-icon>
                {{ isOutgoing(item) ? 'Keluar' : 'Masuk' }}
              </v-chip>
            </template>

            <template #[`item.quantity`]="{ item }">
              <span
                class="font-weight-bold"
                :class="isOutgoing(item) ? 'text-red-darken-1' : 'text-teal-accent-4'"
              >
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
              <v-tooltip text="Edit Transaksi Asset" location="top">
                <template #activator="{ props }">
                  <v-btn
                    v-bind="props"
                    icon="mdi-pencil-outline"
                    size="small"
                    variant="tonal"
                    :color="isDark ? 'teal-accent-3' : 'teal-darken-1'"
                    @click="openEditAssetDialog(item)"
                  />
                </template>
              </v-tooltip>
            </template>
          </v-data-table-virtual>
        </v-card-text>
      </v-card>

      <!-- ================= UPDATE DIALOG ================= -->
      <v-dialog v-model="dialogUpdateAssetDetail" max-width="600px" persistent>
        <v-card
          class="surface-card overflow-hidden"
          :class="{ 'is-dark': isDark }"
          rounded="xl"
          elevation="12"
        >
          <!-- Unified Emerald/Teal Dialog Header -->
          <div class="dialog-header pa-5 d-flex align-center justify-space-between">
            <div class="d-flex align-center ga-3">
              <v-avatar color="rgba(255, 255, 255, 0.18)" size="42" rounded="lg">
                <v-icon color="white" size="22">mdi-pencil-outline</v-icon>
              </v-avatar>
              <div>
                <div class="text-subtitle-1 font-weight-bold text-white">Update Mutasi Asset</div>
                <div class="text-caption text-white" style="opacity: 0.85;">
                  Perbarui informasi dan jumlah pergerakan stok asset
                </div>
              </div>
            </div>

            <v-btn
              icon="mdi-close"
              variant="text"
              color="white"
              size="small"
              @click="dialogUpdateAssetDetail = false"
            />
          </div>

          <v-card-text class="pa-6">
            <v-row dense>
              <v-col cols="12" sm="6">
                <div class="mb-3">
                  <label class="field-label d-block mb-1">Nama Asset *</label>
                  <v-autocomplete
                    v-model="assetToUpdate.item_id"
                    :items="mItems"
                    item-title="item_name"
                    item-value="id"
                    variant="outlined"
                    density="comfortable"
                    rounded="lg"
                    prepend-inner-icon="mdi-cube-outline"
                    hide-details="auto"
                    class="modern-field"
                    required
                  />
                </div>
              </v-col>

              <v-col cols="12" sm="6">
                <div class="mb-3">
                  <label class="field-label d-block mb-1">Owner *</label>
                  <v-autocomplete
                    v-model="assetToUpdate.owner_id"
                    :items="assetOwners"
                    item-title="name"
                    item-value="id"
                    variant="outlined"
                    density="comfortable"
                    rounded="lg"
                    prepend-inner-icon="mdi-account-outline"
                    hide-details="auto"
                    class="modern-field"
                    required
                  />
                </div>
              </v-col>
            </v-row>

            <v-row dense class="mb-3">
              <v-col cols="12" sm="7">
                <label class="field-label d-block mb-1">Tipe Transaksi</label>
                <v-btn-toggle
                  v-model="assetToUpdate.flag"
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
                <label class="field-label d-block mb-1">Quantity *</label>
                <v-text-field
                  v-model.number="assetToUpdate.quantity"
                  type="number"
                  variant="outlined"
                  density="comfortable"
                  rounded="lg"
                  prepend-inner-icon="mdi-counter"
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
                  <v-icon size="20" :color="showEditPricing ? 'teal-darken-1' : 'grey'">
                    mdi-cash-multiple
                  </v-icon>
                  <div>
                    <div class="text-body-2 font-weight-semibold">Atur Modal &amp; Harga Jual</div>
                    <div class="text-caption muted-text">Opsional (COGS &amp; Selling Price)</div>
                  </div>
                </div>
                <v-switch v-model="showEditPricing" color="teal" density="compact" hide-details inset />
              </div>

              <v-expand-transition>
                <div v-if="showEditPricing" class="mt-3 pt-3 pricing-divider">
                  <v-row dense>
                    <v-col cols="12" sm="6">
                      <label class="field-label d-block mb-1">Cost of Goods (COGS)</label>
                      <v-text-field
                        v-model.number="assetToUpdate.cogs"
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
                        v-model.number="assetToUpdate.selling_price"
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

            <div>
              <label class="field-label d-block mb-1">Description</label>
              <v-textarea
                v-model="assetToUpdate.description"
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
          </v-card-text>

          <v-divider />

          <v-card-actions class="dialog-footer justify-end pa-4 ga-2">
            <v-btn
              variant="text"
              :color="isDark ? 'grey-lighten-1' : 'grey-darken-2'"
              rounded="lg"
              class="text-none"
              @click="dialogUpdateAssetDetail = false"
            >
              Batal
            </v-btn>
            <v-btn
              color="teal-darken-1"
              variant="elevated"
              rounded="lg"
              prepend-icon="mdi-content-save-outline"
              class="text-white text-none font-weight-bold px-5"
              :loading="loadingButtonUpdate"
              @click="onUpdateAsset"
            >
              Simpan Perubahan
            </v-btn>
          </v-card-actions>
        </v-card>
      </v-dialog>

      <!-- ================= FEEDBACK ================= -->
      <SnackbarError v-model="validationShowError" :messages="validationErrorMessages" :timeout="2500" />
      <SnackbarSuccess v-model="hasSaved" message="Data mutasi asset berhasil diperbarui!" :timeout="2500" />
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

const theme = useTheme();
const isDark = computed(() => theme.global.current.value.dark);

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

const flagOptions = [
  { value: 'MASUK', label: 'Masuk', icon: 'mdi-arrow-down-bold-circle-outline', className: 'segmented__btn--in' },
  { value: 'KELUAR', label: 'Keluar', icon: 'mdi-arrow-up-bold-circle-outline', className: 'segmented__btn--out' },
] as const;

const route = useRoute();
const ownerId = Number(route.params.owner_id);
const itemId = Number(route.params.item_id);

const dialogUpdateAssetDetail = ref(false);
const showEditPricing = ref(false);

type StockRow = Pick<Asset, 'flag' | 'quantity'>;

const runSafely = async (action: () => Promise<unknown>) => {
  try {
    await action();
  } catch (e) {
    validationError(e);
  }
};

const isOutgoing = (row: StockRow) => row.flag === 'KELUAR' || row.quantity < 0;

const formatQuantity = (row: StockRow) => {
  const amount = Math.abs(row.quantity);
  return isOutgoing(row) ? `-${amount}` : `+${amount}`;
};

const openEditAssetDialog = (asset: Asset) => {
  showEditPricing.value = Boolean(
    (asset.cogs && asset.cogs > 0) || (asset.selling_price && asset.selling_price > 0)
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

onMounted(() => {
  onLoadAssetDetail();
  runSafely(loadOwners);
  runSafely(loadMasterItem);
});
</script>

<style scoped>
/* =====================================================
   PAGE & SURFACE (NEUTRAL CHARCOAL DARK MODE)
===================================================== */
.detail-page {
  min-height: 100vh;
  background-color: #f8fafc;
  color: #0f172a;
  transition: background-color 0.25s ease, color 0.25s ease;
}

.detail-page.is-dark {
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
}

.is-dark .surface-card,
.surface-card.is-dark {
  background-color: #1e1e24 !important;
  color: #f4f4f5 !important;
  border-color: rgba(255, 255, 255, 0.08);
  box-shadow: 0 16px 36px -10px rgba(0, 0, 0, 0.65) !important;
}

/* =====================================================
   UNIFIED EMERALD / TEAL HEADERS
===================================================== */
.card-header,
.dialog-header {
  background: linear-gradient(135deg, #0d9488 0%, #10b981 100%);
}

.is-dark .card-header,
.is-dark .dialog-header {
  background: linear-gradient(135deg, #0f766e 0%, #059669 100%);
  border-bottom: 1px solid rgba(255, 255, 255, 0.12);
}

.dialog-footer {
  background-color: #f8fafc;
}

.is-dark .dialog-footer {
  background-color: #18181d;
}

.field-label {
  font-size: 0.82rem;
  font-weight: 600;
  color: #334155;
}

.is-dark .field-label {
  color: #d4d4d8;
}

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