<template>
  <div :class="isDark ? 'modern-layout-dark' : 'modern-layout-light'">
    <v-container fluid class="pa-4 pa-md-6">
      <!-- ========== 1. HEADER & KPI HARIAN (TOP STRIP) ========== -->
      <v-sheet
        class="page-header mb-5"
        elevation="2"
        rounded="xl"
        :class="isDark ? 'page-header-dark' : 'page-header-light'"
      >
        <div class="d-flex flex-wrap align-center justify-space-between pa-4 pa-md-5 ga-4">
          <div class="d-flex align-center ga-3">
            <v-avatar color="white" size="48" class="elevation-1">
              <v-icon icon="mdi-swap-horizontal-bold" color="cyan-darken-2" size="28" />
            </v-avatar>
            <div>
              <h1 class="text-h6 text-md-h5 font-weight-bold text-white mb-0">
                Transaksi Penjualan Gas
              </h1>
              <p class="text-caption text-md-body-2 text-white mb-0" style="opacity: 0.9;">
                Workspace kasir cepat, pemantauan pembayaran, dan aksi kirim / titip tabung
              </p>
            </div>
          </div>

          <div class="d-flex align-center ga-2 flex-wrap">
            <v-chip
              v-if="!fieldDisabled"
              size="small"
              color="amber-lighten-4"
              variant="flat"
              class="text-amber-darken-4 font-weight-bold"
            >
              Mode Riwayat (Tanggal Lampau)
            </v-chip>
            <v-btn
              color="white"
              variant="flat"
              rounded="lg"
              class="text-cyan-darken-3 font-weight-bold"
              prepend-icon="mdi-calendar"
              @click="DialogDate = true"
            >
              {{ dateTitle || 'Pilih Tanggal' }}
            </v-btn>
          </div>
        </div>
      </v-sheet>

      <!-- 4 Kartu Statistik Mini -->
      <v-row dense class="mb-5">
        <v-col cols="6" md="3">
          <v-card rounded="xl" elevation="0" :class="isDark ? 'kpi-card-dark' : 'kpi-card-light'">
            <v-card-text class="pa-4 d-flex align-center justify-space-between">
              <div>
                <div class="text-caption text-medium-emphasis font-weight-medium">Total Omzet</div>
                <div class="text-h6 font-weight-bold mt-1" :class="isDark ? 'text-cyan-accent-2' : 'text-cyan-darken-3'">
                  {{ formatPrice(kpiSummary.totalOmzet) }}
                </div>
              </div>
              <v-avatar size="40" :color="isDark ? 'rgba(0,188,212,0.16)' : 'cyan-lighten-5'">
                <v-icon color="cyan-darken-2" size="22">mdi-cash-register</v-icon>
              </v-avatar>
            </v-card-text>
          </v-card>
        </v-col>

        <v-col cols="6" md="3">
          <v-card rounded="xl" elevation="0" :class="isDark ? 'kpi-card-dark' : 'kpi-card-light'">
            <v-card-text class="pa-4 d-flex align-center justify-space-between">
              <div>
                <div class="text-caption text-medium-emphasis font-weight-medium">Total Tabung</div>
                <div class="text-h6 font-weight-bold mt-1" :class="isDark ? 'text-teal-accent-2' : 'text-teal-darken-2'">
                  {{ kpiSummary.totalTabung }} <span class="text-caption font-weight-regular">tabung</span>
                </div>
              </div>
              <v-avatar size="40" :color="isDark ? 'rgba(20,184,166,0.16)' : 'teal-lighten-5'">
                <v-icon color="teal-darken-2" size="22">mdi-gas-cylinder</v-icon>
              </v-avatar>
            </v-card-text>
          </v-card>
        </v-col>

        <v-col cols="6" md="3">
          <v-card rounded="xl" elevation="0" :class="isDark ? 'kpi-card-dark' : 'kpi-card-light'">
            <v-card-text class="pa-4 d-flex align-center justify-space-between">
              <div>
                <div class="text-caption text-medium-emphasis font-weight-medium">Belum Lunas</div>
                <div class="text-h6 font-weight-bold mt-1" :class="isDark ? 'text-amber-accent-2' : 'text-amber-darken-3'">
                  {{ kpiSummary.belumLunasCount }} <span class="text-caption font-weight-regular">transaksi</span>
                </div>
              </div>
              <v-avatar size="40" :color="isDark ? 'rgba(245,158,11,0.16)' : 'amber-lighten-5'">
                <v-icon color="amber-darken-3" size="22">mdi-cash-clock</v-icon>
              </v-avatar>
            </v-card-text>
          </v-card>
        </v-col>

        <v-col cols="6" md="3">
          <v-card rounded="xl" elevation="0" :class="isDark ? 'kpi-card-dark' : 'kpi-card-light'">
            <v-card-text class="pa-4 d-flex align-center justify-space-between">
              <div>
                <div class="text-caption text-medium-emphasis font-weight-medium">Menunggu Antar / Ambil</div>
                <div class="text-h6 font-weight-bold mt-1" :class="isDark ? 'text-indigo-accent-2' : 'text-indigo-darken-2'">
                  {{ kpiSummary.pendingFulfillmentCount }} <span class="text-caption font-weight-regular">pesanan</span>
                </div>
              </div>
              <v-avatar size="40" :color="isDark ? 'rgba(99,102,241,0.16)' : 'indigo-lighten-5'">
                <v-icon color="indigo-darken-2" size="22">mdi-truck-delivery-outline</v-icon>
              </v-avatar>
            </v-card-text>
          </v-card>
        </v-col>
      </v-row>

      <!-- ========== 2. QUICK-ENTRY POS CARD (2 ZONA) ========== -->
      <v-card
        class="mb-6 rounded-xl"
        elevation="1"
        :class="isDark ? 'form-card-dark' : 'form-card-light'"
      >
        <div
          class="d-flex align-center justify-space-between px-5 py-3"
          :class="isDark ? 'card-header-dark' : 'card-header-light'"
        >
          <div class="d-flex align-center ga-2">
            <v-icon size="20">mdi-cash-register</v-icon>
            <span class="text-subtitle-1 font-weight-bold">Input Transaksi Baru</span>
          </div>
          <v-chip
            v-if="transactionData.payment_method === 'PARTIAL'"
            size="x-small"
            color="amber-lighten-4"
            variant="flat"
            class="text-amber-darken-4 font-weight-bold"
          >
            <v-icon start size="12">mdi-cash-minus</v-icon>
            Bayar Bertahap
          </v-chip>
        </div>

        <v-card-text class="pa-4 pa-md-5">
          <v-row>
            <!-- ZONA KIRI: DETAIL PESANAN -->
            <v-col cols="12" lg="7" class="pr-lg-5">
              <div class="text-overline font-weight-bold text-medium-emphasis mb-2">
                Detail Pesanan
              </div>

              <!-- Baris 1: Customer & Jenis Tabung -->
              <v-row dense>
                <v-col cols="12" sm="7">
                  <v-autocomplete
                    v-model="transactionData.customer_id"
                    :items="customers"
                    item-title="customer_name"
                    item-value="id"
                    label="Customer"
                    placeholder="Cari nama atau NIK pelanggan..."
                    variant="outlined"
                    density="comfortable"
                    rounded="lg"
                    :disabled="!fieldDisabled"
                    prepend-inner-icon="mdi-account-search-outline"
                    hide-details="auto"
                    class="mb-3"
                  >
                    <template #item="{ props, item }">
                      <v-list-item
                        v-bind="props"
                        :title="item.raw.customer_name"
                        :subtitle="item.raw.nik || item.raw.phone || ''"
                      />
                    </template>
                  </v-autocomplete>
                </v-col>

                <v-col cols="12" sm="5">
                  <v-select
                    v-model="transactionData.item_id"
                    :items="mItemsGasIsi"
                    item-title="item_name"
                    item-value="id"
                    label="Jenis Tabung"
                    variant="outlined"
                    density="comfortable"
                    rounded="lg"
                    :readonly="!isEditing"
                    :disabled="!fieldDisabled"
                    prepend-inner-icon="mdi-gas-cylinder"
                    hide-details="auto"
                    class="mb-3"
                  >
                    <template #append-inner>
                      <v-tooltip :text="isEditing ? 'Kunci pilihan tabung' : 'Ubah jenis tabung'" location="top">
                        <template #activator="{ props }">
                          <v-icon
                            v-bind="props"
                            size="18"
                            :color="isEditing ? 'error' : 'success'"
                            :icon="isEditing ? 'mdi-lock-open-variant-outline' : 'mdi-lock-outline'"
                            class="cursor-pointer"
                            @click.stop="isEditing = !isEditing"
                          />
                        </template>
                      </v-tooltip>
                    </template>
                  </v-select>
                </v-col>
              </v-row>

              <!-- Baris 2: Qty, Harga Satuan, Tipe Layanan -->
              <v-row dense align="start">
                <v-col cols="12" sm="3">
                  <v-number-input
                    v-model="transactionData.quantity"
                    label="Qty"
                    :min="1"
                    :disabled="!fieldDisabled"
                    variant="outlined"
                    density="comfortable"
                    rounded="lg"
                    control-variant="split"
                    hide-details="auto"
                    class="mb-3"
                    @keyup.enter="onCreateTransaction"
                  />
                </v-col>

                <v-col cols="12" sm="4">
                  <v-autocomplete
                    v-model="transactionData.amount"
                    :items="price"
                    item-title="name"
                    item-value="value"
                    label="Harga Satuan"
                    :readonly="!isEditAmt"
                    :disabled="!fieldDisabled"
                    variant="outlined"
                    density="comfortable"
                    rounded="lg"
                    prepend-inner-icon="mdi-currency-usd"
                    hide-details="auto"
                    class="mb-3"
                  >
                    <template #append-inner>
                      <v-tooltip :text="isEditAmt ? 'Kunci harga' : 'Ubah harga'" location="top">
                        <template #activator="{ props }">
                          <v-icon
                            v-bind="props"
                            size="18"
                            :color="isEditAmt ? 'error' : 'success'"
                            :icon="isEditAmt ? 'mdi-lock-open-variant-outline' : 'mdi-lock-outline'"
                            class="cursor-pointer"
                            @click.stop="isEditAmt = !isEditAmt"
                          />
                        </template>
                      </v-tooltip>
                    </template>
                  </v-autocomplete>
                </v-col>

                <v-col cols="12" sm="5">
                  <div class="text-caption text-medium-emphasis mb-1" style="line-height: 1;">
                    Tipe Layanan
                  </div>
                  <v-btn-toggle
                    v-model="transactionData.fulfillment_type"
                    mandatory
                    divided
                    rounded="lg"
                    density="comfortable"
                    variant="outlined"
                    class="w-100 mb-3"
                    :disabled="!fieldDisabled"
                    @update:model-value="onFulfillmentTypeChange"
                  >
                    <v-btn
                      v-for="opt in posFulfillmentOptions"
                      :key="opt.value"
                      :value="opt.value"
                      :color="opt.color"
                      size="small"
                      class="flex-grow-1 text-none px-2"
                    >
                      <v-icon start size="15">{{ opt.icon }}</v-icon>
                      {{ opt.shortLabel }}
                    </v-btn>
                  </v-btn-toggle>
                </v-col>
              </v-row>

              <!-- Baris 3: Catatan Opsional -->
              <v-text-field
                v-model="transactionData.description"
                label="Catatan (opsional)"
                placeholder="Misal: titip di teras, antar sore, dll."
                variant="outlined"
                density="compact"
                rounded="lg"
                :disabled="!fieldDisabled"
                prepend-inner-icon="mdi-note-text-outline"
                hide-details
                @keyup.enter="onCreateTransaction"
              />
            </v-col>

            <!-- ZONA KANAN: PEMBAYARAN & TOTAL CHECKOUT -->
            <v-col
              cols="12"
              lg="5"
              class="pl-lg-5"
              :class="isDark ? 'pos-divider-dark' : 'pos-divider-light'"
            >
              <div class="text-overline font-weight-bold text-medium-emphasis mb-2">
                Pembayaran & Checkout
              </div>

              <v-row dense class="mb-2">
                <v-col cols="12" sm="6">
                  <v-select
                    v-model="transactionData.payment_method_id"
                    :items="activePaymentMethods"
                    item-title="name"
                    item-value="id"
                    label="Cara Bayar"
                    variant="outlined"
                    density="compact"
                    rounded="lg"
                    :disabled="!fieldDisabled"
                    prepend-inner-icon="mdi-credit-card-outline"
                    hide-details
                  />
                </v-col>
                <v-col cols="12" sm="6">
                  <v-btn-toggle
                    v-model="transactionData.payment_method"
                    mandatory
                    rounded="lg"
                    variant="outlined"
                    divided
                    class="w-100"
                    density="compact"
                    :disabled="!fieldDisabled"
                  >
                    <v-btn
                      value="CASH"
                      class="flex-grow-1 text-none"
                      :color="transactionData.payment_method === 'CASH' ? 'teal-darken-1' : undefined"
                      :variant="transactionData.payment_method === 'CASH' ? 'flat' : 'outlined'"
                    >
                      <v-icon start size="15">mdi-cash-check</v-icon>
                      Lunas
                    </v-btn>
                    <v-btn
                      value="PARTIAL"
                      class="flex-grow-1 text-none"
                      :color="transactionData.payment_method === 'PARTIAL' ? 'amber-darken-3' : undefined"
                      :variant="transactionData.payment_method === 'PARTIAL' ? 'flat' : 'outlined'"
                    >
                      <v-icon start size="15">mdi-cash-minus</v-icon>
                      Bayar Bertahap
                    </v-btn>
                  </v-btn-toggle>
                </v-col>
              </v-row>

              <!-- Bayar Bertahap Box -->
              <v-expand-transition>
                <div
                  v-if="transactionData.payment_method === 'PARTIAL'"
                  class="pa-3 rounded-lg mb-3"
                  :class="isDark ? 'partial-box--dark' : 'partial-box--light'"
                >
                  <div class="d-flex justify-space-between align-center mb-1">
                    <label class="text-caption font-weight-bold">Nominal Dibayar (DP)</label>
                    <div class="d-flex ga-1">
                      <v-btn
                        variant="text"
                        size="x-small"
                        color="amber-darken-3"
                        density="compact"
                        @click="transactionData.paid_amount = 0"
                      >
                        Rp 0
                      </v-btn>
                      <v-btn
                        variant="tonal"
                        size="x-small"
                        color="teal"
                        density="compact"
                        @click="onPayInFullCreate"
                      >
                        <v-icon start size="12">mdi-check-all</v-icon>
                        Bayar Lunas
                      </v-btn>
                    </div>
                  </div>
                  <v-text-field
                    v-model.number="transactionData.paid_amount"
                    type="number"
                    placeholder="0"
                    density="compact"
                    variant="outlined"
                    rounded="lg"
                    prefix="Rp"
                    min="0"
                    :max="calculatedTotal"
                    hide-details
                    class="mb-2"
                  />
                  <div class="d-flex justify-space-between text-caption font-weight-bold">
                    <span>Sisa Tagihan:</span>
                    <span class="text-red-darken-1">{{ formatPrice(remainingReceivable) }}</span>
                  </div>
                </div>
              </v-expand-transition>

              <!-- Checkout Box -->
              <v-sheet
                rounded="xl"
                class="pa-4 d-flex flex-wrap align-center justify-space-between ga-3"
                :class="isDark ? 'checkout-box-dark' : 'checkout-box-light'"
              >
                <div>
                  <div class="text-caption text-medium-emphasis font-weight-medium">
                    Total Bayar
                  </div>
                  <div class="text-h4 font-weight-bold" :class="isDark ? 'text-cyan-accent-2' : 'text-cyan-darken-3'">
                    {{ formatPrice(calculatedTotal) }}
                  </div>
                </div>

                <div class="d-flex align-center ga-2">
                  <v-btn
                    variant="text"
                    size="small"
                    rounded="lg"
                    :disabled="!fieldDisabled || loadingButtonSave"
                    @click="resetTransactionData"
                  >
                    Reset
                  </v-btn>
                  <v-btn
                    color="cyan-darken-1"
                    variant="flat"
                    size="large"
                    rounded="lg"
                    class="text-white font-weight-bold px-5"
                    prepend-icon="mdi-content-save"
                    :disabled="isSaveDisabled || !fieldDisabled"
                    :loading="loadingButtonSave"
                    @click="onCreateTransaction"
                  >
                    Simpan Transaksi
                  </v-btn>
                </div>
              </v-sheet>
            </v-col>
          </v-row>
        </v-card-text>
      </v-card>

      <!-- ========== 3. TABEL DAFTAR TRANSAKSI LEBAR PENUH + FILTER CEPAT ========== -->
      <v-card
        class="rounded-xl"
        elevation="1"
        :class="isDark ? 'list-card-dark' : 'list-card-light'"
      >
        <div class="pa-4 d-flex flex-wrap align-center justify-space-between ga-3">
          <!-- Filter Chip Instan -->
          <div class="d-flex align-center flex-wrap ga-2">
            <v-chip
              v-for="tab in quickFilterOptions"
              :key="tab.value"
              :color="activeQuickFilter === tab.value ? tab.color : undefined"
              :variant="activeQuickFilter === tab.value ? 'flat' : 'tonal'"
              size="small"
              class="font-weight-medium cursor-pointer"
              @click="activeQuickFilter = tab.value"
            >
              <v-icon v-if="tab.icon" start size="14">{{ tab.icon }}</v-icon>
              {{ tab.label }}
              <span class="ml-1 opacity-75">({{ tab.count }})</span>
            </v-chip>
          </div>

          <!-- Search Box -->
          <v-text-field
            v-model="search"
            density="compact"
            placeholder="Cari customer, no. trx, catatan..."
            prepend-inner-icon="mdi-magnify"
            variant="outlined"
            rounded="lg"
            clearable
            hide-details
            style="min-width: 260px; max-width: 340px;"
          />
        </div>

        <v-divider :style="isDark ? 'border-color: rgba(255,255,255,0.08);' : ''" />

        <v-data-table-virtual
          :class="isDark ? 'modern-table-dark' : 'modern-table-light'"
          :headers="tableHeaders"
          :items="filteredTransactions"
          :loading="loading"
          loading-text="Memuat daftar transaksi..."
          no-data-text="Belum ada transaksi untuk filter ini."
          hover
        >
          <!-- 1) No. Transaksi & Waktu -->
          <template #[`item.trx_number`]="{ item }">
            <div class="font-weight-bold text-body-2" style="font-family: monospace;">
              {{ item.trx_number || `#${item.id ?? '-'}` }}
            </div>
            <div class="text-caption text-medium-emphasis">
              {{ formatTime(item.created_at || item.createdDate) }}
            </div>
          </template>

          <!-- 2) Customer -->
          <template #[`item.customer_name`]="{ item }">
            <div class="font-weight-medium">
              {{ getCustomerName(item) }}
            </div>
          </template>

          <!-- 3) Layanan -->
          <template #[`item.fulfillment_type`]="{ item }">
            <div class="d-flex flex-column align-start ga-1 py-1">
              <v-chip
                size="small"
                variant="tonal"
                :color="getServiceColor(item.fulfillment_type)"
                class="font-weight-medium"
              >
                <v-icon start size="14">{{ getServiceIcon(item.fulfillment_type) }}</v-icon>
                {{ getServiceLabel(item.fulfillment_type) }}
              </v-chip>
              <v-chip
                v-if="isVoidTransaction(item)"
                size="x-small"
                variant="flat"
                color="error"
                prepend-icon="mdi-cancel"
              >
                VOID
              </v-chip>
              <v-chip
                v-else-if="getFulfillmentProgressText(item)"
                size="x-small"
                variant="flat"
                :color="getFulfillmentProgressColor(item)"
              >
                {{ getFulfillmentProgressText(item) }}
              </v-chip>
            </div>
          </template>

          <!-- 4) Qty & Harga -->
          <template #[`item.quantity`]="{ item }">
            <div class="font-weight-bold">{{ item.quantity ?? 0 }} tabung</div>
            <div class="text-caption text-medium-emphasis">
              @ {{ formatPrice(Number(item.amount) || 0) }}
            </div>
          </template>

          <!-- 5) Total -->
          <template #[`item.total`]="{ item }">
            <span class="font-weight-bold">{{ formatPrice(Number(item.total) || 0) }}</span>
          </template>

          <!-- 6) Pembayaran -->
          <template #[`item.payment_method`]="{ item }">
            <div class="d-flex flex-column align-center ga-1 py-1">
              <v-chip
                size="small"
                :color="isVoidTransaction(item) ? 'error' : (isPartialPayment(item) ? 'amber-darken-3' : 'teal-darken-1')"
                variant="tonal"
                class="font-weight-medium"
              >
                <v-icon start size="14">
                  {{ isVoidTransaction(item) ? 'mdi-cancel' : (isPartialPayment(item) ? 'mdi-cash-minus' : 'mdi-cash-check') }}
                </v-icon>
                {{ getPaymentBadgeLabel(item) }}
              </v-chip>
              <div
                v-if="!isVoidTransaction(item) && isPartialPayment(item) && getRemainingReceivableAmount(item) > 0"
                class="text-caption text-red-darken-1 font-weight-medium"
              >
                Sisa {{ formatPrice(getRemainingReceivableAmount(item)) }}
              </div>
            </div>
          </template>

          <!-- 7) Catatan -->
          <template #[`item.description`]="{ item }">
            <v-chip
              v-if="item.description"
              :color="getColorByDescription(item.description)"
              size="small"
              variant="tonal"
              class="font-weight-medium"
            >
              {{ item.description }}
            </v-chip>
            <span v-else class="text-medium-emphasis">-</span>
          </template>

          <!-- 8) Actions (Admin & Operator untuk Antar/Ambil, Admin untuk Edit) -->
          <template #[`item.actions`]="{ item }">
            <div class="d-flex align-center justify-center ga-1">
              <v-btn
                v-if="canQuickDeliver(item)"
                size="x-small"
                variant="tonal"
                color="indigo-darken-2"
                prepend-icon="mdi-truck-check-outline"
                rounded="lg"
                @click="onOpenAntarModal(item)"
              >
                Antar
              </v-btn>

              <v-btn
                v-if="canQuickPickup(item)"
                size="x-small"
                variant="tonal"
                color="orange-darken-3"
                prepend-icon="mdi-package-down"
                rounded="lg"
                @click="onOpenAmbilModal(item)"
              >
                Ambil
              </v-btn>

              <v-btn
                v-if="isAdmin && !isVoidTransaction(item)"
                icon="mdi-pencil-outline"
                size="small"
                variant="text"
                :color="isDark ? 'cyan-accent-2' : 'blue-grey'"
                @click="editTransaction(item)"
              />

              <v-btn
                icon="mdi-information-outline"
                size="small"
                variant="text"
                :color="isDark ? 'cyan-accent-2' : 'blue-grey'"
                title="Lihat detail transaksi"
                @click="openTransactionDetail(item)"
              />
            </div>
          </template>
        </v-data-table-virtual>
      </v-card>

      <!-- ========== 3b. DIALOG DETAIL TRANSAKSI ========== -->
      <v-dialog v-model="dialogTransactionDetail" max-width="560px" scrollable>
        <v-card rounded="xl" :class="isDark ? 'dialog-card-dark' : 'dialog-card-light'">
          <v-card-title
            :class="isDark ? 'dialog-header-dark' : 'dialog-header-light'"
            class="d-flex align-center justify-space-between"
          >
            <div class="d-flex align-center ga-2">
              <v-icon>mdi-receipt-text-outline</v-icon>
              <span>Detail Transaksi</span>
            </div>
            <v-btn icon="mdi-close" variant="text" color="white" density="compact" @click="dialogTransactionDetail = false" />
          </v-card-title>

          <v-card-text class="pa-5" v-if="transactionDetailTarget">
            <div class="d-flex align-center justify-space-between mb-3">
              <div>
                <div class="text-subtitle-1 font-weight-bold">
                  {{ transactionDetailTarget.trx_number || `#${transactionDetailTarget.id}` }}
                </div>
                <div class="text-caption text-medium-emphasis">
                  {{ getCustomerName(transactionDetailTarget) }}
                </div>
              </div>
              <v-chip
                size="small"
                variant="flat"
                :color="isVoidTransaction(transactionDetailTarget) ? 'error' : 'teal-darken-1'"
                class="font-weight-bold"
              >
                <v-icon start size="14">
                  {{ isVoidTransaction(transactionDetailTarget) ? 'mdi-cancel' : 'mdi-check-circle-outline' }}
                </v-icon>
                {{ isVoidTransaction(transactionDetailTarget) ? 'VOID' : 'AKTIF' }}
              </v-chip>
            </div>

            <v-table density="compact" class="rounded-lg border mb-3">
              <tbody>
                <tr>
                  <td class="text-medium-emphasis">Layanan</td>
                  <td class="text-right font-weight-medium">
                    {{ getServiceLabel(transactionDetailTarget.fulfillment_type) }}
                  </td>
                </tr>
                <tr>
                  <td class="text-medium-emphasis">Qty & Harga</td>
                  <td class="text-right font-weight-medium">
                    {{ transactionDetailTarget.quantity ?? 0 }} tabung @
                    {{ formatPrice(Number(transactionDetailTarget.amount) || 0) }}
                  </td>
                </tr>
                <tr>
                  <td class="text-medium-emphasis">Total</td>
                  <td class="text-right font-weight-bold">
                    {{ formatPrice(Number(transactionDetailTarget.total) || 0) }}
                  </td>
                </tr>
                <tr>
                  <td class="text-medium-emphasis">Pembayaran</td>
                  <td class="text-right font-weight-medium">
                    {{ getPaymentBadgeLabel(transactionDetailTarget) }}
                  </td>
                </tr>
                <tr v-if="transactionDetailTarget.fulfillment">
                  <td class="text-medium-emphasis">Sisa Pengiriman / Titip</td>
                  <td class="text-right font-weight-medium">
                    {{ transactionDetailTarget.fulfillment.sisa }} tabung
                  </td>
                </tr>
                <tr v-if="isVoidTransaction(transactionDetailTarget)">
                  <td class="text-medium-emphasis">Alasan Void</td>
                  <td class="text-right font-weight-medium">
                    {{ transactionDetailTarget.void_reason || '-' }}
                  </td>
                </tr>
              </tbody>
            </v-table>

            <v-alert
              v-if="isVoidTransaction(transactionDetailTarget)"
              type="error"
              variant="tonal"
              density="compact"
              rounded="lg"
              class="mb-2"
            >
              Transaksi ini sudah VOID dan bersifat read-only.
            </v-alert>

            <v-alert
              v-else-if="transactionDetailTarget.receivable?.id"
              type="info"
              variant="tonal"
              density="compact"
              rounded="lg"
            >
              Transaksi ini memiliki piutang. Void dilakukan dari halaman
              <strong>Receivable</strong> agar status piutang dan turunannya sinkron.
            </v-alert>

            <v-alert
              v-else-if="isAdmin"
              type="warning"
              variant="tonal"
              density="compact"
              rounded="lg"
            >
              Transaksi tunai tanpa piutang dapat di-void sebagai jalur darurat.
              Stok tidak berubah otomatis; sesuaikan lewat Stock Adjustment.
            </v-alert>
          </v-card-text>

          <v-divider />
          <v-card-actions class="pa-4">
            <v-btn
              v-if="canVoidFromDetail(transactionDetailTarget)"
              color="error"
              variant="flat"
              class="text-white font-weight-bold"
              rounded="lg"
              prepend-icon="mdi-cancel"
              @click="openVoidFromDetail(transactionDetailTarget)"
            >
              Void Transaksi
            </v-btn>
            <v-spacer />
            <v-btn variant="text" rounded="lg" @click="dialogTransactionDetail = false">Tutup</v-btn>
          </v-card-actions>
        </v-card>
      </v-dialog>

      <!-- ========== 4. DIALOG EDIT TRANSAKSI ========== -->
      <v-dialog v-model="DialogUpdate" max-width="600px" persistent>
        <v-card rounded="xl" :class="isDark ? 'dialog-card-dark' : 'dialog-card-light'">
          <v-card-title :class="isDark ? 'dialog-header-dark' : 'dialog-header-light'" class="d-flex align-center justify-space-between">
            <div class="d-flex align-center ga-2">
              <v-icon>
                {{ transactionUpdate.payment_method === 'PARTIAL' ? 'mdi-cash-minus' : 'mdi-pencil-outline' }}
              </v-icon>
              <span>Ubah Transaksi</span>
            </div>
            <div class="d-flex align-center ga-2">
              <v-chip
                size="small"
                variant="flat"
                color="white"
                :class="`text-${getServiceColor(transactionUpdate.fulfillment_type)} font-weight-bold`"
              >
                <v-icon start size="14">{{ getServiceIcon(transactionUpdate.fulfillment_type) }}</v-icon>
                {{ getServiceLabel(transactionUpdate.fulfillment_type) }}
              </v-chip>
              <v-btn icon="mdi-close" variant="text" color="white" density="compact" @click="close" />
            </div>
          </v-card-title>

          <v-card-text class="pa-5">
            <v-autocomplete
              v-model="transactionUpdate.customer_id"
              :items="customers"
              item-title="customer_name"
              item-value="id"
              label="Customer"
              variant="outlined"
              rounded="lg"
              prepend-inner-icon="mdi-account-search-outline"
              class="mb-3"
            >
              <template #item="{ props, item }">
                <v-list-item
                  v-bind="props"
                  :subtitle="item.raw.nik"
                  :title="item.raw.customer_name"
                />
              </template>
            </v-autocomplete>

            <v-row dense>
              <v-col cols="12" sm="6">
                <v-number-input
                  v-model="transactionUpdate.quantity"
                  label="Qty"
                  :min="1"
                  variant="outlined"
                  rounded="lg"
                  control-variant="split"
                  class="mb-3"
                />
              </v-col>
              <v-col cols="12" sm="6">
                <v-autocomplete
                  v-model="transactionUpdate.amount"
                  :items="price"
                  item-title="name"
                  item-value="value"
                  label="Harga Satuan"
                  :readonly="!isEditAmt"
                  variant="outlined"
                  rounded="lg"
                  prepend-inner-icon="mdi-currency-usd"
                  class="mb-3"
                >
                  <template #append-inner>
                    <v-icon
                      size="18"
                      :color="isEditAmt ? 'error' : 'success'"
                      :icon="isEditAmt ? 'mdi-lock-open-variant-outline' : 'mdi-lock-outline'"
                      class="cursor-pointer"
                      @click.stop="isEditAmt = !isEditAmt"
                    />
                  </template>
                </v-autocomplete>
              </v-col>
            </v-row>

            <v-text-field
              v-model="transactionUpdate.description"
              label="Catatan"
              variant="outlined"
              rounded="lg"
              prepend-inner-icon="mdi-note-text-outline"
              class="mb-4"
            />

            <v-select
              v-model="transactionUpdate.payment_method_id"
              :items="activePaymentMethods"
              item-title="name"
              item-value="id"
              label="Cara Bayar"
              variant="outlined"
              density="compact"
              rounded="lg"
              prepend-inner-icon="mdi-credit-card-outline"
              hide-details
              class="mb-3"
            />

            <label class="text-caption font-weight-medium d-block mb-1" :style="{ color: isDark ? '#94a3b8' : '#64748b' }">
              Status Pembayaran
            </label>
            <v-btn-toggle
              v-model="transactionUpdate.payment_method"
              mandatory
              rounded="lg"
              variant="outlined"
              divided
              class="w-100 mb-3"
              density="compact"
            >
              <v-btn
                value="CASH"
                class="flex-grow-1 text-none"
                :color="transactionUpdate.payment_method === 'CASH' ? 'teal-darken-1' : undefined"
                :variant="transactionUpdate.payment_method === 'CASH' ? 'flat' : 'outlined'"
              >
                <v-icon start size="16">mdi-cash-check</v-icon>
                Lunas
              </v-btn>
              <v-btn
                value="PARTIAL"
                class="flex-grow-1 text-none"
                :color="transactionUpdate.payment_method === 'PARTIAL' ? 'amber-darken-3' : undefined"
                :variant="transactionUpdate.payment_method === 'PARTIAL' ? 'flat' : 'outlined'"
              >
                <v-icon start size="16">mdi-cash-minus</v-icon>
                Bayar Bertahap
              </v-btn>
            </v-btn-toggle>

            <v-expand-transition>
              <div
                v-if="transactionUpdate.payment_method === 'PARTIAL'"
                class="pa-3 rounded-lg"
                :class="isDark ? 'partial-box--dark' : 'partial-box--light'"
              >
                <div class="d-flex justify-space-between text-caption mb-1">
                  <span>Total Tagihan:</span>
                  <strong>{{ formatPrice(calculatedUpdateTotal) }}</strong>
                </div>

                <div class="d-flex justify-space-between align-center mb-1">
                  <label class="text-caption font-weight-medium">Nominal Dibayar (DP)</label>
                  <div class="d-flex ga-1">
                    <v-btn
                      variant="text"
                      size="x-small"
                      color="amber-darken-3"
                      density="compact"
                      @click="transactionUpdate.paid_amount = 0"
                    >
                      Rp 0
                    </v-btn>
                    <v-btn
                      variant="tonal"
                      size="x-small"
                      color="teal"
                      density="compact"
                      @click="onPayInFullUpdate"
                    >
                      <v-icon start size="12">mdi-check-all</v-icon>
                      Bayar Lunas
                    </v-btn>
                  </div>
                </div>
                <v-text-field
                  v-model.number="transactionUpdate.paid_amount"
                  type="number"
                  placeholder="0"
                  density="compact"
                  variant="outlined"
                  rounded="lg"
                  prefix="Rp"
                  min="0"
                  :max="calculatedUpdateTotal"
                  hide-details
                  class="mb-2"
                />
                <div class="d-flex justify-space-between text-caption font-weight-bold">
                  <span>Sisa Tagihan:</span>
                  <span class="text-red-darken-1">{{ formatPrice(remainingUpdateReceivable) }}</span>
                </div>
              </div>
            </v-expand-transition>
          </v-card-text>

          <v-card-actions class="pa-4 pt-0">
            <v-spacer />
            <v-btn variant="text" rounded="lg" @click="close">Batal</v-btn>
            <v-btn
              color="cyan-darken-1"
              variant="flat"
              class="text-white font-weight-bold"
              :disabled="isUpdateDisabled"
              :loading="loadingButtonUpdate"
              rounded="lg"
              prepend-icon="mdi-content-save-edit"
              @click="onCreateTransaction"
            >
              Simpan Perubahan
            </v-btn>
          </v-card-actions>
        </v-card>
      </v-dialog>

      <!-- ========== 4b. DIALOG VOID TRANSAKSI ========== -->
      <v-dialog v-model="DialogVoid" max-width="480px" persistent>
        <v-card rounded="xl" :class="isDark ? 'dialog-card-dark' : 'dialog-card-light'">
          <v-card-title class="d-flex align-center justify-space-between pa-4 bg-error text-white">
            <div class="d-flex align-center ga-2">
              <v-icon>mdi-cancel</v-icon>
              <span>Void Transaksi</span>
            </div>
            <v-btn icon="mdi-close" variant="text" color="white" density="compact" :disabled="loadingVoid" @click="closeVoidDialog" />
          </v-card-title>

          <v-card-text class="pa-5">
            <v-alert type="warning" variant="tonal" density="compact" rounded="lg" class="mb-3">
              Transaksi <strong>{{ voidTarget?.trx_number || `#${voidTarget?.id ?? '-'}` }}</strong>
              akan di-void. Pengiriman / titip yang belum selesai dan piutang terkait akan ikut dibatalkan.
              <strong>Stok fisik tidak berubah otomatis</strong>; sesuaikan manual lewat Stock Adjustment.
            </v-alert>

            <v-alert
              v-if="voidPaidAmount > 0"
              type="error"
              variant="tonal"
              density="compact"
              rounded="lg"
              class="mb-3"
            >
              Transaksi ini sudah memiliki pembayaran sebesar
              <strong>{{ formatPrice(voidPaidAmount) }}</strong>.
              Pembayaran tetap tersimpan sebagai histori dan piutang akan di-void.
            </v-alert>

            <v-textarea
              v-model="voidReason"
              label="Alasan void (opsional)"
              placeholder="Misal: salah input customer, transaksi batal, dll."
              rows="2"
              variant="outlined"
              density="comfortable"
              rounded="lg"
              hide-details
            />
          </v-card-text>

          <v-card-actions class="pa-4 pt-0">
            <v-spacer />
            <v-btn variant="text" rounded="lg" :disabled="loadingVoid" @click="closeVoidDialog">Batal</v-btn>
            <v-btn
              color="error"
              variant="flat"
              class="text-white font-weight-bold"
              rounded="lg"
              prepend-icon="mdi-cancel"
              :loading="loadingVoid"
              @click="onSubmitVoid"
            >
              Void Transaksi
            </v-btn>
          </v-card-actions>
        </v-card>
      </v-dialog>

      <!-- ========== 5. DIALOG PILIH TANGGAL ========== -->
      <v-dialog v-model="DialogDate" max-width="400px" persistent>
        <v-card rounded="xl" :class="isDark ? 'dialog-card-dark' : 'dialog-card-light'">
          <v-card-title :class="isDark ? 'dialog-header-dark' : 'dialog-header-light'" class="d-flex align-center justify-space-between">
            <div class="d-flex align-center">
              <v-icon start>mdi-calendar-search</v-icon>
              <span>Pilih Tanggal</span>
            </div>
            <v-btn icon="mdi-close" variant="text" color="white" density="compact" @click="DialogDate = false" />
          </v-card-title>
          <v-card-text class="pa-0">
            <v-date-picker
              v-model="pickDate"
              color="cyan-darken-2"
              show-adjacent-months
              width="400"
              @update:model-value="onGetTransactionByDate(); DialogDate = false"
            />
          </v-card-text>
        </v-card>
      </v-dialog>

      <!-- ========== 6. MODAL AKSI CEPAT ANTAR (KIRIM) ========== -->
      <v-dialog v-model="dialogPemenuhan" max-width="520px" persistent>
        <v-card rounded="xl" :class="isDark ? 'dialog-card-dark' : 'dialog-card-light'">
          <v-card-title class="d-flex align-center justify-space-between pa-4 bg-indigo-darken-2 text-white">
            <div class="d-flex align-center ga-2">
              <v-icon>mdi-truck-check-outline</v-icon>
              <span>Catat Pengantaran Tabung</span>
            </div>
            <v-btn icon="mdi-close" variant="text" color="white" density="compact" @click="dialogPemenuhan = false" />
          </v-card-title>

          <v-card-text class="pa-5">
            <v-alert type="info" variant="tonal" density="compact" rounded="lg" class="mb-3">
              Customer: <strong>{{ activePengiriman?.customer?.customer_name || '-' }}</strong><br />
              Item: <strong>{{ activePengiriman?.item?.item_name || '-' }}</strong><br />
              Sisa belum diantar: <strong>{{ activePengiriman?.sisa ?? 0 }} tabung</strong>
            </v-alert>

            <v-alert
              v-if="pemenuhanNonFieldErrors.length"
              type="error"
              variant="tonal"
              rounded="lg"
              class="mb-3"
            >
              <div v-for="(err, idx) in pemenuhanNonFieldErrors" :key="idx">{{ err }}</div>
            </v-alert>

            <div class="d-flex align-center ga-2 mb-2">
              <v-text-field
                v-model.number="pemenuhanForm.jumlah"
                type="number"
                min="1"
                :max="activePengiriman?.sisa"
                label="Jumlah Diantar Sekarang *"
                variant="outlined"
                density="comfortable"
                rounded="lg"
                :error-messages="pemenuhanFieldErrors.jumlah"
                class="flex-grow-1"
              />
              <v-btn
                variant="tonal"
                color="indigo-darken-2"
                rounded="lg"
                class="mb-5"
                @click="onFillAllKirimSisa"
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
              rounded="lg"
              :error-messages="pemenuhanFieldErrors.tanggal_pemenuhan"
              class="mb-2"
            />

            <v-textarea
              v-model="pemenuhanForm.catatan"
              label="Catatan (opsional)"
              rows="2"
              variant="outlined"
              density="comfortable"
              rounded="lg"
              :error-messages="pemenuhanFieldErrors.catatan"
              class="mb-2"
            />

            <v-sheet v-if="kirimRemainingAmount > 0" variant="tonal" rounded="lg" class="pa-3">
              <div class="d-flex align-center ga-2 mb-1">
                <v-icon color="orange-darken-3" size="20">mdi-cash-clock</v-icon>
                <span class="font-weight-bold">Pembayaran Tagihan</span>
                <v-spacer />
                <v-chip size="x-small" variant="tonal" color="orange-darken-3">
                  Sisa {{ formatPrice(kirimRemainingAmount) }}
                </v-chip>
              </div>

              <v-checkbox
                v-model="kirimPaymentForm.enabled"
                label="Sekaligus catat pembayaran"
                density="compact"
                hide-details
                color="indigo-darken-2"
                @update:model-value="onToggleKirimPayment(kirimRemainingAmount)"
              />

              <template v-if="kirimPaymentForm.enabled">
                <v-row dense class="mt-2">
                  <v-col cols="12" sm="6">
                    <v-text-field
                      v-model.number="kirimPaymentForm.amount"
                      type="number"
                      min="1"
                      :max="kirimRemainingAmount"
                      label="Nominal Bayar"
                      prefix="Rp"
                      variant="outlined"
                      density="comfortable"
                      rounded="lg"
                      :error-messages="pemenuhanFieldErrors['payment.amount']"
                    />
                  </v-col>
                  <v-col cols="12" sm="6">
                    <v-select
                      v-model="kirimPaymentForm.payment_method_id"
                      :items="kirimPaymentMethodOptions"
                      item-title="title"
                      item-value="value"
                      label="Cara Bayar"
                      variant="outlined"
                      density="comfortable"
                      rounded="lg"
                      :error-messages="pemenuhanFieldErrors['payment.payment_method_id']"
                    />
                  </v-col>
                </v-row>
              </template>
            </v-sheet>
            <v-chip
              v-else
              size="small"
              variant="tonal"
              color="teal-darken-2"
              prepend-icon="mdi-check-circle-outline"
            >
              Tagihan Sudah Lunas
            </v-chip>
          </v-card-text>

          <v-card-actions class="pa-4 pt-0">
            <v-spacer />
            <v-btn variant="text" rounded="lg" :disabled="loadingKirimAction" @click="dialogPemenuhan = false">
              Batal
            </v-btn>
            <v-btn
              color="indigo-darken-2"
              variant="flat"
              class="text-white font-weight-bold"
              rounded="lg"
              :loading="loadingKirimAction"
              :disabled="loadingKirimAction || !pemenuhanForm.jumlah || pemenuhanForm.jumlah < 1"
              @click="onSubmitAntar"
            >
              Konfirmasi Antar
            </v-btn>
          </v-card-actions>
        </v-card>
      </v-dialog>

      <!-- ========== 7. MODAL AKSI CEPAT AMBIL (TITIP) ========== -->
      <v-dialog v-model="dialogPengambilan" max-width="520px" persistent>
        <v-card rounded="xl" :class="isDark ? 'dialog-card-dark' : 'dialog-card-light'">
          <v-card-title class="d-flex align-center justify-space-between pa-4 bg-orange-darken-3 text-white">
            <div class="d-flex align-center ga-2">
              <v-icon>mdi-package-down</v-icon>
              <span>Catat Pengambilan Tabung</span>
            </div>
            <v-btn icon="mdi-close" variant="text" color="white" density="compact" @click="dialogPengambilan = false" />
          </v-card-title>

          <v-card-text class="pa-5">
            <v-alert type="info" variant="tonal" density="compact" rounded="lg" class="mb-3">
              Customer: <strong>{{ activeTitip?.customer?.customer_name || '-' }}</strong><br />
              Item: <strong>{{ activeTitip?.item?.item_name || '-' }}</strong><br />
              Sisa belum diambil: <strong>{{ activeTitip?.sisa ?? 0 }} tabung</strong>
            </v-alert>

            <v-alert
              v-if="pengambilanNonFieldErrors.length"
              type="error"
              variant="tonal"
              rounded="lg"
              class="mb-3"
            >
              <div v-for="(err, idx) in pengambilanNonFieldErrors" :key="idx">{{ err }}</div>
            </v-alert>

            <div class="d-flex align-center ga-2 mb-2">
              <v-text-field
                v-model.number="pengambilanForm.jumlah"
                type="number"
                min="1"
                :max="activeTitip?.sisa"
                label="Jumlah Diambil Sekarang *"
                variant="outlined"
                density="comfortable"
                rounded="lg"
                :error-messages="pengambilanFieldErrors.jumlah"
                class="flex-grow-1"
              />
              <v-btn
                variant="tonal"
                color="orange-darken-3"
                rounded="lg"
                class="mb-5"
                @click="onFillAllTitipSisa"
              >
                Semua Sisa
              </v-btn>
            </div>

            <v-text-field
              v-model="pengambilanForm.tanggal_ambil"
              type="date"
              label="Tanggal Pengambilan *"
              variant="outlined"
              density="comfortable"
              rounded="lg"
              :error-messages="pengambilanFieldErrors.tanggal_ambil"
              class="mb-2"
            />

            <v-textarea
              v-model="pengambilanForm.catatan"
              label="Catatan (opsional)"
              rows="2"
              variant="outlined"
              density="comfortable"
              rounded="lg"
              :error-messages="pengambilanFieldErrors.catatan"
              class="mb-2"
            />

            <v-sheet v-if="titipRemainingAmount > 0" variant="tonal" rounded="lg" class="pa-3">
              <div class="d-flex align-center ga-2 mb-1">
                <v-icon color="orange-darken-3" size="20">mdi-cash-clock</v-icon>
                <span class="font-weight-bold">Pembayaran Tagihan</span>
                <v-spacer />
                <v-chip size="x-small" variant="tonal" color="orange-darken-3">
                  Sisa {{ formatPrice(titipRemainingAmount) }}
                </v-chip>
              </div>

              <v-checkbox
                v-model="titipPaymentForm.enabled"
                label="Sekaligus catat pembayaran"
                density="compact"
                hide-details
                color="orange-darken-3"
                @update:model-value="onToggleTitipPayment(titipRemainingAmount)"
              />

              <template v-if="titipPaymentForm.enabled">
                <v-row dense class="mt-2">
                  <v-col cols="12" sm="6">
                    <v-text-field
                      v-model.number="titipPaymentForm.amount"
                      type="number"
                      min="1"
                      :max="titipRemainingAmount"
                      label="Nominal Bayar"
                      prefix="Rp"
                      variant="outlined"
                      density="comfortable"
                      rounded="lg"
                      :error-messages="pengambilanFieldErrors['payment.amount']"
                    />
                  </v-col>
                  <v-col cols="12" sm="6">
                    <v-select
                      v-model="titipPaymentForm.payment_method_id"
                      :items="titipPaymentMethodOptions"
                      item-title="title"
                      item-value="value"
                      label="Cara Bayar"
                      variant="outlined"
                      density="comfortable"
                      rounded="lg"
                      :error-messages="pengambilanFieldErrors['payment.payment_method_id']"
                    />
                  </v-col>
                </v-row>
              </template>
            </v-sheet>
            <v-chip
              v-else
              size="small"
              variant="tonal"
              color="teal-darken-2"
              prepend-icon="mdi-check-circle-outline"
            >
              Tagihan Sudah Lunas
            </v-chip>
          </v-card-text>

          <v-card-actions class="pa-4 pt-0">
            <v-spacer />
            <v-btn variant="text" rounded="lg" :disabled="loadingTitipAction" @click="dialogPengambilan = false">
              Batal
            </v-btn>
            <v-btn
              color="orange-darken-3"
              variant="flat"
              class="text-white font-weight-bold"
              rounded="lg"
              :loading="loadingTitipAction"
              :disabled="loadingTitipAction || !pengambilanForm.jumlah || pengambilanForm.jumlah < 1"
              @click="onSubmitAmbil"
            >
              Simpan Pengambilan
            </v-btn>
          </v-card-actions>
        </v-card>
      </v-dialog>
    </v-container>

    <!-- ========== SNACKBARS ========== -->
    <SnackbarError :messages="validationErrorMessages" v-model="validationShowError" :timeout="3000" />
    <SnackbarError :messages="kirimSnackbarError.messages" v-model="kirimSnackbarError.show" :timeout="4000" />
    <SnackbarError :messages="titipSnackbarError.messages" v-model="titipSnackbarError.show" :timeout="4000" />
    <SnackbarSuccess v-model="hasSaved" message="Transaksi berhasil disimpan!" :timeout="2500" />
    <SnackbarSuccess
      v-model="voidSnackbarSuccess"
      message="Transaksi berhasil di-void. Jangan lupa sesuaikan stok fisik via Stock Adjustment."
      :timeout="5000"
    />
    <SnackbarSuccess v-model="kirimSnackbarSuccess.show" :message="kirimSnackbarSuccess.message" :timeout="3000" />
    <SnackbarSuccess v-model="titipSnackbarSuccess.show" :message="titipSnackbarSuccess.message" :timeout="3000" />

    <v-snackbar
      v-model="warningShow"
      color="warning"
      location="top"
      :timeout="6000"
    >
      <div class="d-flex align-start ga-2">
        <v-icon color="white">mdi-alert-outline</v-icon>
        <div>
          <div class="font-weight-bold mb-1">Perhatian</div>
          <div v-for="(warning, index) in transactionWarnings" :key="index">
            {{ warning.message }}
          </div>
        </div>
      </div>
      <template #actions>
        <v-btn variant="text" color="white" @click="warningShow = false">Tutup</v-btn>
      </template>
    </v-snackbar>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue';
import { VNumberInput } from 'vuetify/lib/labs/components.mjs';
import { useTransaction } from '@/composables/useTransaction';
import { useCustomer } from '@/composables/useCustomer';
import { useMasterItem } from '@/composables/useMasterItem';
import { useGlobal } from '@/composables/useGlobal';
import { useAuth } from '@/composables/useAuth';
import { usePaymentMethod } from '@/composables/usePaymentMethod';
import { usePengiriman } from '@/composables/usePengiriman';
import { useTitipTabung } from '@/composables/useTitipTabung';
import { SnackbarError, SnackbarSuccess } from '@/components/globalComponent';
import type { FulfillmentType, Pengiriman, TitipTabung, Transaction } from '@/types';

type QuickFilterType = 'ALL' | 'STANDARD' | 'KIRIM' | 'TITIP' | 'UNPAID';

const {
  formatPrice,
  validationErrorMessages,
  validationShowError,
  validationError,
} = useGlobal();

const {
  theme,
  search,
  editedIndex,
  transactionData,
  transactionUpdate,
  DialogDate,
  DialogUpdate,
  DialogVoid,
  voidTarget,
  voidReason,
  loadingVoid,
  isEditAmt,
  isEditing,
  hasSaved,
  transactionWarnings,
  loadingButtonSave,
  loadingButtonUpdate,
  fieldDisabled,
  dateTitle,
  pickDate,
  price,
  transactions,
  loading,
  isSaveDisabled,
  isUpdateDisabled,
  calculatedTotal,
  remainingReceivable,
  calculatedUpdateTotal,
  remainingUpdateReceivable,
  getColorByDescription,
  getDateOptions,
  isPartialPayment,
  isVoidTransaction,
  resetTransactionData,
  createTransaction,
  editTransaction,
  close,
  openVoidDialog,
  closeVoidDialog,
  submitVoid,
  getTransactionByDate,
  fetchOustandingTransaction,
  onFulfillmentTypeChange,
} = useTransaction();

const isDark = computed(() => theme.global.current.value.dark);
const { isAdmin } = useAuth();
const { activePaymentMethods, loadActivePaymentMethods } = usePaymentMethod();
const { customers, loadCustomerData, loadTopCustomerTransaction } = useCustomer();
const { mItemsGasIsi, loadMitemGasIsi } = useMasterItem();

// Composable untuk aksi cepat Antar (KIRIM)
const {
  dialogPemenuhan,
  activeItem: activePengiriman,
  pemenuhanForm,
  pemenuhanFieldErrors,
  pemenuhanNonFieldErrors,
  paymentForm: kirimPaymentForm,
  paymentMethodOptions: kirimPaymentMethodOptions,
  loadingAction: loadingKirimAction,
  snackbarSuccess: kirimSnackbarSuccess,
  snackbarError: kirimSnackbarError,
  openPemenuhanDialog,
  onFillSemuaSisa: onFillAllKirimSisa,
  onTogglePayment: onToggleKirimPayment,
  submitPemenuhan,
} = usePengiriman();

// Composable untuk aksi cepat Ambil (TITIP)
const {
  dialogPengambilan,
  activeItem: activeTitip,
  pengambilanForm,
  pengambilanFieldErrors,
  pengambilanNonFieldErrors,
  paymentForm: titipPaymentForm,
  paymentMethodOptions: titipPaymentMethodOptions,
  loadingAction: loadingTitipAction,
  snackbarSuccess: titipSnackbarSuccess,
  snackbarError: titipSnackbarError,
  openPengambilanDialog,
  onFillSemuaSisa: onFillAllTitipSisa,
  onTogglePayment: onToggleTitipPayment,
  submitPengambilan,
} = useTitipTabung();

const warningShow = ref(false);
const voidSnackbarSuccess = ref(false);
const activeQuickFilter = ref<QuickFilterType>('ALL');
const dialogTransactionDetail = ref(false);
const transactionDetailTarget = ref<Transaction | null>(null);

const openTransactionDetail = (item: Transaction) => {
  transactionDetailTarget.value = item;
  dialogTransactionDetail.value = true;
};

const canVoidFromDetail = (item: Transaction | null): boolean =>
  Boolean(
    isAdmin.value &&
    item &&
    !isVoidTransaction(item) &&
    !item.receivable?.id
  );

const openVoidFromDetail = (item: Transaction | null) => {
  if (!item) return;
  dialogTransactionDetail.value = false;
  openVoidDialog(item);
};

const posFulfillmentOptions: Array<{
  shortLabel: string;
  value: FulfillmentType;
  icon: string;
  color: string;
}> = [
  { shortLabel: 'Ambil Langsung', value: 'STANDARD', icon: 'mdi-store-check-outline', color: 'teal-darken-2' },
  { shortLabel: 'Kirim', value: 'KIRIM', icon: 'mdi-truck-delivery-outline', color: 'indigo-darken-2' },
  { shortLabel: 'Titip', value: 'TITIP', icon: 'mdi-gas-cylinder', color: 'orange-darken-3' },
];

const tableHeaders = [
  { title: 'No. Transaksi', key: 'trx_number', sortable: false },
  { title: 'Customer', key: 'customer_name', sortable: false },
  { title: 'Layanan', key: 'fulfillment_type', sortable: false },
  { title: 'Qty & Harga', key: 'quantity', sortable: false },
  { title: 'Total', key: 'total', align: 'end' as const, sortable: false },
  { title: 'Pembayaran', key: 'payment_method', align: 'center' as const, sortable: false },
  { title: 'Catatan', key: 'description', align: 'center' as const, sortable: false },
  { title: 'Actions', key: 'actions', align: 'center' as const, sortable: false },
];

const getCustomerName = (item: Transaction): string =>
  item.customer?.customer_name || item.customer?.name || '-';

const getRemainingReceivableAmount = (item: Transaction): number => {
  if (item.receivable?.remaining_amount !== undefined && item.receivable?.remaining_amount !== null) {
    return Math.max(Number(item.receivable.remaining_amount) || 0, 0);
  }
  const total = Number(item.total) || (Number(item.amount) || 0) * (Number(item.quantity) || 0);
  const paid = item.paid_amount !== undefined && item.paid_amount !== null ? Number(item.paid_amount) : total;
  return Math.max(total - paid, 0);
};

// KPI Harian dari data tanggal terpilih
const kpiSummary = computed(() => {
  let totalOmzet = 0;
  let totalTabung = 0;
  let belumLunasCount = 0;
  let pendingFulfillmentCount = 0;

  for (const tx of transactions.value) {
    if (isVoidTransaction(tx)) {
      continue;
    }

    totalOmzet += Number(tx.total) || 0;
    totalTabung += Number(tx.quantity) || 0;

    if (isPartialPayment(tx) || getRemainingReceivableAmount(tx) > 0) {
      belumLunasCount += 1;
    }

    if (
      tx.fulfillment &&
      (tx.fulfillment.type === 'KIRIM' || tx.fulfillment.type === 'TITIP') &&
      Number(tx.fulfillment.sisa) > 0
    ) {
      pendingFulfillmentCount += 1;
    }
  }

  return {
    totalOmzet,
    totalTabung,
    belumLunasCount,
    pendingFulfillmentCount,
  };
});

// Filter cepat + search client-side
const quickFilterOptions = computed<
  Array<{ label: string; value: QuickFilterType; color: string; icon?: string; count: number }>
>(() => {
  const list = transactions.value;
  return [
    { label: 'Semua', value: 'ALL', color: 'cyan-darken-2', count: list.length },
    {
      label: 'Ambil Langsung',
      value: 'STANDARD',
      color: 'teal-darken-2',
      icon: 'mdi-store-check-outline',
      count: list.filter((t) => (t.fulfillment_type || 'STANDARD') === 'STANDARD').length,
    },
    {
      label: 'Kirim',
      value: 'KIRIM',
      color: 'indigo-darken-2',
      icon: 'mdi-truck-delivery-outline',
      count: list.filter((t) => t.fulfillment_type === 'KIRIM').length,
    },
    {
      label: 'Titip',
      value: 'TITIP',
      color: 'orange-darken-3',
      icon: 'mdi-gas-cylinder',
      count: list.filter((t) => t.fulfillment_type === 'TITIP').length,
    },
    {
      label: 'Belum Lunas',
      value: 'UNPAID',
      color: 'amber-darken-3',
      icon: 'mdi-cash-clock',
      count: list.filter((t) => !isVoidTransaction(t) && (isPartialPayment(t) || getRemainingReceivableAmount(t) > 0)).length,
    },
  ];
});

const filteredTransactions = computed(() => {
  let list = transactions.value;

  if (activeQuickFilter.value === 'STANDARD') {
    list = list.filter((t) => (t.fulfillment_type || 'STANDARD') === 'STANDARD');
  } else if (activeQuickFilter.value === 'KIRIM') {
    list = list.filter((t) => t.fulfillment_type === 'KIRIM');
  } else if (activeQuickFilter.value === 'TITIP') {
    list = list.filter((t) => t.fulfillment_type === 'TITIP');
  } else if (activeQuickFilter.value === 'UNPAID') {
    list = list.filter((t) => !isVoidTransaction(t) && (isPartialPayment(t) || getRemainingReceivableAmount(t) > 0));
  }

  const q = search.value.trim().toLowerCase();
  if (q) {
    list = list.filter((t) => {
      const cust = getCustomerName(t).toLowerCase();
      const trx = String(t.trx_number || `#${t.id ?? ''}`).toLowerCase();
      const desc = String(t.description || '').toLowerCase();
      return cust.includes(q) || trx.includes(q) || desc.includes(q);
    });
  }

  return list;
});

// Helper tampilan kolom Layanan & Fulfillment
const getServiceColor = (type?: FulfillmentType): string => {
  if (type === 'KIRIM') return 'indigo-darken-2';
  if (type === 'TITIP') return 'orange-darken-3';
  return 'teal-darken-2';
};

const getServiceIcon = (type?: FulfillmentType): string => {
  if (type === 'KIRIM') return 'mdi-truck-delivery-outline';
  if (type === 'TITIP') return 'mdi-gas-cylinder';
  return 'mdi-store-check-outline';
};

const getServiceLabel = (type?: FulfillmentType): string => {
  if (type === 'KIRIM') return 'Kirim';
  if (type === 'TITIP') return 'Titip';
  return 'Ambil Langsung';
};

const getFulfillmentProgressText = (item: Transaction): string => {
  if (isVoidTransaction(item)) return 'VOID';

  const f = item.fulfillment;
  if (!f) return '';
  if (f.type === 'KIRIM') {
    return Number(f.sisa) > 0 ? `Sisa ${f.sisa}/${f.jumlah}` : 'Terkirim';
  }
  if (f.type === 'TITIP') {
    return Number(f.sisa) > 0 ? `Sisa ${f.sisa}/${f.jumlah}` : 'Diambil';
  }
  return '';
};

const getFulfillmentProgressColor = (item: Transaction): string => {
  if (isVoidTransaction(item)) return 'error';

  const f = item.fulfillment;
  if (!f) return 'grey';
  if (Number(f.sisa) <= 0) return 'teal-darken-2';
  return f.type === 'KIRIM' ? 'indigo-darken-1' : 'orange-darken-3';
};

const getPaymentBadgeLabel = (item: Transaction): string => {
  if (isVoidTransaction(item)) {
    return 'VOID';
  }
  if (isPartialPayment(item)) {
    return 'Belum Lunas';
  }
  const methodCode = activePaymentMethods.value.find((m) => m.id === item.payment_method_id)?.code;
  const pm = String(methodCode || item.payment_method || 'CASH').toUpperCase();
  if (pm === 'PARTIAL' || pm === 'TUNAI') return 'Lunas (CASH)';
  return `Lunas (${pm})`;
};

const formatTime = (value?: string | Date | null): string => {
  if (!value) return '-';
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return '-';
  return date.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
};

// Aksi cepat Antar / Ambil
const canQuickDeliver = (item: Transaction): boolean =>
  !isVoidTransaction(item) && item.fulfillment?.type === 'KIRIM' && Number(item.fulfillment.sisa) > 0;

const canQuickPickup = (item: Transaction): boolean =>
  !isVoidTransaction(item) && item.fulfillment?.type === 'TITIP' && Number(item.fulfillment.sisa) > 0;

const resolveItemInfo = (tx: Transaction) => {
  if (tx.item?.item_name) {
    return {
      id: Number(tx.item.id ?? tx.item_id),
      item_name: tx.item.item_name,
      item_code: tx.item.item_code,
    };
  }
  const found = mItemsGasIsi.value.find((m) => Number(m.id) === Number(tx.item_id));
  return {
    id: Number(tx.item_id),
    item_name: found?.item_name || 'Tabung Gas',
  };
};

const buildReceivableSnapshot = (tx: Transaction) => {
  const remaining = getRemainingReceivableAmount(tx);
  if (!tx.receivable && remaining <= 0) return null;
  return {
    id: Number(tx.receivable?.id ?? 0),
    invoice_number: tx.receivable?.invoice_number || tx.trx_number || '',
    status: tx.receivable?.status || (remaining > 0 ? 'PARTIAL' : 'PAID'),
    total_amount: Number(tx.receivable?.total_amount ?? tx.total ?? 0),
    paid_amount: Number(tx.receivable?.paid_amount ?? tx.paid_amount ?? 0),
    remaining_amount: remaining,
  };
};

const onOpenAntarModal = (tx: Transaction) => {
  if (isVoidTransaction(tx) || !tx.fulfillment) return;
  const tanggal = (tx.created_at || getDateOptions(tx.createdDate || new Date())).split('T')[0];
  const pengirimanItem: Pengiriman = {
    id: tx.fulfillment.id,
    customer_id: Number(tx.customer_id),
    customer: {
      id: Number(tx.customer_id ?? tx.customer?.id ?? 0),
      customer_name: getCustomerName(tx),
      phone: tx.customer?.phone,
      nik: tx.customer?.nik,
    },
    item_id: Number(tx.item_id),
    item: resolveItemInfo(tx),
    jumlah: tx.fulfillment.jumlah,
    jumlah_terkirim: tx.fulfillment.jumlah_terkirim ?? 0,
    sisa: tx.fulfillment.sisa,
    tanggal_kirim: tanggal,
    status: tx.fulfillment.status as Pengiriman['status'],
    catatan: tx.description || null,
    receivable: buildReceivableSnapshot(tx),
  };
  openPemenuhanDialog(pengirimanItem);
};

const onOpenAmbilModal = (tx: Transaction) => {
  if (isVoidTransaction(tx) || !tx.fulfillment) return;
  const tanggal = (tx.created_at || getDateOptions(tx.createdDate || new Date())).split('T')[0];
  const titipItem: TitipTabung = {
    id: tx.fulfillment.id,
    customer_id: Number(tx.customer_id),
    customer: {
      id: Number(tx.customer_id ?? tx.customer?.id ?? 0),
      customer_name: getCustomerName(tx),
      phone: tx.customer?.phone,
      nik: tx.customer?.nik,
    },
    item_id: Number(tx.item_id),
    item: resolveItemInfo(tx),
    jumlah: tx.fulfillment.jumlah,
    jumlah_diambil: tx.fulfillment.jumlah_diambil ?? 0,
    sisa: tx.fulfillment.sisa,
    tanggal_titip: tanggal,
    status: tx.fulfillment.status as TitipTabung['status'],
    biaya: 0,
    catatan: tx.description || null,
    receivable: buildReceivableSnapshot(tx),
  };
  openPengambilanDialog(titipItem);
};

const kirimRemainingAmount = computed(() =>
  Number(activePengiriman.value?.receivable?.remaining_amount ?? 0)
);

const titipRemainingAmount = computed(() =>
  Number(activeTitip.value?.receivable?.remaining_amount ?? 0)
);

const onSubmitAntar = async () => {
  await submitPemenuhan();
  if (!dialogPemenuhan.value) {
    await onGetTransactionByDate();
  }
};

const onSubmitAmbil = async () => {
  await submitPengambilan();
  if (!dialogPengambilan.value) {
    await onGetTransactionByDate();
  }
};

const voidPaidAmount = computed(() =>
  Number(voidTarget.value?.receivable?.paid_amount ?? voidTarget.value?.paid_amount ?? 0)
);

const onSubmitVoid = async () => {
  try {
    await submitVoid();
    closeVoidDialog();
    voidSnackbarSuccess.value = true;
    await onGetTransactionByDate();
    await fetchOustandingTransaction();
  } catch (e) {
    validationError(e);
  }
};

// Watchers & lifecycle
watch(
  transactionWarnings,
  (warnings) => {
    warningShow.value = Array.isArray(warnings) && warnings.length > 0;
  },
  { deep: true }
);

watch(
  mItemsGasIsi,
  (newItems) => {
    if (newItems && newItems.length > 0 && !transactionData.item_id) {
      transactionData.item_id = Number(newItems[0].id);
    }
  },
  { immediate: true }
);

watch(
  activePaymentMethods,
  (methods) => {
    if (!methods.length) return;
    const defaultMethod = methods.find((method) => method.code === 'CASH') ?? methods[0];

    if (!transactionData.payment_method_id) {
      transactionData.payment_method_id = defaultMethod.id;
    }
    if (DialogUpdate.value && !transactionUpdate.payment_method_id) {
      transactionUpdate.payment_method_id = defaultMethod.id;
    }
  },
  { immediate: true }
);

watch(
  () => transactionData.payment_method,
  (newVal) => {
    if (newVal === 'CASH') {
      transactionData.paid_amount = calculatedTotal.value;
    }
  }
);

watch(
  () => transactionUpdate.payment_method,
  (newVal) => {
    if (newVal === 'CASH') {
      transactionUpdate.paid_amount = calculatedUpdateTotal.value;
    }
  }
);

const onPayInFullUpdate = () => {
  transactionUpdate.payment_method = 'CASH';
  transactionUpdate.paid_amount = calculatedUpdateTotal.value;
};

const onPayInFullCreate = () => {
  transactionData.payment_method = 'CASH';
  transactionData.paid_amount = calculatedTotal.value;
};

const onCreateTransaction = async () => {
  try {
    const isUpdate = editedIndex.value > -1;
    const postData = JSON.parse(
      JSON.stringify(isUpdate ? transactionUpdate : transactionData)
    );

    const calcTotal = (Number(postData.amount) || 0) * (Number(postData.quantity) || 0);
    postData.total = calcTotal;

    if (
      postData.payment_method === 'CASH' ||
      (postData.paid_amount !== null &&
        postData.paid_amount !== undefined &&
        Number(postData.paid_amount) >= calcTotal &&
        calcTotal > 0)
    ) {
      postData.payment_method = 'CASH';
      postData.paid_amount = calcTotal;
    }

    await createTransaction(postData);
    await onGetTransactionByDate();

    resetTransactionData();
    DialogUpdate.value = false;
  } catch (e) {
    validationError(e);
  }
};

const onGetTransactionByDate = async () => {
  try {
    const formattedDate = getDateOptions(pickDate.value ?? new Date());
    await getTransactionByDate();

    dateTitle.value = pickDate.value.toLocaleDateString('id-ID', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });

    fieldDisabled.value = getDateOptions(new Date()) === formattedDate;
  } catch (e) {
    validationError(e);
  }
};

const onLoadCustomerData = async () => {
  try {
    await loadCustomerData();
  } catch (e) {
    validationError(e);
  }
};

const onLoadMasterItemGasIsi = async () => {
  try {
    const data = await loadMitemGasIsi();
    const items = data && data.length > 0 ? data : mItemsGasIsi.value;
    if (items && items.length > 0) {
      transactionData.item_id = Number(items[0].id);
    }
  } catch (e) {
    validationError(e);
  }
};

const onLoadTopCustomerTransaction = async () => {
  try {
    await loadTopCustomerTransaction();
  } catch (e) {
    validationError(e);
  }
};

const onLoadPaymentMethods = async () => {
  try {
    await loadActivePaymentMethods();
  } catch (e) {
    validationError(e);
  }
};

onMounted(() => {
  onLoadCustomerData();
  onLoadTopCustomerTransaction();
  onLoadMasterItemGasIsi();
  onLoadPaymentMethods();
  onGetTransactionByDate();
  fetchOustandingTransaction();
});
</script>

<style scoped>
.modern-layout-light {
  background-color: #f8fafc;
  min-height: 100vh;
}

.modern-layout-dark {
  background-color: #121214;
  min-height: 100vh;
}

.page-header-light {
  background: linear-gradient(135deg, #00bcd4 0%, #26c6da 100%);
  color: white;
}

.page-header-dark {
  background: linear-gradient(135deg, #00838f 0%, #0097a7 100%);
  color: white;
}

/* KPI Cards */
.kpi-card-light {
  background-color: #ffffff !important;
  border: 1px solid #e2e8f0 !important;
}

.kpi-card-dark {
  background-color: #1e1e24 !important;
  border: 1px solid rgba(255, 255, 255, 0.08) !important;
}

/* Form & List Cards */
.form-card-light,
.list-card-light,
.dialog-card-light {
  background-color: #ffffff !important;
  border: 1px solid #e2e8f0 !important;
}

.form-card-dark,
.list-card-dark,
.dialog-card-dark {
  background-color: #1e1e24 !important;
  border: 1px solid rgba(255, 255, 255, 0.08) !important;
}

.card-header-light {
  background-color: #00bcd4 !important;
  color: white !important;
  border-top-left-radius: 24px;
  border-top-right-radius: 24px;
}

.card-header-dark {
  background-color: #00838f !important;
  color: white !important;
  border-top-left-radius: 24px;
  border-top-right-radius: 24px;
}

.dialog-header-light {
  background-color: #00bcd4 !important;
  color: white !important;
  font-size: 1.15rem;
  font-weight: 600;
  padding: 14px 20px;
}

.dialog-header-dark {
  background-color: #00838f !important;
  color: white !important;
  font-size: 1.15rem;
  font-weight: 600;
  padding: 14px 20px;
}

/* POS 2-Zone Divider & Checkout Box */
@media (min-width: 1280px) {
  .pos-divider-light {
    border-left: 1px solid #e2e8f0;
  }
  .pos-divider-dark {
    border-left: 1px solid rgba(255, 255, 255, 0.08);
  }
}

.checkout-box-light {
  background-color: #f0fdfa;
  border: 1px solid #99f6e4;
}

.checkout-box-dark {
  background-color: rgba(0, 188, 212, 0.08);
  border: 1px solid rgba(0, 188, 212, 0.28);
}

/* Partial Payment Box */
.partial-box--light {
  background-color: #fffbeb;
  border: 1px dashed #d97706;
}

.partial-box--dark {
  background-color: rgba(217, 119, 6, 0.08);
  border: 1px dashed rgba(217, 119, 6, 0.4);
}

/* Modern Table Light */
.modern-table-light :deep(.v-table__wrapper) {
  background-color: transparent !important;
}
.modern-table-light :deep(thead) {
  background-color: #f8fafc;
}
.modern-table-light :deep(th) {
  color: #475569 !important;
  font-weight: 600 !important;
  font-size: 0.78rem;
  text-transform: uppercase;
  letter-spacing: 0.4px;
  border-bottom: 1px solid #e2e8f0 !important;
  padding: 12px 14px !important;
}
.modern-table-light :deep(td) {
  color: #1e293b !important;
  padding: 10px 14px !important;
  border-bottom: 1px solid #f1f5f9 !important;
}
.modern-table-light :deep(tbody tr:hover td) {
  background-color: #f0fdfa !important;
}

/* Modern Table Dark */
.modern-table-dark :deep(.v-table__wrapper) {
  background-color: transparent !important;
}
.modern-table-dark :deep(thead) {
  background-color: rgba(255, 255, 255, 0.04);
}
.modern-table-dark :deep(th) {
  color: #cbd5e1 !important;
  font-weight: 600 !important;
  font-size: 0.78rem;
  text-transform: uppercase;
  letter-spacing: 0.4px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.08) !important;
  padding: 12px 14px !important;
}
.modern-table-dark :deep(td) {
  color: #f1f5f9 !important;
  padding: 10px 14px !important;
  border-bottom: 1px solid rgba(255, 255, 255, 0.05) !important;
}
.modern-table-dark :deep(tbody tr:hover td) {
  background-color: rgba(0, 188, 212, 0.12) !important;
}

.cursor-pointer {
  cursor: pointer;
}
</style>
