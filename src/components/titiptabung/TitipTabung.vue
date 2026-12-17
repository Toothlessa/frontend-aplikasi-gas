<template>
  <div class="titip-tabung-page" :class="{ 'titip-tabung-page--dark': isDark }">
    <v-container class="titip-tabung-container">
      <!-- ========== HEADER ========== -->
      <v-sheet class="page-header" elevation="3" rounded="xl">
        <v-row align="center" class="pa-4" no-gutters>
          <v-col cols="auto" class="mr-4">
            <v-avatar color="white" size="56" class="header-avatar">
              <v-icon icon="mdi-gas-cylinder" color="cyan-darken-2" size="34" />
            </v-avatar>
          </v-col>

          <v-col>
            <h1 class="text-h5 font-weight-bold text-white">Titip Tabung Gas</h1>
            <p class="text-body-2 text-white header-subtitle">
              Kelola penitipan tabung gas pelanggan dan riwayat pengambilan parsial
            </p>
          </v-col>

          <v-col cols="12" sm="auto" class="d-flex align-center ga-2 mt-3 mt-sm-0">
            <v-btn
              variant="outlined"
              color="white"
              prepend-icon="mdi-refresh"
              :loading="loadingList || loadingRingkasan"
              rounded="lg"
              @click="refreshAll"
            >
              Muat Ulang
            </v-btn>
            <!-- <v-btn
              variant="flat"
              color="white"
              class="font-weight-bold text-cyan-darken-3"
              prepend-icon="mdi-plus"
              rounded="lg"
              @click="openCreateDialog"
            >
              Tambah Titip Tabung
            </v-btn> -->
          </v-col>
        </v-row>
      </v-sheet>

      <!-- ========== KARTU RINGKASAN ========== -->
      <v-card class="surface-card mt-4" elevation="0" rounded="xl">
        <v-card-title class="d-flex align-center justify-space-between px-4 pt-4 pb-2">
          <div class="d-flex align-center">
            <v-icon color="cyan-darken-1" class="mr-2">mdi-chart-box-outline</v-icon>
            <span class="text-subtitle-1 font-weight-bold">
              Tabung yang masih di toko (dititipkan + sebagian)
            </span>
          </div>
          <v-progress-circular
            v-if="loadingRingkasan"
            indeterminate
            size="20"
            width="2"
            color="cyan-darken-1"
          />
        </v-card-title>
        <v-card-text class="px-4 pb-4 pt-1">
          <div
            v-if="!loadingRingkasan && ringkasanList.length === 0"
            class="text-body-2 text-medium-emphasis py-2"
          >
            Saat ini tidak ada tabung aktif yang masih berada di toko.
          </div>
          <v-row v-else dense>
            <v-col
              v-for="row in ringkasanList"
              :key="row.item_id"
              cols="12"
              sm="6"
              md="4"
              lg="3"
            >
              <v-card variant="tonal" color="cyan-darken-1" rounded="lg" class="pa-3">
                <div class="d-flex align-center justify-space-between">
                  <div class="text-subtitle-2 font-weight-bold text-truncate">
                    {{ row.item_name }}
                  </div>
                  <v-chip v-if="row.item_code" size="x-small" variant="flat" color="cyan-darken-2">
                    {{ row.item_code }}
                  </v-chip>
                </div>
                <div class="mt-2">
                  <span class="text-h5 font-weight-bold">{{ row.total_sisa }}</span>
                  <span class="text-caption ml-1">tabung masih di toko</span>
                </div>
                <div class="d-flex align-center justify-space-between text-caption mt-1">
                  <span>dari {{ row.total_jumlah }} dititipkan</span>
                  <span class="font-weight-medium">{{ row.total_transaksi }} transaksi</span>
                </div>
              </v-card>
            </v-col>
          </v-row>
        </v-card-text>
      </v-card>

      <!-- ========== FILTER & PENCARIAN ========== -->
      <v-card class="surface-card mt-4" elevation="0" rounded="xl">
        <v-card-text class="pa-4">
          <v-row dense align="center">
            <v-col cols="12" sm="6" md="3">
              <v-text-field
                v-model="searchInput"
                label="Cari nama pelanggan"
                placeholder="Ketik nama pelanggan..."
                prepend-inner-icon="mdi-magnify"
                variant="outlined"
                density="compact"
                rounded="lg"
                clearable
                hide-details
              />
            </v-col>
            <v-col cols="12" sm="6" md="3">
              <v-select
                v-model="filters.status"
                :items="statusFilterOptions"
                item-title="title"
                item-value="value"
                label="Status"
                variant="outlined"
                density="compact"
                rounded="lg"
                hide-details
                @update:model-value="onFilterChange"
              />
            </v-col>
            <v-col cols="12" sm="6" md="2">
              <v-text-field
                v-model="filters.tanggal_dari"
                label="Dari Tanggal"
                type="date"
                variant="outlined"
                density="compact"
                rounded="lg"
                hide-details
                @update:model-value="onFilterChange"
              />
            </v-col>
            <v-col cols="12" sm="6" md="2">
              <v-text-field
                v-model="filters.tanggal_sampai"
                label="Sampai Tanggal"
                type="date"
                variant="outlined"
                density="compact"
                rounded="lg"
                hide-details
                @update:model-value="onFilterChange"
              />
            </v-col>
            <v-col cols="12" md="2" class="d-flex justify-end">
              <v-btn
                variant="tonal"
                color="secondary"
                prepend-icon="mdi-filter-off-outline"
                rounded="lg"
                block
                @click="onResetFilters"
              >
                Reset Filter
              </v-btn>
            </v-col>
          </v-row>
        </v-card-text>
      </v-card>

      <!-- ========== ERROR ALERT ========== -->
      <v-alert
        v-if="listError"
        type="error"
        variant="tonal"
        rounded="xl"
        class="mt-4"
      >
        <div class="d-flex flex-wrap align-center justify-space-between ga-2">
          <span>{{ listError }}</span>
          <v-btn
            color="error"
            variant="flat"
            size="small"
            prepend-icon="mdi-refresh"
            @click="fetchList"
          >
            Coba Lagi
          </v-btn>
        </div>
      </v-alert>

      <!-- ========== TABEL DATA SERVER-SIDE ========== -->
      <v-card class="surface-card mt-4" elevation="0" rounded="xl">
        <v-data-table-server
          v-model:items-per-page="perPage"
          v-model:page="page"
          :headers="tableHeaders"
          :items="items"
          :items-length="totalItems"
          :loading="loadingList"
          :items-per-page-options="[10, 15, 25, 50]"
          loading-text="Memuat data titip tabung..."
          no-data-text="Belum ada data titip tabung"
          class="titip-tabung-table"
          @update:options="onTableOptionsUpdate"
        >
          <template #[`item.customer`]="{ item }">
            <div class="font-weight-medium">
              {{ item.customer?.customer_name || '-' }}
            </div>
            <div v-if="item.customer?.phone" class="text-caption text-medium-emphasis">
              {{ item.customer.phone }}
            </div>
          </template>

          <template #[`item.item`]="{ item }">
            <span>{{ item.item?.item_name || '-' }}</span>
          </template>

          <template #[`item.diambil`]="{ item }">
            <div class="py-2" style="min-width: 140px;">
              <div class="d-flex justify-space-between text-caption mb-1">
                <span class="font-weight-bold">
                  {{ item.jumlah_diambil ?? 0 }} / {{ item.jumlah }}
                </span>
                <span class="text-medium-emphasis">
                  Sisa: <strong>{{ item.sisa ?? 0 }}</strong>
                </span>
              </div>
              <v-progress-linear
                :model-value="calcProgress(item)"
                :color="getTitipTabungStatusColor(item.status)"
                height="6"
                rounded
              />
            </div>
          </template>

          <template #[`item.tanggal_titip`]="{ item }">
            {{ formatTanggalDDMMYYYY(item.tanggal_titip) }}
          </template>

          <template #[`item.status`]="{ item }">
            <v-chip
              size="small"
              variant="tonal"
              :color="getTitipTabungStatusColor(item.status)"
              class="font-weight-medium"
            >
              <v-icon start size="14">{{ getTitipTabungStatusIcon(item.status) }}</v-icon>
              {{ getTitipTabungStatusLabel(item.status, item.status_label) }}
            </v-chip>
          </template>

          <template #[`item.biaya`]="{ item }">
            {{ formatPrice(Number(item.biaya) || 0) }}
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

          <template #[`item.actions`]="{ item }">
            <div class="d-flex align-center justify-center ga-1">
              <v-tooltip text="Lihat Detail" location="top">
                <template #activator="{ props }">
                  <v-btn
                    v-bind="props"
                    icon="mdi-eye-outline"
                    size="small"
                    variant="text"
                    color="info"
                    @click="openDetailDialog(item)"
                  />
                </template>
              </v-tooltip>

              <v-tooltip
                v-if="isTitipTabungActionAllowed(item, 'ubah')"
                text="Ubah"
                location="top"
              >
                <template #activator="{ props }">
                  <v-btn
                    v-bind="props"
                    icon="mdi-pencil-outline"
                    size="small"
                    variant="text"
                    color="primary"
                    @click="openEditDialog(item)"
                  />
                </template>
              </v-tooltip>

              <v-tooltip
                v-if="isTitipTabungActionAllowed(item, 'catat_pengambilan')"
                text="Catat Pengambilan"
                location="top"
              >
                <template #activator="{ props }">
                  <v-btn
                    v-bind="props"
                    icon="mdi-basket-outline"
                    size="small"
                    variant="text"
                    color="teal-darken-1"
                    @click="openPengambilanDialog(item)"
                  />
                </template>
              </v-tooltip>

              <v-tooltip
                v-if="isAdmin && isTitipTabungActionAllowed(item, 'batalkan')"
                text="Batalkan"
                location="top"
              >
                <template #activator="{ props }">
                  <v-btn
                    v-bind="props"
                    icon="mdi-close-circle-outline"
                    size="small"
                    variant="text"
                    color="warning"
                    @click="openConfirmDialog(item, 'batalkan')"
                  />
                </template>
              </v-tooltip>

              <v-tooltip
                v-if="isAdmin && isTitipTabungActionAllowed(item, 'hapus')"
                text="Hapus"
                location="top"
              >
                <template #activator="{ props }">
                  <v-btn
                    v-bind="props"
                    icon="mdi-delete-outline"
                    size="small"
                    variant="text"
                    color="error"
                    @click="openConfirmDialog(item, 'hapus')"
                  />
                </template>
              </v-tooltip>
            </div>
          </template>
        </v-data-table-server>
      </v-card>

      <!-- ========== DIALOG TAMBAH / UBAH ========== -->
      <v-dialog v-model="dialogForm" max-width="600px" persistent>
        <v-card rounded="xl">
          <v-card-title class="d-flex align-center justify-space-between pa-4 bg-cyan-darken-1 text-white">
            <div class="d-flex align-center">
              <v-icon start>{{ form.id ? 'mdi-pencil-outline' : 'mdi-plus-circle-outline' }}</v-icon>
              <span>{{ form.id ? 'Ubah Titip Tabung' : 'Tambah Titip Tabung' }}</span>
            </div>
            <v-btn icon="mdi-close" variant="text" color="white" @click="dialogForm = false" />
          </v-card-title>

          <v-form ref="formRef" v-model="isFormValid" @submit.prevent="onSubmitForm">
            <v-card-text class="pa-5">
              <v-alert
                v-if="formNonFieldErrors.length > 0"
                type="error"
                variant="tonal"
                rounded="lg"
                class="mb-4"
              >
                <ul class="pl-4 mb-0">
                  <li v-for="(msg, idx) in formNonFieldErrors" :key="idx">{{ msg }}</li>
                </ul>
              </v-alert>

              <v-alert
                v-if="isEditWithPartialPickup"
                type="info"
                variant="tonal"
                rounded="lg"
                density="compact"
                class="mb-4"
              >
                Sudah diambil <strong>{{ form.jumlah_diambil }}</strong> tabung. Pelanggan dan jenis tabung tidak dapat diubah. Jika jumlah diubah menjadi sama dengan {{ form.jumlah_diambil }}, status otomatis menjadi <strong>Selesai</strong>.
              </v-alert>

              <v-autocomplete
                v-model="form.customer_id"
                :items="customerOptions"
                item-title="customer_name"
                item-value="id"
                label="Pelanggan *"
                placeholder="Pilih pelanggan"
                prepend-inner-icon="mdi-account-outline"
                variant="outlined"
                rounded="lg"
                :disabled="isEditWithPartialPickup"
                :loading="loadingOptions"
                :rules="customerRules"
                :error-messages="fieldErrors.customer_id"
                class="mb-3"
                @update:model-value="clearFormFieldError('customer_id')"
              />

              <v-autocomplete
                v-model="form.item_id"
                :items="gasItemOptions"
                item-title="item_name"
                item-value="id"
                label="Jenis Tabung *"
                placeholder="Pilih jenis tabung gas"
                prepend-inner-icon="mdi-gas-cylinder"
                variant="outlined"
                rounded="lg"
                :disabled="isEditWithPartialPickup"
                :loading="loadingOptions"
                :rules="itemRules"
                :error-messages="fieldErrors.item_id"
                class="mb-3"
                @update:model-value="clearFormFieldError('item_id')"
              />

              <v-row dense>
                <v-col cols="12" sm="6">
                  <v-text-field
                    v-model.number="form.jumlah"
                    type="number"
                    label="Jumlah Tabung *"
                    :min="minEditJumlah"
                    prepend-inner-icon="mdi-numeric"
                    variant="outlined"
                    rounded="lg"
                    :rules="jumlahRules"
                    :error-messages="fieldErrors.jumlah"
                    class="mb-3"
                    @update:model-value="clearFormFieldError('jumlah')"
                  />
                </v-col>
                <v-col cols="12" sm="6">
                  <v-text-field
                    v-model="form.tanggal_titip"
                    type="date"
                    label="Tanggal Titip *"
                    prepend-inner-icon="mdi-calendar"
                    variant="outlined"
                    rounded="lg"
                    :rules="tanggalTitipRules"
                    :error-messages="fieldErrors.tanggal_titip"
                    class="mb-3"
                    @update:model-value="clearFormFieldError('tanggal_titip')"
                  />
                </v-col>
              </v-row>

              <v-text-field
                v-model.number="form.biaya"
                type="number"
                label="Biaya (Opsional)"
                placeholder="0"
                min="0"
                prepend-inner-icon="mdi-cash"
                variant="outlined"
                rounded="lg"
                :rules="biayaRules"
                :error-messages="fieldErrors.biaya"
                class="mb-3"
                @update:model-value="clearFormFieldError('biaya')"
              />

              <v-textarea
                v-model="form.catatan"
                label="Catatan (Opsional)"
                placeholder="Tambahkan catatan jika diperlukan..."
                rows="3"
                counter="1000"
                variant="outlined"
                rounded="lg"
                :rules="catatanRules"
                :error-messages="fieldErrors.catatan"
                @update:model-value="clearFormFieldError('catatan')"
              />
            </v-card-text>

            <v-card-actions class="px-5 pb-4">
              <v-spacer />
              <v-btn variant="text" rounded="lg" :disabled="loadingAction" @click="dialogForm = false">
                Batal
              </v-btn>
              <v-btn
                type="submit"
                color="cyan-darken-1"
                variant="flat"
                class="text-white"
                rounded="lg"
                :loading="loadingAction"
                :disabled="loadingAction"
              >
                <v-icon start>mdi-content-save</v-icon>
                Simpan
              </v-btn>
            </v-card-actions>
          </v-form>
        </v-card>
      </v-dialog>

      <!-- ========== DIALOG CATAT PENGAMBILAN ========== -->
      <v-dialog v-model="dialogPengambilan" max-width="480px" persistent>
        <v-card rounded="xl">
          <v-card-title class="d-flex align-center justify-space-between pa-4 bg-teal-darken-1 text-white">
            <div class="d-flex align-center">
              <v-icon start>mdi-basket-outline</v-icon>
              <span>Catat Pengambilan Tabung</span>
            </div>
            <v-btn icon="mdi-close" variant="text" color="white" @click="dialogPengambilan = false" />
          </v-card-title>

          <v-form
            ref="pengambilanFormRef"
            v-model="isPengambilanFormValid"
            @submit.prevent="onSubmitPengambilan"
          >
            <v-card-text class="pa-5">
              <v-alert
                v-if="pengambilanNonFieldErrors.length > 0"
                type="error"
                variant="tonal"
                rounded="lg"
                class="mb-4"
              >
                <ul class="pl-4 mb-0">
                  <li v-for="(msg, idx) in pengambilanNonFieldErrors" :key="idx">{{ msg }}</li>
                </ul>
              </v-alert>

              <v-sheet variant="tonal" rounded="lg" class="pa-3 mb-4">
                <div class="text-body-2">
                  Pelanggan: <strong>{{ activeItem?.customer?.customer_name || '-' }}</strong>
                </div>
                <div class="text-body-2">
                  Jenis Tabung: <strong>{{ activeItem?.item?.item_name || '-' }}</strong>
                </div>
                <div class="d-flex justify-space-between text-caption mt-2 pt-2" style="border-top: 1px dashed rgba(148, 163, 184, 0.35);">
                  <span>Dititipkan: <strong>{{ activeItem?.jumlah ?? 0 }}</strong></span>
                  <span>Sudah Diambil: <strong>{{ activeItem?.jumlah_diambil ?? 0 }}</strong></span>
                  <span>Sisa: <strong class="text-teal-darken-2">{{ activeItem?.sisa ?? 0 }}</strong></span>
                </div>
              </v-sheet>

              <div class="d-flex justify-space-between align-center mb-1">
                <span class="text-caption font-weight-medium">Jumlah Diambil *</span>
                <v-btn
                  variant="tonal"
                  size="x-small"
                  color="teal-darken-1"
                  density="compact"
                  @click="onClickAmbilSemuaSisa"
                >
                  <v-icon start size="12">mdi-check-all</v-icon>
                  Ambil semua sisa ({{ activeItem?.sisa ?? 0 }})
                </v-btn>
              </div>
              <v-text-field
                v-model.number="pengambilanForm.jumlah"
                type="number"
                min="1"
                :max="activeItem?.sisa ?? undefined"
                prepend-inner-icon="mdi-numeric"
                variant="outlined"
                rounded="lg"
                :rules="pengambilanJumlahRules"
                :error-messages="pengambilanFieldErrors.jumlah"
                class="mb-3"
                @update:model-value="clearPengambilanFieldError('jumlah')"
              />

              <v-text-field
                v-model="pengambilanForm.tanggal_ambil"
                type="date"
                label="Tanggal Ambil *"
                :min="activeItem?.tanggal_titip?.split('T')[0]"
                :max="getTodayYYYYMMDD()"
                prepend-inner-icon="mdi-calendar"
                variant="outlined"
                rounded="lg"
                :rules="pengambilanTanggalRules"
                :error-messages="pengambilanFieldErrors.tanggal_ambil"
                class="mb-3"
                @update:model-value="clearPengambilanFieldError('tanggal_ambil')"
              />

              <v-textarea
                v-model="pengambilanForm.catatan"
                label="Catatan Pengambilan (Opsional)"
                placeholder="Catatan tambahan..."
                rows="2"
                counter="1000"
                variant="outlined"
                rounded="lg"
                :rules="catatanRules"
                :error-messages="pengambilanFieldErrors.catatan"
                @update:model-value="clearPengambilanFieldError('catatan')"
              />

              <v-sheet
                v-if="activeItem?.receivable && Number(activeItem.receivable.remaining_amount) > 0"
                variant="tonal"
                rounded="lg"
                class="pa-3 mt-1"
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
                        rounded="lg"
                        :error-messages="pengambilanFieldErrors['payment.amount']"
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
                        rounded="lg"
                        :error-messages="pengambilanFieldErrors['payment.payment_method_id']"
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

            <v-card-actions class="px-5 pb-4">
              <v-spacer />
              <v-btn
                variant="text"
                rounded="lg"
                :disabled="loadingAction"
                @click="dialogPengambilan = false"
              >
                Batal
              </v-btn>
              <v-btn
                type="submit"
                color="teal-darken-1"
                variant="flat"
                class="text-white"
                rounded="lg"
                :loading="loadingAction"
                :disabled="
                  loadingAction ||
                  (paymentForm.enabled &&
                    (Number(paymentForm.amount) < 1 ||
                      Number(paymentForm.amount) >
                        Number(activeItem?.receivable?.remaining_amount ?? 0)))
                "
              >
                <v-icon start>mdi-content-save</v-icon>
                Simpan Pengambilan
              </v-btn>
            </v-card-actions>
          </v-form>
        </v-card>
      </v-dialog>

      <!-- ========== DIALOG DETAIL + RIWAYAT ========== -->
      <v-dialog v-model="dialogDetail" max-width="680px">
        <v-card rounded="xl" v-if="detailItem">
          <v-card-title class="d-flex align-center justify-space-between pa-4 bg-cyan-darken-1 text-white">
            <div class="d-flex align-center">
              <v-icon start>mdi-information-outline</v-icon>
              <span>Detail Titip Tabung #{{ detailItem.id }}</span>
            </div>
            <v-btn icon="mdi-close" variant="text" color="white" @click="dialogDetail = false" />
          </v-card-title>

          <v-progress-linear v-if="loadingDetail" indeterminate color="cyan-darken-1" />

          <v-card-text class="pa-5">
            <v-row dense class="mb-4">
              <v-col cols="12" sm="6">
                <div class="text-caption text-medium-emphasis">Pelanggan</div>
                <div class="font-weight-bold">{{ detailItem.customer?.customer_name || '-' }}</div>
              </v-col>
              <v-col cols="12" sm="6">
                <div class="text-caption text-medium-emphasis">Jenis Tabung</div>
                <div class="font-weight-bold">{{ detailItem.item?.item_name || '-' }}</div>
              </v-col>
              <v-col cols="6" sm="4">
                <div class="text-caption text-medium-emphasis">Tanggal Titip</div>
                <div>{{ formatTanggalDDMMYYYY(detailItem.tanggal_titip) }}</div>
              </v-col>
              <v-col cols="6" sm="4">
                <div class="text-caption text-medium-emphasis">Biaya</div>
                <div>{{ formatPrice(Number(detailItem.biaya) || 0) }}</div>
              </v-col>
              <v-col cols="12" sm="4">
                <div class="text-caption text-medium-emphasis">Status</div>
                <v-chip
                  size="small"
                  variant="tonal"
                  :color="getTitipTabungStatusColor(detailItem.status)"
                  class="mt-1"
                >
                  <v-icon start size="14">{{ getTitipTabungStatusIcon(detailItem.status) }}</v-icon>
                  {{ getTitipTabungStatusLabel(detailItem.status, detailItem.status_label) }}
                </v-chip>
              </v-col>
              <v-col cols="4">
                <div class="text-caption text-medium-emphasis">Jumlah Titip</div>
                <div class="font-weight-bold">{{ detailItem.jumlah }}</div>
              </v-col>
              <v-col cols="4">
                <div class="text-caption text-medium-emphasis">Sudah Diambil</div>
                <div class="font-weight-bold">{{ detailItem.jumlah_diambil ?? 0 }}</div>
              </v-col>
              <v-col cols="4">
                <div class="text-caption text-medium-emphasis">Sisa di Toko</div>
                <div class="font-weight-bold text-cyan-darken-2">{{ detailItem.sisa ?? 0 }}</div>
              </v-col>
              <v-col cols="12">
                <div class="text-caption text-medium-emphasis">Catatan</div>
                <div>{{ detailItem.catatan || '-' }}</div>
              </v-col>
            </v-row>

            <v-divider class="mb-4" />

            <div class="d-flex align-center justify-space-between mb-3">
              <div class="d-flex align-center">
                <v-icon size="20" color="teal-darken-1" class="mr-2">mdi-history</v-icon>
                <span class="text-subtitle-1 font-weight-bold">Riwayat Pengambilan</span>
              </div>
              <v-btn
                v-if="isTitipTabungActionAllowed(detailItem, 'catat_pengambilan')"
                size="small"
                color="teal-darken-1"
                variant="tonal"
                prepend-icon="mdi-basket-outline"
                rounded="lg"
                @click="openPengambilanDialog(detailItem)"
              >
                Catat Pengambilan
              </v-btn>
            </div>

            <div
              v-if="!detailItem.pengambilan || detailItem.pengambilan.length === 0"
              class="text-body-2 text-medium-emphasis text-center py-4"
            >
              Belum ada pengambilan
            </div>

            <v-list v-else density="compact" class="rounded-lg border">
              <template v-for="(p, index) in detailItem.pengambilan" :key="p.id">
                <v-list-item class="py-2">
                  <template #title>
                    <div class="d-flex align-center ga-2 flex-wrap">
                      <span
                        class="font-weight-bold"
                        :class="{ 'text-decoration-line-through text-medium-emphasis': p.is_void }"
                      >
                        {{ p.jumlah }} tabung — {{ formatTanggalDDMMYYYY(p.tanggal_ambil) }}
                      </span>
                      <v-chip
                        v-if="p.is_void"
                        size="x-small"
                        color="red-darken-1"
                        variant="tonal"
                      >
                        Dibatalkan
                      </v-chip>
                    </div>
                  </template>
                  <template #subtitle>
                    <div :class="{ 'text-decoration-line-through': p.is_void }">
                      Catatan: {{ p.catatan || '-' }} · Dicatat oleh: {{ p.user?.username || '-' }}
                    </div>
                    <div v-if="p.is_void && p.void_reason" class="text-red-darken-1 text-caption mt-1">
                      Alasan void: {{ p.void_reason }}
                    </div>
                  </template>
                  <template #append>
                    <v-btn
                      v-if="isAdmin && !p.is_void && detailItem.status !== 'dibatalkan'"
                      size="small"
                      color="warning"
                      variant="tonal"
                      prepend-icon="mdi-undo-variant"
                      rounded="lg"
                      @click="openVoidDialog(p)"
                    >
                      Void
                    </v-btn>
                  </template>
                </v-list-item>
                <v-divider v-if="index < detailItem.pengambilan.length - 1" />
              </template>
            </v-list>
          </v-card-text>

          <v-card-actions class="px-5 pb-4">
            <v-spacer />
            <v-btn color="cyan-darken-1" variant="flat" class="text-white" rounded="lg" @click="dialogDetail = false">
              Tutup
            </v-btn>
          </v-card-actions>
        </v-card>
      </v-dialog>

      <!-- ========== DIALOG VOID PENGAMBILAN ========== -->
      <v-dialog v-model="dialogVoid" max-width="440px" persistent>
        <v-card rounded="xl">
          <v-card-title class="d-flex align-center justify-space-between pa-4 bg-warning text-white">
            <div class="d-flex align-center">
              <v-icon start>mdi-undo-variant</v-icon>
              <span>Void Riwayat Pengambilan</span>
            </div>
            <v-btn icon="mdi-close" variant="text" color="white" @click="dialogVoid = false" />
          </v-card-title>
          <v-form ref="voidFormRef" v-model="isVoidFormValid" @submit.prevent="onSubmitVoid">
            <v-card-text class="pa-5">
              <v-alert
                v-if="voidNonFieldErrors.length > 0"
                type="error"
                variant="tonal"
                rounded="lg"
                class="mb-4"
              >
                <ul class="pl-4 mb-0">
                  <li v-for="(msg, idx) in voidNonFieldErrors" :key="idx">{{ msg }}</li>
                </ul>
              </v-alert>

              <p class="text-body-2 mb-3">
                Anda akan membatalkan catatan pengambilan sebanyak
                <strong>{{ activePengambilan?.jumlah ?? 0 }} tabung</strong>
                pada tanggal <strong>{{ formatTanggalDDMMYYYY(activePengambilan?.tanggal_ambil) }}</strong>.
              </p>

              <v-textarea
                v-model="voidReason"
                label="Alasan Void *"
                placeholder="Masukkan alasan pembatalan pengambilan..."
                rows="3"
                counter="255"
                variant="outlined"
                rounded="lg"
                :rules="voidAlasanRules"
                :error-messages="voidFieldErrors.alasan"
                @update:model-value="voidFieldErrors = {}"
              />
            </v-card-text>
            <v-card-actions class="px-5 pb-4">
              <v-spacer />
              <v-btn variant="text" rounded="lg" :disabled="loadingAction" @click="dialogVoid = false">
                Batal
              </v-btn>
              <v-btn
                type="submit"
                color="warning"
                variant="flat"
                class="text-white"
                rounded="lg"
                :loading="loadingAction"
                :disabled="loadingAction"
              >
                Ya, Void Pengambilan
              </v-btn>
            </v-card-actions>
          </v-form>
        </v-card>
      </v-dialog>

      <!-- ========== DIALOG KONFIRMASI ========== -->
      <v-dialog v-model="dialogConfirm" max-width="440px" persistent>
        <v-card rounded="xl">
          <v-card-title class="pa-4 font-weight-bold">
            {{ confirmDialogTitle }}
          </v-card-title>
          <v-card-text class="px-4 pb-2">
            {{ confirmDialogMessage }}
          </v-card-text>
          <v-card-actions class="pa-4">
            <v-spacer />
            <v-btn variant="text" rounded="lg" :disabled="loadingAction" @click="dialogConfirm = false">
              Tidak
            </v-btn>
            <v-btn
              :color="confirmDialogColor"
              variant="flat"
              class="text-white"
              rounded="lg"
              :loading="loadingAction"
              :disabled="loadingAction"
              @click="submitConfirmAction"
            >
              {{ confirmDialogButtonText }}
            </v-btn>
          </v-card-actions>
        </v-card>
      </v-dialog>

      <!-- ========== SNACKBAR ========== -->
      <SnackbarSuccess v-model="snackbarSuccess.show" :message="snackbarSuccess.message" :timeout="3500" />
      <SnackbarError v-model="snackbarError.show" :messages="snackbarError.messages" :timeout="6000" />
    </v-container>
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { useTheme } from 'vuetify/lib/framework.mjs';
import { SnackbarError, SnackbarSuccess } from '@/components/globalComponent';
import { useGlobal } from '@/composables/useGlobal';
import { useAuth } from '@/composables/useAuth';
import { useTitipTabung } from '@/composables/useTitipTabung';
import type { ReceivableSnapshot, TitipTabung } from '@/types';
import {
  formatTanggalDDMMYYYY,
  getTitipTabungStatusColor,
  getTitipTabungStatusIcon,
  getTitipTabungStatusLabel,
  getTodayYYYYMMDD,
  isTitipTabungActionAllowed,
} from '@/utils/titipTabungRules';

const theme = useTheme();
const isDark = computed(() => theme.global.current.value.dark);

const { formatPrice } = useGlobal();
const { isAdmin } = useAuth();

const {
  items,
  ringkasanList,
  totalItems,
  page,
  perPage,
  filters,
  loadingList,
  loadingRingkasan,
  loadingDetail,
  loadingAction,
  loadingOptions,
  listError,
  customerOptions,
  gasItemOptions,
  snackbarSuccess,
  snackbarError,
  dialogForm,
  dialogDetail,
  dialogPengambilan,
  dialogVoid,
  dialogConfirm,
  activeItem,
  detailItem,
  activePengambilan,
  form,
  fieldErrors,
  formNonFieldErrors,
  pengambilanForm,
  pengambilanFieldErrors,
  pengambilanNonFieldErrors,
  paymentForm,
  paymentMethodOptions,
  loadActivePaymentMethods,
  onTogglePayment,
  voidReason,
  voidFieldErrors,
  voidNonFieldErrors,
  confirmMode,
  fetchList,
  fetchRingkasan,
  fetchDropdownOptions,
  refreshAll,
  //openCreateDialog,
  openEditDialog,
  openDetailDialog,
  openPengambilanDialog,
  onFillSemuaSisa,
  openVoidDialog,
  openConfirmDialog,
  submitForm,
  submitPengambilan,
  submitVoid,
  submitConfirmAction,
  resetFilters,
} = useTitipTabung();

const tableHeaders = [
  { title: 'Pelanggan', key: 'customer', sortable: false },
  { title: 'Jenis Tabung', key: 'item', sortable: false },
  { title: 'Diambil', key: 'diambil', sortable: false },
  { title: 'Tanggal Titip', key: 'tanggal_titip', sortable: false },
  { title: 'Status', key: 'status', align: 'center' as const, sortable: false },
  { title: 'Biaya', key: 'biaya', align: 'end' as const, sortable: false },
  { title: 'Status Bayar', key: 'receivable', align: 'center' as const, sortable: false },
  { title: 'Aksi', key: 'actions', align: 'center' as const, sortable: false },
];

const statusFilterOptions = [
  { title: 'Semua Status', value: '' },
  { title: 'Dititipkan', value: 'dititipkan' },
  { title: 'Diambil Sebagian', value: 'sebagian' },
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

const calcProgress = (item: TitipTabung): number => {
  const total = Number(item.jumlah || 0);
  if (total <= 0) return 0;
  const taken = Number(item.jumlah_diambil || 0);
  return Math.min(Math.round((taken / total) * 100), 100);
};

// Search debounce 400ms
const searchInput = ref('');
let debounceTimer: ReturnType<typeof setTimeout> | null = null;

watch(searchInput, (val) => {
  if (debounceTimer) {
    clearTimeout(debounceTimer);
  }
  debounceTimer = setTimeout(() => {
    filters.search = val ?? '';
    page.value = 1;
    fetchList();
  }, 400);
});

onBeforeUnmount(() => {
  if (debounceTimer) {
    clearTimeout(debounceTimer);
  }
});

const onFilterChange = () => {
  page.value = 1;
  fetchList();
};

const onResetFilters = () => {
  if (debounceTimer) {
    clearTimeout(debounceTimer);
  }
  searchInput.value = '';
  resetFilters();
};

let initialOptionsLoaded = false;
const onTableOptionsUpdate = (options: { page: number; itemsPerPage: number }) => {
  if (!initialOptionsLoaded) {
    initialOptionsLoaded = true;
    return;
  }
  page.value = options.page;
  perPage.value = options.itemsPerPage;
  fetchList();
};

// Form validation rules
interface VFormInstance {
  validate: () => Promise<{ valid: boolean }>;
}

const formRef = ref<VFormInstance | null>(null);
const isFormValid = ref(false);

const pengambilanFormRef = ref<VFormInstance | null>(null);
const isPengambilanFormValid = ref(false);

const voidFormRef = ref<VFormInstance | null>(null);
const isVoidFormValid = ref(false);

const isEditWithPartialPickup = computed(
  () => form.id !== null && Number(form.jumlah_diambil) > 0
);

const minEditJumlah = computed(() =>
  isEditWithPartialPickup.value ? Number(form.jumlah_diambil) : 1
);

const customerRules = [
  (v: number | null) => Boolean(v) || 'Pelanggan wajib dipilih.',
];
const itemRules = [
  (v: number | null) => Boolean(v) || 'Jenis tabung wajib dipilih.',
];
const jumlahRules = [
  (v: number | null) => {
    const minVal = minEditJumlah.value;
    if (v === null || v === undefined || Number(v) < minVal) {
      return isEditWithPartialPickup.value
        ? `Jumlah tidak boleh kurang dari yang sudah diambil (${minVal} tabung).`
        : 'Jumlah minimal 1 tabung.';
    }
    return true;
  },
  (v: number | null) => Number.isInteger(Number(v)) || 'Jumlah harus berupa bilangan bulat.',
];
const tanggalTitipRules = [
  (v: string) => Boolean(v) || 'Tanggal titip wajib diisi.',
];
const biayaRules = [
  (v: number | string | null) =>
    v === null || v === '' || v === undefined || Number(v) >= 0 || 'Biaya tidak boleh negatif.',
];
const catatanRules = [
  (v: string | null) =>
    !v || v.length <= 1000 || 'Catatan maksimal 1000 karakter.',
];

const pengambilanJumlahRules = [
  (v: number | null) =>
    (v !== null && v !== undefined && Number(v) >= 1) || 'Jumlah minimal 1 tabung.',
  (v: number | null) =>
    Number.isInteger(Number(v)) || 'Jumlah harus berupa bilangan bulat.',
  (v: number | null) => {
    const maxSisa = Number(activeItem.value?.sisa ?? 0);
    if (v !== null && Number(v) > maxSisa) {
      return `Jumlah tidak boleh melebihi sisa (${maxSisa} tabung).`;
    }
    return true;
  },
];

const pengambilanTanggalRules = [
  (v: string) => Boolean(v) || 'Tanggal ambil wajib diisi.',
  (v: string) => {
    const tglTitip = activeItem.value?.tanggal_titip?.split('T')[0];
    if (tglTitip && v && v < tglTitip) {
      return 'Tanggal ambil tidak boleh sebelum tanggal titip.';
    }
    return true;
  },
  (v: string) => {
    const today = getTodayYYYYMMDD();
    if (v && v > today) {
      return 'Tanggal ambil tidak boleh melebihi hari ini.';
    }
    return true;
  },
];

const voidAlasanRules = [
  (v: string) => Boolean(v && v.trim()) || 'Alasan void wajib diisi.',
  (v: string) => !v || v.length <= 255 || 'Alasan maksimal 255 karakter.',
];

const clearFormFieldError = (field: string) => {
  if (fieldErrors.value[field]) {
    const next = { ...fieldErrors.value };
    delete next[field];
    fieldErrors.value = next;
  }
};

const clearPengambilanFieldError = (field: string) => {
  if (pengambilanFieldErrors.value[field]) {
    const next = { ...pengambilanFieldErrors.value };
    delete next[field];
    pengambilanFieldErrors.value = next;
  }
};

const onClickAmbilSemuaSisa = () => {
  clearPengambilanFieldError('jumlah');
  onFillSemuaSisa();
};

const onSubmitForm = async () => {
  if (formRef.value) {
    const { valid } = await formRef.value.validate();
    if (!valid) return;
  }
  await submitForm();
};

const onSubmitPengambilan = async () => {
  if (pengambilanFormRef.value) {
    const { valid } = await pengambilanFormRef.value.validate();
    if (!valid) return;
  }
  await submitPengambilan();
};

const onSubmitVoid = async () => {
  if (voidFormRef.value) {
    const { valid } = await voidFormRef.value.validate();
    if (!valid) return;
  }
  await submitVoid();
};

const confirmDialogTitle = computed(() =>
  confirmMode.value === 'batalkan' ? 'Konfirmasi Pembatalan' : 'Konfirmasi Hapus Data'
);

const confirmDialogMessage = computed(() => {
  const customerName = activeItem.value?.customer?.customer_name || 'pelanggan ini';
  if (confirmMode.value === 'batalkan') {
    return `Apakah Anda yakin ingin membatalkan titip tabung milik ${customerName}? Tindakan ini tidak dapat dikembalikan.`;
  }
  return `Apakah Anda yakin ingin menghapus data titip tabung milik ${customerName}? Data yang dihapus tidak dapat dipulihkan.`;
});

const confirmDialogColor = computed(() =>
  confirmMode.value === 'batalkan' ? 'warning' : 'error'
);

const confirmDialogButtonText = computed(() =>
  confirmMode.value === 'batalkan' ? 'Ya, Batalkan' : 'Ya, Hapus'
);

onMounted(() => {
  fetchList();
  fetchRingkasan();
  fetchDropdownOptions();
  loadActivePaymentMethods().catch(() => undefined);
});
</script>

<style scoped>
.titip-tabung-page {
  background-color: #f8fafc;
  min-height: 100vh;
  padding-bottom: 32px;
}

.titip-tabung-page--dark {
  background-color: #121214;
}

.titip-tabung-container {
  max-width: 1400px;
}

.page-header {
  background: linear-gradient(135deg, #0097a7 0%, #00bcd4 100%);
}

.header-subtitle {
  opacity: 0.9;
}

.surface-card {
  border: 1px solid rgba(148, 163, 184, 0.2);
}

.titip-tabung-table :deep(th) {
  font-weight: 700 !important;
  text-transform: uppercase;
  font-size: 0.75rem;
  letter-spacing: 0.04em;
}
</style>
