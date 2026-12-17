`<template>
  <div class="stock-page" :class="{ 'is-dark': isDark }">
    <v-container fluid class="py-6 px-4 px-md-6">
      <!-- ================= TOP HEADER & KPI STRIP ================= -->
      <div class="d-flex flex-wrap align-center justify-space-between ga-3 mb-5">
        <div>
          <div class="d-flex align-center ga-2">
            <h1 class="text-h5 font-weight-bold page-title">Manajemen Stok Tabung</h1>
            <v-chip size="x-small" color="teal" variant="tonal" class="font-weight-bold">
              INVENTORY
            </v-chip>
          </div>
          <p class="text-body-2 page-subtitle mt-1 mb-0">
            Pantau ketersediaan stok harian, valuasi modal, dan riwayat pergerakan atau koreksi stok
          </p>
        </div>

        <v-btn
          variant="tonal"
          color="teal"
          rounded="lg"
          prepend-icon="mdi-refresh"
          :loading="loading"
          class="text-none font-weight-semibold"
          @click="onLoadCurrentStock"
        >
          Refresh Stok
        </v-btn>
      </div>

      <!-- KPI Summary Cards -->
      <v-row class="mb-4">
        <v-col cols="12" sm="6" lg="3">
          <v-card class="kpi-card surface-card pa-4" elevation="0" rounded="xl">
            <div class="d-flex align-center justify-space-between">
              <div>
                <div class="text-caption font-weight-medium muted-text">Total Varian Tabung</div>
                <div class="text-h5 font-weight-bold mt-1 card-heading">
                  {{ stockStats.totalVariants }}
                  <span class="text-body-2 font-weight-regular muted-text">Jenis</span>
                </div>
              </div>
              <v-avatar size="44" rounded="lg" :color="isDark ? 'rgba(20, 184, 166, 0.16)' : 'teal-lighten-5'">
                <v-icon color="teal-darken-1" size="24">mdi-gas-cylinder</v-icon>
              </v-avatar>
            </div>
          </v-card>
        </v-col>

        <v-col cols="12" sm="6" lg="3">
          <v-card class="kpi-card surface-card pa-4" elevation="0" rounded="xl">
            <div class="d-flex align-center justify-space-between">
              <div>
                <div class="text-caption font-weight-medium muted-text">Total Unit Tersedia</div>
                <div class="text-h5 font-weight-bold mt-1 text-teal-accent-4">
                  {{ stockStats.totalUnits.toLocaleString('id-ID') }}
                  <span class="text-body-2 font-weight-regular muted-text">Tabung</span>
                </div>
              </div>
              <v-avatar size="44" rounded="lg" :color="isDark ? 'rgba(59, 130, 246, 0.16)' : 'blue-lighten-5'">
                <v-icon color="blue-darken-1" size="24">mdi-package-variant-closed</v-icon>
              </v-avatar>
            </div>
          </v-card>
        </v-col>

        <v-col cols="12" sm="6" lg="3">
          <v-card class="kpi-card surface-card pa-4" elevation="0" rounded="xl">
            <div class="d-flex align-center justify-space-between">
              <div>
                <div class="text-caption font-weight-medium muted-text">Estimasi Nilai Modal (COGS)</div>
                <div class="text-h6 font-weight-bold mt-1 card-heading">
                  {{ formatPrice(stockStats.totalValuation) }}
                </div>
              </div>
              <v-avatar size="44" rounded="lg" :color="isDark ? 'rgba(99, 102, 241, 0.16)' : 'indigo-lighten-5'">
                <v-icon color="indigo-lighten-1" size="24">mdi-cash-multiple</v-icon>
              </v-avatar>
            </div>
          </v-card>
        </v-col>

        <v-col cols="12" sm="6" lg="3">
          <v-card class="kpi-card surface-card pa-4" elevation="0" rounded="xl">
            <div class="d-flex align-center justify-space-between">
              <div>
                <div class="text-caption font-weight-medium muted-text">Stok Menipis / Habis</div>
                <div
                  class="text-h5 font-weight-bold mt-1"
                  :class="stockStats.lowStockCount > 0 ? 'text-amber-darken-2' : 'text-teal-accent-4'"
                >
                  {{ stockStats.lowStockCount }}
                  <span class="text-body-2 font-weight-regular muted-text">Item</span>
                </div>
              </div>
              <v-avatar
                size="44"
                rounded="lg"
                :color="
                  stockStats.lowStockCount > 0
                    ? (isDark ? 'rgba(245, 158, 11, 0.16)' : 'amber-lighten-5')
                    : (isDark ? 'rgba(16, 185, 129, 0.16)' : 'green-lighten-5')
                "
              >
                <v-icon
                  :color="stockStats.lowStockCount > 0 ? 'amber-darken-2' : 'green-darken-1'"
                  size="24"
                >
                  {{ stockStats.lowStockCount > 0 ? 'mdi-alert-outline' : 'mdi-check-decagram-outline' }}
                </v-icon>
              </v-avatar>
            </div>
          </v-card>
        </v-col>
      </v-row>

      <!-- ================= MAIN WORKSPACE ================= -->
      <v-row>
        <!-- Left: Quick Stock Restock Card -->
        <v-col cols="12" lg="4" xl="3">
          <v-card class="surface-card overflow-hidden" elevation="0" rounded="xl">
            <div class="card-banner pa-5 d-flex align-center ga-3">
              <v-avatar color="rgba(255,255,255,0.18)" size="42" rounded="lg">
                <v-icon color="white" size="24">mdi-plus-box-multiple-outline</v-icon>
              </v-avatar>
              <div>
                <div class="text-subtitle-1 font-weight-bold text-white">Tambah Stok Masuk</div>
                <div class="text-caption text-white" style="opacity: 0.85;">
                  Catat penambahan stok tabung baru
                </div>
              </div>
            </div>

            <v-card-text class="pa-5">
              <div class="mb-4">
                <label class="field-label d-block mb-1">
                  Pilih Jenis Tabung <span class="text-error">*</span>
                </label>
                <v-autocomplete
                  v-model="selectedItem"
                  :items="mItems"
                  item-title="item_name"
                  item-value="id"
                  placeholder="Cari atau pilih item..."
                  variant="outlined"
                  density="comfortable"
                  rounded="lg"
                  prepend-inner-icon="mdi-gas-cylinder"
                  hide-details="auto"
                  clearable
                  class="modern-field"
                />
              </div>

              <!-- Current Selected Item Preview -->
              <v-expand-transition>
                <div v-if="selectedStockPreview" class="preview-box pa-3 rounded-lg mb-4">
                  <div class="d-flex justify-space-between text-caption mb-1">
                    <span class="muted-text">Stok Saat Ini:</span>
                    <strong class="card-heading">{{ getStockQty(selectedStockPreview) }} tabung</strong>
                  </div>
                  <div class="d-flex justify-space-between text-caption">
                    <span class="muted-text">Estimasi Setelah Tambah:</span>
                    <strong class="text-teal-accent-4">
                      {{ getStockQty(selectedStockPreview) + (Number(input) > 0 ? Number(input) : 0) }} tabung
                    </strong>
                  </div>
                </div>
              </v-expand-transition>

              <div class="mb-3">
                <label class="field-label d-block mb-1">
                  Jumlah Tambah <span class="text-error">*</span>
                </label>
                <v-text-field
                  v-model.number="input"
                  placeholder="0"
                  type="number"
                  min="1"
                  variant="outlined"
                  density="comfortable"
                  rounded="lg"
                  prepend-inner-icon="mdi-numeric"
                  suffix="Tabung"
                  hide-details="auto"
                  class="modern-field"
                  @keyup.enter="onCreateStock"
                />
              </div>

              <!-- Quick Increment Chips -->
              <div class="d-flex align-center flex-wrap ga-2 mb-5">
                <span class="text-caption muted-text">Cepat:</span>
                <v-chip
                  v-for="qty in [5, 10, 20, 50]"
                  :key="qty"
                  size="small"
                  variant="tonal"
                  color="teal"
                  class="cursor-pointer font-weight-semibold"
                  @click="input = (Number(input) || 0) + qty"
                >
                  +{{ qty }}
                </v-chip>
                <v-chip
                  v-if="input"
                  size="small"
                  variant="text"
                  color="grey"
                  class="cursor-pointer"
                  @click="input = null as any"
                >
                  Reset
                </v-chip>
              </div>

              <v-btn
                v-if="isAdmin"
                block
                size="large"
                color="teal-darken-1"
                variant="elevated"
                rounded="lg"
                prepend-icon="mdi-plus-circle-outline"
                class="text-white text-none font-weight-bold"
                :disabled="isSaveDisabled"
                :loading="loadingCreateStock"
                @click="onCreateStock"
              >
                Simpan Stok Masuk
              </v-btn>
            </v-card-text>
          </v-card>
        </v-col>

        <!-- Right: Current Stock Summary Table -->
        <v-col cols="12" lg="8" xl="9">
          <v-card class="surface-card overflow-hidden" elevation="0" rounded="xl">
            <!-- Toolbar -->
            <div class="pa-5 d-flex flex-wrap align-center justify-space-between ga-3">
              <div class="d-flex align-center ga-3">
                <v-avatar
                  size="40"
                  rounded="lg"
                  :color="isDark ? 'rgba(20, 184, 166, 0.16)' : 'teal-lighten-5'"
                >
                  <v-icon color="teal-darken-1" size="22">mdi-clipboard-list-outline</v-icon>
                </v-avatar>
                <div>
                  <div class="text-subtitle-1 font-weight-bold card-heading">
                    Ringkasan Stok Saat Ini
                  </div>
                  <div class="text-caption muted-text">
                    Menampilkan {{ filteredStocks.length }} dari {{ stocks.length }} item terdaftar
                  </div>
                </div>
              </div>

              <div class="d-flex flex-wrap align-center ga-3">
                <v-chip-group
                  v-model="stockFilter"
                  mandatory
                  selected-class="text-teal-accent-4 font-weight-bold"
                >
                  <v-chip value="ALL" size="small" variant="tonal" filter>Semua</v-chip>
                  <v-chip value="AVAILABLE" size="small" variant="tonal" color="teal" filter>Aman</v-chip>
                  <v-chip value="LOW" size="small" variant="tonal" color="amber-darken-2" filter>Menipis / Habis</v-chip>
                </v-chip-group>

                <v-text-field
                  v-model="search"
                  placeholder="Cari nama item..."
                  prepend-inner-icon="mdi-magnify"
                  variant="outlined"
                  density="compact"
                  rounded="lg"
                  hide-details
                  clearable
                  style="min-width: 230px;"
                  class="modern-field"
                />
              </div>
            </div>

            <v-divider :class="isDark ? 'border-opacity-25' : ''" />

            <v-data-table-virtual
              :headers="headersStock"
              :items="filteredStocks"
              :search="search"
              :loading="loading"
              loading-text="Memuat data stok..."
              :class="isDark ? 'modern-table-dark' : 'modern-table-light'"
              fixed-header
              height="470px"
              hover
            >
              <template #[`item.no`]="{ index }">
                <span class="text-caption font-weight-medium muted-text">{{ index + 1 }}</span>
              </template>

              <template #[`item.item_name`]="{ item }">
                <div class="d-flex align-center ga-2 py-2">
                  <v-avatar
                    size="32"
                    rounded="lg"
                    :color="isDark ? 'rgba(20, 184, 166, 0.14)' : 'teal-lighten-5'"
                  >
                    <v-icon size="18" color="teal-darken-1">mdi-gas-cylinder</v-icon>
                  </v-avatar>
                  <div>
                    <div class="font-weight-bold text-body-2">
                      {{ item.item_name || item.raw?.item_name }}
                    </div>
                    <div class="text-caption muted-text" v-if="item.item_code || item.raw?.item_code">
                      {{ item.item_code || item.raw?.item_code }}
                    </div>
                  </div>
                </div>
              </template>

              <template #[`item.stock`]="{ item }">
                <v-chip
                  size="small"
                  :color="getStockBadgeColor(getStockQty(item))"
                  variant="tonal"
                  class="font-weight-bold"
                >
                  <v-icon start size="14">{{ getStockBadgeIcon(getStockQty(item)) }}</v-icon>
                  {{ getStockQty(item).toLocaleString('id-ID') }} Tabung
                </v-chip>
              </template>

              <template #[`item.cogs`]="{ item }">
                <span class="font-weight-medium">
                  {{ formatPrice(item.cogs ?? item.raw?.cogs ?? 0) }}
                </span>
              </template>

              <template #[`item.selling_price`]="{ item }">
                <span class="font-weight-bold text-teal-accent-4">
                  {{ formatPrice(item.selling_price ?? item.raw?.selling_price ?? 0) }}
                </span>
              </template>

              <template #[`item.actions`]="{ item }">
                <div class="d-flex align-center justify-center ga-1">
                  <v-tooltip v-if="isAdmin" text="Lihat Detail & Pergerakan Stok" location="top">
                    <template #activator="{ props }">
                      <v-btn
                        v-bind="props"
                        icon="mdi-history"
                        size="small"
                        variant="tonal"
                        :color="isDark ? 'cyan-accent-2' : 'indigo'"
                        :loading="loadingItemId === (item.item_id || item.raw?.item_id)"
                        @click="onLoadDetailStock(item.item_id || item.raw?.item_id)"
                      />
                    </template>
                  </v-tooltip>

                  <span v-else class="text-medium-emphasis">-</span>
                </div>
              </template>

              <template #no-data>
                <div class="py-10 text-center">
                  <v-icon size="48" color="grey" class="mb-2">mdi-package-variant</v-icon>
                  <div class="text-subtitle-1 font-weight-medium">Tidak ada data stok ditemukan</div>
                  <div class="text-caption muted-text">
                    Tambahkan stok baru melalui panel di sebelah kiri atau ubah filter pencarian.
                  </div>
                </div>
              </template>
            </v-data-table-virtual>
          </v-card>
        </v-col>
      </v-row>

      <!-- ================= DIALOG: STOCK DETAILS & MOVEMENT ================= -->
      <v-dialog v-model="DialogDetails" max-width="960px" persistent>
        <v-card
          class="surface-card dialog-surface overflow-hidden"
          :class="{ 'is-dark': isDark }"
          rounded="xl"
          elevation="12"
        >
          <div class="dialog-header pa-5 d-flex align-center justify-space-between">
            <div class="d-flex align-center ga-3">
              <v-avatar color="rgba(255,255,255,0.18)" size="42" rounded="lg">
                <v-icon color="white" size="24">mdi-history</v-icon>
              </v-avatar>
              <div>
                <div class="text-subtitle-1 font-weight-bold text-white">
                  Detail & Pergerakan Stok
                  <span v-if="activeDetailItem">
                    — {{ activeDetailItem.item_name || activeDetailItem.raw?.item_name }}
                  </span>
                </div>
                <div class="text-caption text-white" style="opacity: 0.85;">
                  Riwayat penambahan stok masuk, transaksi keluar, dan penyesuaian (adjustment)
                </div>
              </div>
            </div>
            <v-btn
              icon="mdi-close"
              variant="text"
              color="white"
              size="small"
              :loading="loadingCloseStockDetail"
              @click="closeStockDetail"
            />
          </div>

          <!-- Active Item Summary Strip -->
          <div v-if="activeDetailItem" class="detail-summary-bar px-5 py-3 d-flex flex-wrap align-center justify-space-between ga-3">
            <div class="d-flex align-center flex-wrap ga-4">
              <div>
                <span class="text-caption muted-text d-block">Stok Tersedia</span>
                <v-chip
                  size="small"
                  :color="getStockBadgeColor(getStockQty(activeDetailItem))"
                  variant="tonal"
                  class="font-weight-bold mt-1"
                >
                  {{ getStockQty(activeDetailItem).toLocaleString('id-ID') }} Tabung
                </v-chip>
              </div>
              <v-divider vertical class="my-1" />
              <div>
                <span class="text-caption muted-text d-block">Harga Modal (COGS)</span>
                <strong class="text-body-2 card-heading">
                  {{ formatPrice(activeDetailItem.cogs ?? activeDetailItem.raw?.cogs ?? 0) }}
                </strong>
              </div>
              <v-divider vertical class="my-1" />
              <div>
                <span class="text-caption muted-text d-block">Harga Jual</span>
                <strong class="text-body-2 text-teal-accent-4">
                  {{ formatPrice(activeDetailItem.selling_price ?? activeDetailItem.raw?.selling_price ?? 0) }}
                </strong>
              </div>
            </div>

            <v-btn
              v-if="isAdmin"
              size="small"
              color="amber-darken-2"
              variant="tonal"
              rounded="lg"
              prepend-icon="mdi-tune-variant"
              class="text-none font-weight-bold"
              @click="openAdjustment(Number(activeDetailItem.item_id || activeDetailItem.raw?.item_id))"
            >
              Koreksi Stok
            </v-btn>
          </div>

          <v-divider />

          <v-card-text class="pa-5">
            <v-data-table-virtual
              :headers="detailHeaders"
              :items="stockDetails"
              :loading="loadingDetail"
              loading-text="Memuat riwayat pergerakan stok..."
              :class="isDark ? 'modern-table-dark' : 'modern-table-light'"
              fixed-header
              height="380px"
              hover
            >
              <template #[`item.no`]="{ index }">
                <span class="text-caption muted-text">{{ index + 1 }}</span>
              </template>

              <template #[`item.stock`]="{ item }">
                <v-chip
                  size="small"
                  :color="getMovementColor(item.stock ?? item.raw?.stock)"
                  variant="tonal"
                  class="font-weight-bold"
                >
                  {{ formatMovementQty(item.stock ?? item.raw?.stock) }}
                </v-chip>
              </template>

              <template #[`item.stock_before`]="{ item }">
                <span class="text-body-2 font-weight-medium">
                  {{ formatStockQty(item.stock_before ?? item.raw?.stock_before) }}
                </span>
              </template>

              <template #[`item.stock_after`]="{ item }">
                <span class="text-body-2 font-weight-bold">
                  {{ formatStockQty(item.stock_after ?? item.raw?.stock_after) }}
                </span>
              </template>

              <template #[`item.movement_type`]="{ item }">
                <v-chip
                  size="x-small"
                  :color="getMovementTypeColor(item.movement_type ?? item.raw?.movement_type)"
                  variant="tonal"
                  class="font-weight-bold text-uppercase"
                >
                  {{ item.movement_type ?? item.raw?.movement_type ?? '-' }}
                </v-chip>
              </template>

              <template #[`item.reason`]="{ item }">
                <span class="text-caption">
                  {{ item.reason ?? item.raw?.reason ?? '-' }}
                </span>
              </template>

              <template #[`item.created_by_name`]="{ item }">
                <div class="d-flex align-center ga-1">
                  <v-icon size="14" color="grey">mdi-account-outline</v-icon>
                  <span class="text-caption">
                    {{ item.created_by_name ?? item.raw?.created_by_name ?? '-' }}
                  </span>
                </div>
              </template>

              <template #[`item.created_at`]="{ item }">
                <span class="text-caption">
                  {{ formatDateTime(item.created_at ?? item.raw?.created_at) }}
                </span>
              </template>

              <template #[`item.actions`]="{ item }">
                <v-tooltip v-if="isAdmin" text="Koreksi Stok Item Ini" location="top">
                  <template #activator="{ props }">
                    <v-btn
                      v-bind="props"
                      icon="mdi-tune-variant"
                      size="small"
                      variant="tonal"
                      color="amber-darken-2"
                      :loading="loadingActionUpdate === (item.id || item.raw?.id)"
                      @click="editStock(item)"
                    />
                  </template>
                </v-tooltip>
              </template>

              <template #no-data>
                <div class="py-10 text-center">
                  <v-icon size="42" color="grey" class="mb-2">mdi-history</v-icon>
                  <div class="text-subtitle-2 font-weight-medium">Belum ada riwayat pergerakan stok</div>
                  <div class="text-caption muted-text">
                    Log penambahan, penjualan, atau koreksi stok untuk item ini akan tampil di sini.
                  </div>
                </div>
              </template>
            </v-data-table-virtual>
          </v-card-text>

          <v-divider />

          <v-card-actions class="dialog-footer justify-space-between px-5 py-3">
            <span class="text-caption muted-text">
              Total {{ stockDetails.length }} catatan pergerakan stok
            </span>
            <v-btn
              variant="tonal"
              :color="isDark ? 'grey-lighten-1' : 'grey-darken-2'"
              rounded="lg"
              class="text-none px-5"
              :loading="loadingCloseStockDetail"
              @click="closeStockDetail"
            >
              Tutup
            </v-btn>
          </v-card-actions>
        </v-card>
      </v-dialog>

      <!-- ================= DIALOG: STOCK ADJUSTMENT ================= -->
      <v-dialog v-model="DialogUpdate" max-width="520px" persistent>
        <v-card
          class="surface-card dialog-surface overflow-hidden"
          :class="{ 'is-dark': isDark }"
          rounded="xl"
          elevation="12"
        >
          <div class="dialog-header-amber pa-5 d-flex align-center justify-space-between">
            <div class="d-flex align-center ga-3">
              <v-avatar color="rgba(255,255,255,0.2)" size="42" rounded="lg">
                <v-icon color="white" size="24">mdi-tune-variant</v-icon>
              </v-avatar>
              <div>
                <div class="text-subtitle-1 font-weight-bold text-white">
                  Koreksi Stok (Adjustment)
                </div>
                <div class="text-caption text-white" style="opacity: 0.9;">
                  Penyesuaian selisih fisik stok gudang
                </div>
              </div>
            </div>
            <v-btn
              icon="mdi-close"
              variant="text"
              color="white"
              size="small"
              :loading="loadingCloseUpdate"
              @click="closeUpdateStock"
            />
          </div>

          <v-card-text class="pa-6">
            <div class="mb-4">
              <label class="field-label d-block mb-1">Item Tabung</label>
              <v-autocomplete
                v-model="editedStock.item_id"
                :items="mItems"
                item-title="item_name"
                item-value="id"
                variant="outlined"
                density="comfortable"
                rounded="lg"
                prepend-inner-icon="mdi-gas-cylinder"
                disabled
                hide-details
                class="modern-field"
              />
            </div>

            <!-- Jenis Koreksi (Tombol Plus / Minus) -->
            <div class="mb-4">
              <label class="field-label d-block mb-2">
                Jenis Penyesuaian <span class="text-error">*</span>
              </label>
              <v-btn-toggle
                v-model="adjustmentType"
                mandatory
                divided
                rounded="lg"
                class="w-100 adjustment-toggle"
              >
                <v-btn
                  value="ADD"
                  class="flex-grow-1 text-none font-weight-bold"
                  :color="adjustmentType === 'ADD' ? 'teal-darken-1' : undefined"
                  :variant="adjustmentType === 'ADD' ? 'flat' : 'outlined'"
                >
                  <v-icon start>mdi-plus-circle-outline</v-icon>
                  Tambah Stok (+)
                </v-btn>

                <v-btn
                  value="SUBTRACT"
                  class="flex-grow-1 text-none font-weight-bold"
                  :color="adjustmentType === 'SUBTRACT' ? 'red-darken-1' : undefined"
                  :variant="adjustmentType === 'SUBTRACT' ? 'flat' : 'outlined'"
                >
                  <v-icon start>mdi-minus-circle-outline</v-icon>
                  Kurangi Stok (-)
                </v-btn>
              </v-btn-toggle>
            </div>

            <!-- Input Jumlah (Hanya Angka Positif) -->
            <div class="mb-4">
              <label class="field-label d-block mb-1">
                Jumlah Tabung <span class="text-error">*</span>
              </label>
              <v-text-field
                :model-value="editedStock.stock || ''"
                type="number"
                min="1"
                step="1"
                placeholder="Masukkan jumlah (minimal 1)"
                variant="outlined"
                density="comfortable"
                rounded="lg"
                :prepend-inner-icon="adjustmentType === 'ADD' ? 'mdi-plus' : 'mdi-minus'"
                suffix="Tabung"
                hide-details="auto"
                class="modern-field"
                @keydown="blockInvalidNumberKeys"
                @update:model-value="onAdjustmentQtyInput"
                @keyup.enter="isAdjustmentValid && onUpdateStock()"
              />
            </div>

            <!-- Preview Stok Akhir -->
            <div v-if="adjustmentStockPreview" class="preview-box pa-3 rounded-lg mb-4">
              <div class="d-flex justify-space-between text-caption mb-1">
                <span class="muted-text">Stok Tercatat Saat Ini:</span>
                <strong class="card-heading">{{ adjustmentStockPreview.current }} tabung</strong>
              </div>
              <div class="d-flex justify-space-between text-caption mb-1">
                <span class="muted-text">Perubahan:</span>
                <strong :class="adjustmentType === 'ADD' ? 'text-teal-accent-4' : 'text-red-darken-1'">
                  {{ formatMovementQty(adjustmentStockPreview.delta) }} tabung
                </strong>
              </div>
              <div class="d-flex justify-space-between text-caption">
                <span class="muted-text">Estimasi Stok Setelah Koreksi:</span>
                <strong
                  :class="
                    adjustmentStockPreview.after < 0
                      ? 'text-red-darken-1'
                      : adjustmentType === 'ADD'
                        ? 'text-teal-accent-4'
                        : 'text-amber-darken-2'
                  "
                >
                  {{ adjustmentStockPreview.after }} tabung
                </strong>
              </div>
            </div>

            <div>
              <label class="field-label d-block mb-1">
                Alasan Koreksi <span class="text-error">*</span>
              </label>
              <v-textarea
                v-model="editedStock.reason"
                placeholder="Contoh: Koreksi Void TRX-0012 / Stock Opname"
                variant="outlined"
                rounded="lg"
                rows="3"
                minlength="3"
                maxlength="100"
                counter="100"
                :error="editedStock.reason.length > 0 && editedStock.reason.trim().length < 3"
                hint="Minimal 3 karakter."
                persistent-hint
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
              :loading="loadingCloseUpdate"
              @click="closeUpdateStock"
            >
              Batal
            </v-btn>
            <v-btn
              :color="adjustmentType === 'ADD' ? 'teal-darken-1' : 'red-darken-1'"
              variant="elevated"
              rounded="lg"
              prepend-icon="mdi-content-save-outline"
              class="text-white text-none font-weight-bold px-5"
              :loading="loadingButtonUpdate"
              :disabled="!isAdjustmentValid"
              @click="onUpdateStock"
            >
              Simpan Koreksi
            </v-btn>
          </v-card-actions>
        </v-card>
      </v-dialog>

      <!-- Error & Success Snackbars -->
      <SnackbarError :messages="validationErrorMessages" v-model="validationShowError" :timeout="2500" />
      <SnackbarSuccess v-model="hasSaved" message="Data stok berhasil diperbarui!" :timeout="2500" />
    </v-container>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { useTheme } from 'vuetify';
import { useMasterItem } from '@/composables/useMasterItem';
import { useStock } from '@/composables/useStock';
import { StockDetail } from '@/types';
import { useGlobal } from '@/composables/useGlobal';
import { useAuth } from '@/composables/useAuth';
import { SnackbarError, SnackbarSuccess } from '@/components/globalComponent';

const LOW_STOCK_THRESHOLD = 10;

const {
  formatPrice,
  validationError,
  validationShowError,
  validationErrorMessages,
} = useGlobal();

const {
  DialogDetails,
  DialogUpdate,
  headersStock,
  detailHeaders,
  search,
  input,
  selectedItem,
  stocks,
  stockDetails,
  editedStock,
  loading,
  loadingDetail,
  hasSaved,
  createStock,
  createAdjustment,
  loadDetailStock,
  resetStockDetail,
  loadCurrentStock,
  resetEditedStock,
} = useStock();

const {
  mItems,
  //loadMasterItem,
  loadMasterItemByType,
} = useMasterItem();

const theme = useTheme();
const isDark = computed(() => theme.global.current.value.dark);
const { isAdmin } = useAuth();

const stockFilter = ref<'ALL' | 'AVAILABLE' | 'LOW'>('ALL');
const activeDetailItemId = ref<number | null>(null);
const adjustmentType = ref<'ADD' | 'SUBTRACT'>('ADD');

const blockInvalidNumberKeys = (e: KeyboardEvent) => {
  if (['-', '+', 'e', 'E', '.', ','].includes(e.key)) {
    e.preventDefault();
  }
};

const onAdjustmentQtyInput = (val: string | number) => {
  const cleaned = String(val ?? '').replace(/[^0-9]/g, '');
  editedStock.stock = cleaned ? Math.abs(parseInt(cleaned, 10)) : 0;
};

const adjustmentStockPreview = computed(() => {
  if (!editedStock.item_id) return null;
  const found = (stocks.value || []).find(
    (s: any) => Number(s?.item_id ?? s?.id ?? s?.raw?.item_id) === Number(editedStock.item_id)
  );
  if (!found) return null;

  const current = getStockQty(found);
  const delta = adjustmentType.value === 'ADD'
    ? Math.abs(Number(editedStock.stock) || 0)
    : -Math.abs(Number(editedStock.stock) || 0);
  const after = current + delta;
  return { current, delta, after };
});

const getStockQty = (item: any): number => {
  const val = item?.stock ?? item?.total_stock ?? item?.current_stock ?? item?.raw?.stock ?? item?.raw?.total_stock ?? 0;
  return Number(val) || 0;
};

const stockStats = computed(() => {
  const list = stocks.value || [];
  let totalUnits = 0;
  let totalValuation = 0;
  let lowStockCount = 0;

  for (const s of list) {
    const qty = getStockQty(s);
    const cogs = Number(s?.cogs ?? s?.raw?.cogs ?? 0) || 0;
    totalUnits += qty;
    totalValuation += qty * cogs;
    if (qty <= LOW_STOCK_THRESHOLD) {
      lowStockCount++;
    }
  }

  return {
    totalVariants: list.length,
    totalUnits,
    totalValuation,
    lowStockCount,
  };
});

const filteredStocks = computed(() => {
  const list = stocks.value || [];
  if (stockFilter.value === 'LOW') {
    return list.filter((s) => getStockQty(s) <= LOW_STOCK_THRESHOLD);
  }
  if (stockFilter.value === 'AVAILABLE') {
    return list.filter((s) => getStockQty(s) > LOW_STOCK_THRESHOLD);
  }
  return list;
});

const selectedStockPreview = computed(() => {
  if (!selectedItem.value) return null;
  return (stocks.value || []).find(
    (s: any) => Number(s?.item_id ?? s?.id ?? s?.raw?.item_id) === Number(selectedItem.value)
  ) || null;
});

const activeDetailItem = computed(() => {
  if (!activeDetailItemId.value) return null;
  return (stocks.value || []).find(
    (s: any) => Number(s?.item_id ?? s?.id ?? s?.raw?.item_id) === Number(activeDetailItemId.value)
  ) || null;
});

const getStockBadgeColor = (qty: number): string => {
  if (qty <= 0) return 'red-darken-1';
  if (qty <= LOW_STOCK_THRESHOLD) return 'amber-darken-2';
  return 'teal-darken-1';
};

const getStockBadgeIcon = (qty: number): string => {
  if (qty <= 0) return 'mdi-close-circle-outline';
  if (qty <= LOW_STOCK_THRESHOLD) return 'mdi-alert-circle-outline';
  return 'mdi-check-circle-outline';
};

const getMovementColor = (val: unknown): string => {
  const num = Number(val) || 0;
  if (num > 0) return 'teal-darken-1';
  if (num < 0) return 'red-darken-1';
  return 'grey';
};

const formatMovementQty = (val: unknown): string => {
  const num = Number(val) || 0;
  if (num > 0) return `+${num.toLocaleString('id-ID')}`;
  return num.toLocaleString('id-ID');
};

const formatStockQty = (val: unknown): string => {
  const num = Number(val) || 0;
  return num.toLocaleString('id-ID');
};

const getMovementTypeColor = (type: unknown): string => {
  const t = String(type || '').toUpperCase();
  if (t.includes('IN') || t.includes('MASUK') || t.includes('ADD')) return 'teal';
  if (t.includes('OUT') || t.includes('KELUAR') || t.includes('SALE') || t.includes('TRX')) return 'indigo';
  if (t.includes('ADJ') || t.includes('KOREKSI')) return 'amber-darken-2';
  return 'blue-grey';
};

const formatDateTime = (dateStr?: string): string => {
  if (!dateStr) return '-';
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return dateStr;
  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(d);
};

const isSaveDisabled = computed(() => !(selectedItem.value && Number(input.value) > 0));
const isAdjustmentValid = computed(() => {
  const qty = Math.abs(Number(editedStock.stock) || 0);
  const afterStock = adjustmentStockPreview.value?.after ?? 0;
  return (
    !!editedStock.item_id &&
    !!adjustmentStockPreview.value &&
    qty > 0 &&
    afterStock >= 0 &&
    editedStock.reason.trim().length >= 3 &&
    editedStock.reason.length <= 100
  );
});

/* ======================================================*
 * LOADING STATES                                        *
 * ======================================================*/
const loadingCreateStock = ref<boolean>(false);
const loadingItemId = ref<number | null>(null);
const loadingCloseStockDetail = ref<boolean>(false);
const loadingActionUpdate = ref<number | null>(null);
const loadingCloseUpdate = ref<boolean>(false);
const loadingButtonUpdate = ref<boolean>(false);

onMounted(() => {
  onLoadCurrentStock();
  onLoadMasterItem();
});

/* ======================================================*
 * METHODS                                               *
 * ======================================================*/
interface DataTableRowItem<T> {
  raw?: T;
}

const openAdjustment = (itemId: number) => {
  adjustmentType.value = 'ADD';
  editedStock.id = 0;
  editedStock.item_id = Number(itemId);
  editedStock.stock = 0;
  editedStock.reason = '';
  DialogUpdate.value = true;
};

const editStock = (item: StockDetail | DataTableRowItem<StockDetail>) => {
  const rawItem = 'raw' in item && item.raw ? item.raw : (item as StockDetail);
  openAdjustment(Number(rawItem.item_id));
  loadingActionUpdate.value = rawItem.id;

  setTimeout(() => {
    loadingActionUpdate.value = null;
  }, 250);
};

const closeStockDetail = () => {
  loadingCloseStockDetail.value = true;
  setTimeout(() => {
    DialogDetails.value = false;
    loadingCloseStockDetail.value = false;
    activeDetailItemId.value = null;
    resetStockDetail();
  }, 200);
};

const closeUpdateStock = () => {
  loadingCloseUpdate.value = true;
  setTimeout(() => {
    DialogUpdate.value = false;
    loadingCloseUpdate.value = false;
    resetEditedStock();
  }, 200);
};

const onCreateStock = async () => {
  if (isSaveDisabled.value) return;
  loadingCreateStock.value = true;
  try {
    await createStock();
    resetEditedStock();
  } catch (e) {
    validationError(e);
  } finally {
    loadingCreateStock.value = false;
  }
};

const onLoadCurrentStock = async () => {
  resetStockDetail();
  try {
    await loadCurrentStock();
  } catch (e) {
    validationError(e);
  }
};

const onLoadMasterItem = async () => {
  try {
    await loadMasterItemByType('ITEM');
  } catch (e) {
    validationError(e);
  }
};

const onLoadDetailStock = async (item_id: number) => {
  loadingItemId.value = item_id;
  activeDetailItemId.value = Number(item_id);
  try {
    await loadDetailStock(item_id);
    DialogDetails.value = true;
  } catch (e) {
    validationError(e);
  } finally {
    loadingItemId.value = null;
  }
};

const onUpdateStock = async () => {
  if (!isAdjustmentValid.value) return;
  loadingButtonUpdate.value = true;
  const itemId = Number(editedStock.item_id);
  const wasDetailOpen = DialogDetails.value;
  const qty = Math.abs(Number(editedStock.stock));
  const signedQuantity = adjustmentType.value === 'SUBTRACT' ? -qty : qty;

  try {
    await createAdjustment({
      itemId,
      quantity: signedQuantity,
      reason: editedStock.reason.trim(),
    });
    DialogUpdate.value = false;
    await loadCurrentStock();
    if (wasDetailOpen) {
      await loadDetailStock(itemId);
    }
    resetEditedStock();
  } catch (e) {
    validationError(e);
  } finally {
    loadingButtonUpdate.value = false;
  }
};

</script>

<style scoped>
/* =====================================================
   PAGE & SURFACE (NEUTRAL CHARCOAL DARK MODE)
===================================================== */
.stock-page {
  min-height: 100vh;
  background-color: #f8fafc;
  color: #0f172a;
  transition: background-color 0.25s ease, color 0.25s ease;
}

.stock-page.is-dark {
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

.is-dark .surface-card,
.surface-card.is-dark {
  background-color: #1e1e24 !important;
  color: #f4f4f5 !important;
  border-color: rgba(255, 255, 255, 0.08);
  box-shadow: 0 16px 36px -10px rgba(0, 0, 0, 0.65) !important;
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
   BANNERS, HEADERS & DIALOG BARS
===================================================== */
.card-banner {
  background: linear-gradient(135deg, #0f766e 0%, #0d9488 100%);
}

.is-dark .card-banner {
  background: linear-gradient(135deg, #004d40 0%, #00695c 100%);
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
}

.dialog-header {
  background: linear-gradient(135deg, #00897b 0%, #00695c 100%);
}

.is-dark .dialog-header {
  background: linear-gradient(135deg, #18181d 0%, #24242b 100%);
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
}

.dialog-header-amber {
  background: linear-gradient(135deg, #d97706 0%, #f59e0b 100%);
}

.is-dark .dialog-header-amber {
  background: linear-gradient(135deg, #18181d 0%, #27221d 100%);
  border-bottom: 1px solid rgba(245, 158, 11, 0.25);
}

.detail-summary-bar {
  background-color: #f8fafc;
}

.is-dark .detail-summary-bar {
  background-color: #18181d;
}

.dialog-footer {
  background-color: #f8fafc;
}

.is-dark .dialog-footer {
  background-color: #18181d;
}

/* =====================================================
   PREVIEW & FORM
===================================================== */
.preview-box {
  background-color: #f0fdfa;
  border: 1px solid #ccfbf1;
}

.is-dark .preview-box {
  background-color: rgba(20, 184, 166, 0.08);
  border-color: rgba(20, 184, 166, 0.22);
}

.field-label {
  font-size: 0.82rem;
  font-weight: 600;
  color: #334155;
}

.is-dark .field-label {
  color: #d4d4d8;
}

.is-dark :deep(.modern-field .v-field) {
  background-color: #141418;
}

.is-dark :deep(.modern-field .v-field__outline) {
  color: rgba(255, 255, 255, 0.16);
}

.is-dark :deep(.modern-field .v-field--focused .v-field__outline) {
  color: #00bcd4;
}

.is-dark :deep(.modern-field .v-field__input),
.is-dark :deep(.modern-field .v-field__suffix),
.is-dark :deep(.modern-field .v-icon) {
  color: #f4f4f5 !important;
}

.is-dark :deep(.modern-field .v-messages__message) {
  color: #a1a1aa !important;
}

/* =====================================================
   DATA TABLE (LIGHT & DARK)
===================================================== */
.modern-table-light {
  background-color: #ffffff !important;
  border-radius: 12px;
  border: 1px solid #e2e8f0;
  overflow: hidden;
}

.modern-table-light :deep(.v-table__wrapper) {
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
  border-radius: 12px;
  border: 1px solid rgba(255, 255, 255, 0.08);
  overflow: hidden;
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
</style>`