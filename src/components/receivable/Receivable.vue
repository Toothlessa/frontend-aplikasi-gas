<template>
  <div class="receivable-page" :class="{ 'receivable-page--dark': isDark }">
  <v-container fluid class="receivable-container px-4 px-md-6">
    <!-- ========== HEADER ========== -->
    <v-sheet class="page-header" elevation="3" rounded="xl">
        <v-row align="center" class="pa-4" no-gutters>
          <v-col cols="auto" class="mr-4">
            <v-avatar color="white" size="56" class="header-avatar">
              <v-icon icon="mdi-hand-coin-outline" color="indigo-darken-1" size="34" />
            </v-avatar>
          </v-col>

          <v-col>
            <h1 class="text-h5 font-weight-bold text-white">Monitoring Piutang (Receivables)</h1>
            <p class="text-body-2 text-white header-subtitle">
              Pantau dan kelola penagihan serta riwayat pembayaran piutang pelanggan
            </p>
          </v-col>

          <v-col cols="auto" class="d-none d-sm-flex align-center">
            <v-btn
              v-if="isAdmin"
              variant="flat"
              color="white"
              class="font-weight-medium text-indigo-darken-3 mr-2"
              prepend-icon="mdi-playlist-plus"
              rounded="lg"
              @click="openManualDialog"
            >
              Manual Invoice
            </v-btn>
            <v-btn
              variant="flat"
              color="white"
              class="font-weight-medium text-indigo-darken-3 mr-2"
              prepend-icon="mdi-refresh"
              :loading="loading || loadingSummary"
              rounded="lg"
              @click="refreshData"
            >
              Refresh Data
            </v-btn>
            <v-chip
              variant="flat"
              color="white"
              class="font-weight-medium text-indigo-darken-3"
              prepend-icon="mdi-receipt-text-outline"
            >
              {{ summary?.count_total || receivables.length }} Tagihan
            </v-chip>
          </v-col>
        </v-row>
      </v-sheet>

      <!-- ========== STAT SUMMARY CARDS ========== -->
      <v-row class="mt-4">
        <!-- Total Piutang -->
        <v-col cols="12" sm="6" md="3">
          <v-card class="stat-card" elevation="0" rounded="xl">
            <v-card-text class="pa-4">
              <div class="d-flex align-center justify-space-between mb-2">
                <span class="text-caption font-weight-medium stat-label">TOTAL PIUTANG</span>
                <v-avatar size="36" color="indigo-lighten-5" class="stat-icon-avatar">
                  <v-icon color="indigo" size="20">mdi-receipt-text-outline</v-icon>
                </v-avatar>
              </div>
              <div class="text-h6 font-weight-bold text-indigo">
                {{ formatPrice(summary?.total_receivable || 0) }}
              </div>
              <div class="text-caption stat-subtext mt-1">
                {{ summary?.count_total || 0 }} total faktur
              </div>
            </v-card-text>
          </v-card>
        </v-col>

        <!-- Total Terbayar -->
        <v-col cols="12" sm="6" md="3">
          <v-card class="stat-card" elevation="0" rounded="xl">
            <v-card-text class="pa-4">
              <div class="d-flex align-center justify-space-between mb-2">
                <span class="text-caption font-weight-medium stat-label">TOTAL TERBAYAR</span>
                <v-avatar size="36" color="teal-lighten-5" class="stat-icon-avatar">
                  <v-icon color="teal-darken-1" size="20">mdi-cash-check</v-icon>
                </v-avatar>
              </div>
              <div class="text-h6 font-weight-bold text-teal-darken-1">
                {{ formatPrice(summary?.total_paid || 0) }}
              </div>
              <div class="text-caption stat-subtext mt-1">
                {{ summary?.count_paid || 0 }} faktur lunas
              </div>
            </v-card-text>
          </v-card>
        </v-col>

        <!-- Sisa Piutang (Outstanding) -->
        <v-col cols="12" sm="6" md="3">
          <v-card class="stat-card" elevation="0" rounded="xl">
            <v-card-text class="pa-4">
              <div class="d-flex align-center justify-space-between mb-2">
                <span class="text-caption font-weight-medium stat-label">SISA OUTSTANDING</span>
                <v-avatar size="36" color="red-lighten-5" class="stat-icon-avatar">
                  <v-icon color="red-darken-1" size="20">mdi-clock-alert-outline</v-icon>
                </v-avatar>
              </div>
              <div class="text-h6 font-weight-bold text-red-darken-1">
                {{ formatPrice(summary?.total_outstanding || 0) }}
              </div>
              <div class="text-caption stat-subtext mt-1">
                {{ (summary?.count_unpaid || 0) + (summary?.count_partial || 0) }} faktur belum lunas
              </div>
            </v-card-text>
          </v-card>
        </v-col>

        <!-- Status Breakdown Card -->
        <v-col cols="12" sm="6" md="3">
          <v-card class="stat-card" elevation="0" rounded="xl">
            <v-card-text class="pa-4">
              <div class="text-caption font-weight-medium stat-label mb-2">STATUS FAKTUR</div>
              <div class="d-flex align-center justify-space-between mt-1">
                <div class="text-center flex-grow-1">
                  <v-chip size="x-small" color="red" variant="tonal" class="font-weight-bold">
                    {{ summary?.count_unpaid || 0 }}
                  </v-chip>
                  <div class="text-caption stat-subtext mt-1">Belum</div>
                </div>
                <v-divider vertical class="mx-1" />
                <div class="text-center flex-grow-1">
                  <v-chip size="x-small" color="amber-darken-3" variant="tonal" class="font-weight-bold">
                    {{ summary?.count_partial || 0 }}
                  </v-chip>
                  <div class="text-caption stat-subtext mt-1">Cicil</div>
                </div>
                <v-divider vertical class="mx-1" />
                <div class="text-center flex-grow-1">
                  <v-chip size="x-small" color="teal" variant="tonal" class="font-weight-bold">
                    {{ summary?.count_paid || 0 }}
                  </v-chip>
                  <div class="text-caption stat-subtext mt-1">Lunas</div>
                </div>
              </div>
            </v-card-text>
          </v-card>
        </v-col>
      </v-row>

      <!-- ========== MAIN DATA SECTION ========== -->
      <v-card class="section-card mt-6" elevation="0" rounded="xl">
        <v-card-title class="section-title">
          <div class="d-flex align-center">
            <v-icon start :color="accentColor">mdi-format-list-bulleted</v-icon>
            <span>Daftar Tagihan Piutang</span>
          </div>
          <v-spacer />
          <div class="text-caption font-weight-regular" :class="isDark ? 'text-grey' : 'text-grey-darken-1'">
            Menampilkan {{ filteredReceivables.length }} dari {{ receivables.length }} tagihan
          </div>
        </v-card-title>
        <v-divider class="section-divider" />

        <!-- Filter Controls -->
        <div class="pa-4 pa-sm-6 pb-2">
          <v-row align="center">
            <!-- Search -->
            <v-col cols="12" md="5">
              <v-text-field
                v-model="searchQuery"
                placeholder="Cari nomor invoice, customer, atau NIK..."
                prepend-inner-icon="mdi-magnify"
                variant="filled"
                rounded="lg"
                density="comfortable"
                hide-details
                clearable
              />
            </v-col>

            <!-- Customer Filter -->
            <v-col cols="12" sm="6" md="4">
              <v-autocomplete
                v-model="selectedCustomerId"
                :items="customerOptions"
                item-title="customer_name"
                item-value="id"
                label="Filter Customer"
                variant="filled"
                rounded="lg"
                density="comfortable"
                prepend-inner-icon="mdi-account-outline"
                hide-details
                clearable
              >
                <template #item="{ props, item }">
                  <v-list-item v-bind="props" :title="item.raw.customer_name" :subtitle="item.raw.nik ? `NIK: ${item.raw.nik}` : undefined" />
                </template>
              </v-autocomplete>
            </v-col>

            <!-- Quick Status Filter Toggle -->
            <v-col cols="12" sm="6" md="3">
              <v-select
                v-model="statusFilter"
                :items="statusFilterOptions"
                item-title="text"
                item-value="value"
                label="Status Pembayaran"
                variant="filled"
                rounded="lg"
                density="comfortable"
                prepend-inner-icon="mdi-filter-variant"
                hide-details
              />
            </v-col>
          </v-row>

          <!-- Status Tabs -->
          <v-tabs
            v-model="statusFilter"
            color="indigo"
            align-tabs="start"
            class="mt-4 filter-tabs"
            density="compact"
          >
            <v-tab value="ALL">
              <v-icon start size="18">mdi-all-inclusive</v-icon>
              Semua ({{ receivables.length }})
            </v-tab>
            <v-tab value="OUTSTANDING">
              <v-icon start size="18" color="red">mdi-alert-circle-outline</v-icon>
              Belum Lunas ({{ (summary?.count_unpaid || 0) + (summary?.count_partial || 0) }})
            </v-tab>
            <v-tab value="UNPAID">
              <v-icon start size="18" color="red-darken-1">mdi-clock-alert-outline</v-icon>
              Belum Bayar ({{ summary?.count_unpaid || 0 }})
            </v-tab>
            <v-tab value="PARTIAL">
              <v-icon start size="18" color="amber-darken-2">mdi-progress-clock</v-icon>
              Sebagian ({{ summary?.count_partial || 0 }})
            </v-tab>
            <v-tab value="PAID">
              <v-icon start size="18" color="teal">mdi-check-circle-outline</v-icon>
              Lunas ({{ summary?.count_paid || 0 }})
            </v-tab>
          </v-tabs>
        </div>

        <v-divider class="section-divider" />

        <!-- Table -->
        <v-card-text class="pa-0">
          <v-data-table
            :headers="headerReceivable"
            :items="filteredReceivables"
            :loading="loading"
            class="receivable-table"
            hover
          >
            <!-- Invoice Number -->
            <template #[`item.invoice_number`]="{ item }">
              <div class="d-flex align-center">
                <v-icon size="18" color="indigo" class="mr-2">mdi-receipt</v-icon>
                <div>
                  <div class="font-weight-bold text-subtitle-2">{{ item.invoice_number }}</div>
                  <div class="text-caption text-grey" v-if="item.created_at">
                    {{ formatDate(item.created_at) }}
                  </div>
                </div>
              </div>
            </template>

            <!-- TRX Number -->
            <template #[`item.trx_number`]="{ item }">
              <span v-if="item.trx_number" class="font-weight-medium text-mono">
                {{ item.trx_number }}
              </span>
              <span v-else class="text-medium-emphasis">-</span>
            </template>

            <!-- Customer -->
            <template #[`item.customer`]="{ item }">
              <div>
                <div class="font-weight-medium text-subtitle-2">
                  {{ item.customer?.customer_name || 'Pelanggan Umum' }}
                </div>
                <div class="text-caption text-grey" v-if="item.customer?.nik">
                  NIK: {{ item.customer.nik }}
                </div>
              </div>
            </template>

            <!-- Total Amount -->
            <template #[`item.total_amount`]="{ item }">
              <span class="font-weight-medium">{{ formatPrice(item.total_amount) }}</span>
            </template>

            <!-- Paid Amount -->
            <template #[`item.paid_amount`]="{ item }">
              <span class="text-teal-darken-1 font-weight-medium">{{ formatPrice(item.paid_amount) }}</span>
            </template>

            <!-- Remaining Amount -->
            <template #[`item.remaining_amount`]="{ item }">
              <span
                class="font-weight-bold"
                :class="item.remaining_amount > 0 ? 'text-red-darken-1' : 'text-teal-darken-1'"
              >
                {{ formatPrice(item.remaining_amount) }}
              </span>
            </template>

            <!-- Progress Bar -->
            <template #[`item.progress`]="{ item }">
              <div style="min-width: 100px;">
                <div class="d-flex justify-space-between text-caption mb-1">
                  <span>{{ calcProgress(item) }}%</span>
                </div>
                <v-progress-linear
                  :model-value="calcProgress(item)"
                  :color="calcProgress(item) >= 100 ? 'teal' : (calcProgress(item) > 0 ? 'amber-darken-2' : 'red-darken-1')"
                  height="6"
                  rounded
                />
              </div>
            </template>

            <!-- Status -->
            <template #[`item.status`]="{ item }">
              <v-chip
                size="small"
                :color="getStatusColor(item.status)"
                variant="tonal"
                class="font-weight-medium"
              >
                <v-icon start size="14">{{ getStatusIcon(item.status) }}</v-icon>
                {{ getStatusText(item.status) }}
              </v-chip>
            </template>

            <!-- Actions -->
            <template #[`item.actions`]="{ item }">
              <div class="d-flex align-center justify-center">
                <!-- Detail Button -->
                <v-tooltip text="Lihat Rincian & Riwayat" location="top">
                  <template #activator="{ props }">
                    <v-btn
                      v-bind="props"
                      icon="mdi-information-outline"
                      size="small"
                      variant="text"
                      :color="accentColor"
                      @click="openDetail(item)"
                    />
                  </template>
                </v-tooltip>

                <!-- Payment Button -->
                <v-tooltip
                  v-if="!isVoidReceivable(item) && item.remaining_amount > 0"
                  text="Catat Pembayaran / Cicilan"
                  location="top"
                >
                  <template #activator="{ props }">
                    <v-btn
                      v-bind="props"
                      icon="mdi-cash-plus"
                      size="small"
                      variant="tonal"
                      color="teal"
                      class="ml-1"
                      @click="openPayment(item)"
                    />
                  </template>
                </v-tooltip>

                <!-- Void Button -->
                <v-tooltip
                  v-if="canVoidReceivable(item)"
                  text="Void Piutang & Transaksi"
                  location="top"
                >
                  <template #activator="{ props }">
                    <v-btn
                      v-bind="props"
                      icon="mdi-cancel"
                      size="small"
                      variant="text"
                      color="error"
                      class="ml-1"
                      @click="openVoidDialog(item)"
                    />
                  </template>
                </v-tooltip>

                <span
                  v-if="isVoidReceivable(item)"
                  class="text-caption text-medium-emphasis ml-1"
                >
                  -
                </span>
              </div>
            </template>

            <!-- Empty State -->
            <template #no-data>
              <div class="py-8 text-center text-grey">
                <v-icon size="48" color="grey-lighten-1" class="mb-2">mdi-receipt-text-outline</v-icon>
                <div class="text-subtitle-1 font-weight-medium">Belum ada data piutang</div>
                <div class="text-caption">Transaksi yang dibayar tempo / cicilan akan otomatis muncul di sini.</div>
              </div>
            </template>
          </v-data-table>
        </v-card-text>
      </v-card>

      <!-- ========== DIALOG: DETAIL & RIWAYAT PEMBAYARAN ========== -->
      <v-dialog v-model="dialogDetail" max-width="750px" scrollable>
        <v-card class="surface-card detail-dialog" :class="{ 'is-dark': isDark }" rounded="xl" elevation="0">
          <div class="dialog-header">
            <v-icon start size="24">mdi-receipt-text-check-outline</v-icon>
            <div>
              <div class="text-h6 font-weight-bold">
                Detail Piutang: {{ activeReceivable?.invoice_number }}
              </div>
              <div class="text-caption text-white-50">
                Informasi tagihan, transaksi, dan histori pembayaran
              </div>
            </div>
            <v-spacer />
            <v-btn icon="mdi-close" variant="text" color="white" density="comfortable" @click="dialogDetail = false" />
          </div>

          <v-card-text class="pa-6" v-if="activeReceivable">
            <!-- Customer & Status Summary Card -->
            <v-card variant="outlined" rounded="lg" class="pa-4 mb-4" :style="{ borderColor: isDark ? 'rgba(255,255,255,0.1)' : '#e2e8f0' }">
              <v-row>
                <v-col cols="12" sm="6">
                  <div class="text-caption text-grey">Informasi Customer</div>
                  <div class="text-subtitle-1 font-weight-bold text-indigo">
                    {{ activeReceivable.customer?.customer_name || 'Pelanggan Umum' }}
                  </div>
                  <div class="text-caption mt-1" v-if="activeReceivable.customer?.nik">
                    <strong>NIK:</strong> {{ activeReceivable.customer.nik }}
                  </div>
                  <div class="text-caption" v-if="activeReceivable.customer?.phone">
                    <strong>Telepon:</strong> {{ activeReceivable.customer.phone }}
                  </div>
                  <div class="text-caption" v-if="activeReceivable.customer?.address">
                    <strong>Alamat:</strong> {{ activeReceivable.customer.address }}
                  </div>
                </v-col>

                <v-col cols="12" sm="6" class="text-sm-right">
                  <div class="text-caption text-grey">Status Pembayaran</div>
                  <v-chip
                    size="small"
                    :color="getStatusColor(activeReceivable.status)"
                    variant="tonal"
                    class="font-weight-bold mt-1"
                  >
                    <v-icon start size="14">{{ getStatusIcon(activeReceivable.status) }}</v-icon>
                    {{ getStatusText(activeReceivable.status) }}
                  </v-chip>
                  <div class="text-caption mt-2">
                    <strong>Total Tagihan:</strong> {{ formatPrice(activeReceivable.total_amount) }}
                  </div>
                  <div class="text-caption text-teal-darken-1">
                    <strong>Sudah Terbayar:</strong> {{ formatPrice(activeReceivable.paid_amount) }}
                  </div>
                  <div class="text-subtitle-2 font-weight-bold text-red-darken-1 mt-1">
                    <strong>Sisa Tagihan:</strong> {{ formatPrice(activeReceivable.remaining_amount) }}
                  </div>
                </v-col>
              </v-row>
            </v-card>

            <!-- Items Transaksi Section -->
            <div class="mb-5" v-if="itemDetails.length > 0">
              <div class="d-flex align-center mb-2">
                <v-icon size="18" color="indigo" class="mr-2">mdi-basket-outline</v-icon>
                <span class="text-subtitle-2 font-weight-bold">Item Pembelian</span>
              </div>
              <v-table density="compact" class="rounded-lg border">
                <thead>
                  <tr>
                    <th class="text-left">Item</th>
                    <th class="text-center">Qty</th>
                    <th class="text-right">Harga</th>
                    <th class="text-right">Subtotal</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="(it, idx) in itemDetails" :key="idx">
                    <td>{{ it.master_item?.item_name || it.item_name || `Item #${it.item_id}` }}</td>
                    <td class="text-center">{{ it.quantity }}</td>
                    <td class="text-right">{{ formatPrice(it.price || it.amount || 0) }}</td>
                    <td class="text-right font-weight-medium">
                      {{ formatPrice(it.total_price || ((it.price || it.amount || 0) * it.quantity)) }}
                    </td>
                  </tr>
                </tbody>
              </v-table>
            </div>

            <!-- Histori Pembayaran Section -->
            <div>
              <div class="d-flex align-center justify-space-between mb-2">
                <div class="d-flex align-center">
                  <v-icon size="18" color="teal" class="mr-2">mdi-history</v-icon>
                  <span class="text-subtitle-2 font-weight-bold">Riwayat Pembayaran</span>
                </div>
                <v-btn
                  v-if="activeReceivable.remaining_amount > 0"
                  size="small"
                  color="teal"
                  variant="tonal"
                  prepend-icon="mdi-cash-plus"
                  rounded="lg"
                  @click="openPayment(activeReceivable)"
                >
                  Bayar Cicilan
                </v-btn>
              </div>

              <v-table density="compact" class="rounded-lg border" v-if="paymentHistory.length > 0">
                <thead>
                  <tr>
                    <th class="text-left">Tanggal</th>
                    <th class="text-center">Metode</th>
                    <th class="text-left">Keterangan</th>
                    <th class="text-right">Nominal</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="(pay, idx) in paymentHistory" :key="idx">
                    <td>{{ pay.created_at || pay.payment_date || '-' }}</td>
                    <td class="text-center">
                      <v-chip size="x-small" color="indigo" variant="outlined">{{ pay.payment_method }}</v-chip>
                    </td>
                    <td>{{ pay.description || '-' }}</td>
                    <td class="text-right font-weight-bold text-teal-darken-1">
                      {{ formatPrice(pay.amount) }}
                    </td>
                  </tr>
                </tbody>
              </v-table>

              <div v-else class="text-caption text-grey py-3 text-center border rounded-lg">
                Belum ada pembayaran yang tercatat pada tagihan ini.
              </div>
            </div>
          </v-card-text>

          <v-divider />
          <v-card-actions class="pa-4">
            <v-spacer />
            <v-btn variant="text" rounded="lg" @click="dialogDetail = false">Tutup</v-btn>
            <v-btn
              v-if="activeReceivable && activeReceivable.remaining_amount > 0"
              color="teal-darken-1"
              variant="elevated"
              class="text-white"
              rounded="lg"
              prepend-icon="mdi-cash-plus"
              @click="openPayment(activeReceivable)"
            >
              Bayar Sekarang
            </v-btn>
          </v-card-actions>
        </v-card>
      </v-dialog>

      <!-- ========== DIALOG: VOID PIUTANG ========== -->
      <v-dialog v-model="dialogVoid" max-width="520px" persistent>
        <v-card class="surface-card detail-dialog" :class="{ 'is-dark': isDark }" rounded="xl" elevation="0">
          <div class="dialog-header bg-error">
            <v-icon start size="22">mdi-cancel</v-icon>
            <div>
              <div class="text-h6 font-weight-bold">Void Piutang</div>
              <div class="text-caption text-white-50">Batalkan piutang beserta dokumen terkait</div>
            </div>
          </div>

          <v-card-text class="pa-5">
            <v-alert
              v-if="isVoidFromTransaction"
              type="warning"
              variant="tonal"
              density="compact"
              rounded="lg"
              class="mb-3"
            >
              Piutang <strong>{{ voidTarget?.invoice_number }}</strong>
              (transaksi <strong>{{ voidTarget?.trx_number || '-' }}</strong>)
              akan di-void. Transaksi induk, sisa pengiriman, dan sisa titip tabung terkait
              akan otomatis dibatalkan. <strong>Stok gudang tidak berubah otomatis</strong>;
              lakukan Stock Adjustment manual bila diperlukan.
            </v-alert>
            <v-alert
              v-else
              type="warning"
              variant="tonal"
              density="compact"
              rounded="lg"
              class="mb-3"
            >
              Piutang manual <strong>{{ voidTarget?.invoice_number }}</strong> akan di-void.
              Hanya piutang manual ini yang dibatalkan;
              <strong>transaksi penjualan dan stok gudang tidak berubah</strong>.
            </v-alert>

            <v-alert
              v-if="voidPaidAmount > 0"
              type="error"
              variant="tonal"
              density="compact"
              rounded="lg"
              class="mb-3"
            >
              Tagihan ini sudah memiliki pembayaran masuk sebesar
              <strong>{{ formatPrice(voidPaidAmount) }}</strong>. Setelah di-void, lakukan
              pengembalian dana (refund) atau penyesuaian kas secara manual.
            </v-alert>

            <v-textarea
              v-model="voidReason"
              label="Alasan void (opsional)"
              placeholder="Misal: piutang salah input, transaksi batal, dll."
              rows="2"
              variant="outlined"
              density="comfortable"
              rounded="lg"
              hide-details
            />
          </v-card-text>

          <v-divider />
          <v-card-actions class="pa-4">
            <v-spacer />
            <v-btn variant="text" rounded="lg" :disabled="loadingVoid" @click="closeVoidDialog">
              Batal
            </v-btn>
            <v-btn
              color="error"
              variant="flat"
              class="text-white font-weight-bold"
              rounded="lg"
              prepend-icon="mdi-cancel"
              :loading="loadingVoid"
              @click="onSubmitVoid"
            >
              Void Piutang
            </v-btn>
          </v-card-actions>
        </v-card>
      </v-dialog>

      <!-- ========== DIALOG: CATAT PEMBAYARAN ========== -->
      <v-dialog v-model="dialogPayment" max-width="500px" persistent>
        <v-card class="surface-card detail-dialog" :class="{ 'is-dark': isDark }" rounded="xl" elevation="0">
          <div class="dialog-header">
            <v-icon start size="22">mdi-cash-register</v-icon>
            <span class="text-h6 font-weight-bold">Catat Pembayaran Piutang</span>
          </div>

          <v-card-text class="pt-6">
            <!-- Summary Box -->
            <div class="pa-3 rounded-lg mb-4" :style="{ backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : '#f1f5f9' }">
              <div class="d-flex justify-space-between text-caption mb-1">
                <span>Faktur:</span>
                <strong>{{ activeReceivable?.invoice_number }}</strong>
              </div>
              <div class="d-flex justify-space-between text-caption mb-1">
                <span>Customer:</span>
                <strong>{{ activeReceivable?.customer?.customer_name }}</strong>
              </div>
              <div class="d-flex justify-space-between text-caption font-weight-bold">
                <span>Sisa Tagihan:</span>
                <span class="text-red-darken-1">{{ formatPrice(activeReceivable?.remaining_amount || 0) }}</span>
              </div>
            </div>

            <!-- Amount Input -->
            <div class="d-flex align-center justify-space-between mb-1">
              <label class="text-caption font-weight-medium">Nominal Pembayaran</label>
              <v-btn
                variant="text"
                size="x-small"
                color="teal"
                density="compact"
                @click="paymentForm.amount = activeReceivable?.remaining_amount || 0"
              >
                Bayar Lunas
              </v-btn>
            </div>
            <v-text-field
              v-model.number="paymentForm.amount"
              type="number"
              variant="filled"
              rounded="lg"
              prepend-inner-icon="mdi-currency-usd"
              min="1"
              :max="activeReceivable?.remaining_amount"
              required
              class="mb-3"
            />

            <!-- Payment Method -->
            <v-select
              v-model="paymentForm.payment_method_id"
              :items="paymentMethodOptions"
              item-title="title"
              item-value="value"
              label="Metode Pembayaran"
              variant="filled"
              rounded="lg"
              prepend-inner-icon="mdi-credit-card-outline"
              class="mb-3"
            />

            <!-- Description / Notes -->
            <v-textarea
              v-model="paymentForm.description"
              label="Keterangan / Catatan (Opsional)"
              variant="filled"
              rounded="lg"
              rows="2"
              prepend-inner-icon="mdi-note-text-outline"
              placeholder="Contoh: Cicilan ke-1, transfer BCA"
            />
          </v-card-text>

          <v-divider />
          <v-card-actions class="pa-4">
            <v-spacer />
            <v-btn variant="text" rounded="lg" @click="dialogPayment = false">Batal</v-btn>
            <v-btn
              class="primary-btn"
              rounded="lg"
              prepend-icon="mdi-content-save-outline"
              :loading="loadingPayment"
              :disabled="!paymentForm.amount || paymentForm.amount <= 0"
              @click="onConfirmPayment"
            >
              Simpan Pembayaran
            </v-btn>
          </v-card-actions>
        </v-card>
      </v-dialog>

      <!-- ========== DIALOG: INPUT PIUTANG MANUAL / SALDO AWAL ========== -->
      <DialogManualReceivable
        :dialog="dialogManual"
        :loading="loadingCreate"
        :form="manualForm"
        :customers="customerOptions"
        :payment-methods="activePaymentMethods"
        :master-items="masterItemOptions"
        @close="closeManualDialog"
        @submit="onSubmitManual"
      />

      <!-- Feedback Snackbars -->
      <SnackbarError v-model="validationShowError" :messages="validationErrorMessages" :timeout="2500" />
      <SnackbarSuccess v-model="hasSaved" message="Pembayaran piutang berhasil dicatat!" :timeout="2500" />
      <SnackbarSuccess v-model="hasCreated" message="Piutang manual berhasil disimpan!" :timeout="3000" />
      <SnackbarSuccess
        v-model="hasVoided"
        message="Transaksi dan piutang berhasil di-void. Silakan lakukan Stock Adjustment manual bila diperlukan."
        :timeout="5000"
      />
    </v-container>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, watch } from 'vue';
import { useTheme } from 'vuetify';
import { useGlobal } from '@/composables/useGlobal';
import { useReceivable } from '@/composables/useReceivable';
import { useCustomer } from '@/composables/useCustomer';
import { usePaymentMethod } from '@/composables/usePaymentMethod';
import { useMasterItem } from '@/composables/useMasterItem';
import { useAuth } from '@/composables/useAuth';
import { SnackbarError, SnackbarSuccess } from '@/components/globalComponent';
import DialogManualReceivable from '@/components/receivable/DialogManualReceivable.vue';

/* ------------------------------------------------------*
 * THEME & ACCENTS                                       *
 * ----------------------------------------------------- */
const theme = useTheme();
const isDark = computed(() => theme.global.current.value.dark);
const accentColor = computed(() => (isDark.value ? 'indigo-accent-1' : 'indigo-darken-1'));

/* ------------------------------------------------------*
 * COMPOSABLES                                           *
 * ----------------------------------------------------- */
const {
  formatPrice,
  validationErrorMessages,
  validationShowError,
  validationError,
} = useGlobal();

const {
  searchQuery,
  statusFilter,
  selectedCustomerId,
  dialogDetail,
  dialogPayment,
  dialogVoid,
  dialogManual,
  voidTarget,
  voidReason,
  paymentForm,
  manualForm,
  activeReceivable,
  receivables,
  summary,
  filteredReceivables,
  headerReceivable,
  loading,
  loadingSummary,
  loadingPayment,
  loadingVoid,
  loadingCreate,
  hasSaved,
  hasVoided,
  hasCreated,
  getStatusColor,
  getStatusText,
  getStatusIcon,
  calcProgress,
  fetchReceivables,
  fetchSummary,
  openDetail,
  openPayment,
  submitPayment,
  openVoidDialog,
  closeVoidDialog,
  submitVoid,
  openManualDialog,
  closeManualDialog,
  submitManual,
} = useReceivable();

const { isAdmin } = useAuth();

const { customers, loadCustomerData } = useCustomer();
const { activePaymentMethods, loadActivePaymentMethods } = usePaymentMethod();
const { mItems, loadMasterItem } = useMasterItem();

/* ------------------------------------------------------*
 * SELECT & FILTER OPTIONS                               *
 * ----------------------------------------------------- */
const statusFilterOptions = [
  { text: 'Semua Status', value: 'ALL' },
  { text: 'Belum Lunas (Outstanding)', value: 'OUTSTANDING' },
  { text: 'Belum Bayar (Unpaid)', value: 'UNPAID' },
  { text: 'Sebagian (Partial)', value: 'PARTIAL' },
  { text: 'Lunas (Paid)', value: 'PAID' },
];

const paymentMethodOptions = computed(() =>
  activePaymentMethods.value.map((method) => ({
    title: `${method.name} (${method.code})`,
    value: method.id,
  }))
);

watch(
  () => paymentForm.payment_method_id,
  (paymentMethodId) => {
    const method = activePaymentMethods.value.find(
      (item) => item.id === paymentMethodId
    );
    if (method) {
      paymentForm.payment_method = method.code;
    }
  }
);

watch(
  activePaymentMethods,
  (methods) => {
    if (!methods.length || paymentForm.payment_method_id) return;

    const defaultMethod =
      methods.find((method) => method.code === 'CASH') ?? methods[0];
    paymentForm.payment_method_id = defaultMethod.id;
    paymentForm.payment_method = defaultMethod.code;
  },
  { immediate: true }
);

const customerOptions = computed(() => {
  return customers.value.map((c) => ({
    id: c.id,
    customer_name: c.customer_name,
    nik: c.nik,
  }));
});

const masterItemOptions = computed(() =>
  mItems.value.map((item) => ({
    id: item.id,
    item_name: item.item_name,
    item_code: item.item_code,
    selling_price: item.selling_price,
  }))
);

const itemDetails = computed(() => {
  if (!activeReceivable.value) return [];
  return activeReceivable.value.items || activeReceivable.value.receivable_items || [];
});

const paymentHistory = computed(() => {
  if (!activeReceivable.value) return [];
  return activeReceivable.value.payments || activeReceivable.value.receivable_payment || [];
});

const isVoidReceivable = (item?: { status?: string } | null) =>
  String(item?.status || '').toUpperCase() === 'VOID';

const canVoidReceivable = (item: { status?: string; remaining_amount?: number }) => {
  const status = String(item.status || '').toUpperCase();
  return isAdmin.value && status !== 'PAID' && status !== 'VOID';
};

const isVoidFromTransaction = computed(
  () => String(voidTarget.value?.source_type || '').toLowerCase() === 'transaction'
);

const voidPaidAmount = computed(() => {
  const target = voidTarget.value;
  if (!target) return 0;
  return Number(target.paid_amount || 0);
});

/* ------------------------------------------------------*
 * HELPERS                                               *
 * ----------------------------------------------------- */
const formatDate = (dateStr: string) => {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return dateStr;
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(d);
};

const runSafely = async (action: () => Promise<unknown>) => {
  try {
    await action();
  } catch (e) {
    validationError(e);
  }
};

/* ------------------------------------------------------*
 * ACTIONS                                               *
 * ----------------------------------------------------- */
const refreshData = () => {
  runSafely(fetchReceivables);
  runSafely(fetchSummary);
};

const onConfirmPayment = () =>
  runSafely(async () => {
    await submitPayment();
  });

const onSubmitVoid = () =>
  runSafely(async () => {
    await submitVoid();
    closeVoidDialog();
  });

// Di src/components/receivable/Receivable.vue
const onSubmitManual = (payload: Parameters<typeof submitManual>[0]) =>
  runSafely(async () => {
    await submitManual(payload);
  });

/* ------------------------------------------------------*
 * LIFECYCLE                                             *
 * ----------------------------------------------------- */
onMounted(() => {
  refreshData();
  runSafely(loadCustomerData);
  runSafely(loadActivePaymentMethods);
  runSafely(loadMasterItem);
});
</script>

<style scoped>
/* ======================================================
 * THEME TOKENS
 * ====================================================== */
.receivable-page,
.detail-dialog {
  --accent-from: #4f46e5;
  --accent-to: #9333ea;
  --header-from: #4f46e5;
  --header-to: #9333ea;

  --page-bg: #f6f7ff;
  --card-bg: #ffffff;
  --card-border: #e2e8f0;
  --card-shadow: 0 4px 16px rgba(0, 0, 0, 0.04);
  --card-shadow-hover: 0 8px 24px rgba(0, 0, 0, 0.08);

  --title-color: #334155;
  --label-color: #64748b;
  --field-bg: rgba(0, 0, 0, 0.04);
  --th-bg: #f8fafc;
  --th-color: #475569;
  --td-color: #1e293b;
  --row-border: #f1f5f9;
  --row-hover: #eef2ff;

  background-color: var(--page-bg);
  min-height: 100vh;
}

.receivable-page--dark,
.detail-dialog.is-dark {
  --accent-from: #6366f1;
  --accent-to: #a855f7;
  --header-from: #3730a3;
  --header-to: #6b21a8;

  --page-bg: #121214;
  --card-bg: #1e1e24;
  --card-border: rgba(255, 255, 255, 0.08);
  --card-shadow: 0 4px 20px rgba(0, 0, 0, 0.25);
  --card-shadow-hover: 0 8px 24px rgba(0, 0, 0, 0.35);

  --title-color: #ffffff;
  --label-color: #94a3b8;
  --field-bg: rgba(255, 255, 255, 0.06);
  --th-bg: rgba(255, 255, 255, 0.04);
  --th-color: #cbd5e1;
  --td-color: #f1f5f9;
  --row-border: rgba(255, 255, 255, 0.05);
  --row-hover: rgba(129, 140, 248, 0.14);
}

.receivable-container {
  max-width: 100% !important;
  width: 100%;
}

/* ======================================================
 * HEADER
 * ====================================================== */
.page-header {
  background: linear-gradient(135deg, var(--header-from) 0%, var(--header-to) 100%);
  color: white;
  position: relative;
  overflow: hidden;
}

.page-header::after {
  content: '';
  position: absolute;
  top: -40%;
  right: -5%;
  width: 220px;
  height: 220px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.08);
  pointer-events: none;
}

.header-avatar {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.header-subtitle {
  opacity: 0.9;
  margin-top: 4px;
}

/* ======================================================
 * STAT CARDS
 * ====================================================== */
.stat-card {
  background-color: var(--card-bg) !important;
  border: 1px solid var(--card-border) !important;
  box-shadow: var(--card-shadow) !important;
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.stat-card:hover {
  transform: translateY(-2px);
  box-shadow: var(--card-shadow-hover) !important;
}

.stat-label {
  color: var(--label-color);
  letter-spacing: 0.5px;
}

.stat-subtext {
  color: var(--label-color);
}

.stat-icon-avatar {
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
}

/* ======================================================
 * SECTION CARD
 * ====================================================== */
.section-card {
  background-color: var(--card-bg) !important;
  border: 1px solid var(--card-border) !important;
  box-shadow: var(--card-shadow) !important;
}

.section-title {
  display: flex;
  align-items: center;
  padding: 18px 24px;
  font-size: 1.15rem;
  font-weight: 600;
  color: var(--title-color);
}

.section-divider {
  border-color: var(--card-border) !important;
  opacity: 1;
}

.filter-tabs :deep(.v-tab) {
  text-transform: none;
  font-weight: 500;
  letter-spacing: 0;
}

/* ======================================================
 * TABLE
 * ====================================================== */
.receivable-table {
  background: transparent !important;
}

.receivable-table :deep(.v-table__wrapper) {
  background-color: transparent !important;
}

.receivable-table :deep(thead) {
  background-color: var(--th-bg);
}

.receivable-table :deep(th) {
  padding: 12px 16px !important;
  color: var(--th-color) !important;
  font-size: 0.8rem;
  font-weight: 600 !important;
  letter-spacing: 0.5px;
  text-transform: uppercase;
  border-bottom: 1px solid var(--card-border) !important;
}

.receivable-table :deep(td) {
  padding: 12px 16px !important;
  color: var(--td-color) !important;
  border-bottom: 1px solid var(--row-border) !important;
}

.receivable-table :deep(tbody tr:hover td) {
  background-color: var(--row-hover) !important;
}

/* ======================================================
 * DIALOG STYLES
 * ====================================================== */
.surface-card {
  background-color: var(--card-bg) !important;
  border: 1px solid var(--card-border) !important;
  overflow: hidden;
}

.dialog-header {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 18px 24px;
  color: white;
  background: linear-gradient(135deg, var(--header-from) 0%, var(--header-to) 100%);
}

.primary-btn {
  background: linear-gradient(135deg, var(--accent-from), var(--accent-to)) !important;
  box-shadow: 0 6px 16px rgba(99, 102, 241, 0.35) !important;
  color: white !important;
  font-weight: 600;
  text-transform: none;
}
</style>

