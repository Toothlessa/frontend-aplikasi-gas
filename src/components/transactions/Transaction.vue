<template>
  <div :class="isDark ? 'modern-layout-dark' : 'modern-layout-light'">
    <v-container fluid>
      <!-- Header -->
      <v-sheet
        class="page-header"
        elevation="3"
        rounded="xl"
        :class="isDark ? 'page-header-dark' : 'page-header-light'"
      >
        <v-row align="center" class="pa-2">
          <v-col cols="auto">
            <v-avatar color="white" size="48">
              <v-icon icon="mdi-swap-horizontal-bold" color="cyan-darken-2" size="36" />
            </v-avatar>
          </v-col>
          <v-col>
            <h1 class="text-h6 font-weight-bold text-white">
              Transactions
            </h1>
            <p class="text-body-2 text-white mt-1" style="opacity: 0.9;">
              Manage and track all your financial transactions
            </p>
          </v-col>
        </v-row>
      </v-sheet>

      <v-row class="mt-8">
        <!-- Left Column: Input Form -->
        <v-col cols="12" md="3">
          <v-card class="form-card rounded-xl elevation-2" :class="isDark ? 'form-card-dark' : 'form-card-light'">
            <v-card-title :class="isDark ? 'card-header-dark' : 'card-header-light'" class="d-flex align-center justify-space-between">
              <div class="d-flex align-center">
                <v-icon
                  start
                  :color="transactionData.payment_method === 'PARTIAL' ? (isDark ? 'amber-accent-2' : 'amber-lighten-4') : ''"
                >
                  {{ transactionData.payment_method === 'PARTIAL' ? 'mdi-cash-minus' : 'mdi-cash-register' }}
                </v-icon>
                <span>New Transaction</span>
              </div>
              <v-chip
                v-if="transactionData.payment_method === 'PARTIAL'"
                size="x-small"
                color="amber-accent-2"
                variant="flat"
                class="text-black font-weight-bold"
              >
                <v-icon start size="12" color="amber-darken-4">mdi-cash-minus</v-icon>
                Belum Lunas
              </v-chip>
            </v-card-title>
            <v-card-text class="pa-5">

              <v-autocomplete
                label="Customer"
                v-model="transactionData.customer_id"
                variant="outlined"
                rounded="lg"
                :items="customers"
                :disabled="!fieldDisabled"
                item-title="customer_name"
                item-value="id"
                prepend-inner-icon="mdi-account-search-outline"
                class="mb-4"
              >
                <template v-slot:item="{ props, item }">
                  <v-list-item
                    v-bind="props"
                    :subtitle="item.raw.nik"
                    :title="item.raw.customer_name"
                  />
                </template>
              </v-autocomplete>

              <v-number-input
                label="Quantity"
                v-model="transactionData.quantity"
                :disabled="!fieldDisabled"
                variant="outlined"
                rounded="lg"
                controlVariant="split"
                prepend-inner-icon="mdi-counter"
                @keyup.enter="onCreateTransaction"
                class="mb-4"
              />

              <v-textarea
                label="Description"
                v-model="transactionData.description"
                variant="outlined"
                rounded="lg"
                rows="2"
                :disabled="!fieldDisabled"
                prepend-inner-icon="mdi-note-text-outline"
                class="mb-4"
                @keyup.enter="onCreateTransaction"
              />

              <v-autocomplete
                v-model="transactionData.amount"
                variant="outlined"
                rounded="lg"
                :items="price"
                item-title="name"
                item-value="value"
                :label="`Price`"
                :hint="!isEditAmt ? 'Click lock to edit' : 'Click lock to save'"
                :readonly="!isEditAmt"
                :disabled="!fieldDisabled"
                persistent-hint
                prepend-inner-icon="mdi-currency-usd"
              >
                <template v-slot:append>
                  <v-icon
                    :color="isEditAmt ? 'error' : 'success'"
                    :icon="isEditAmt ? 'mdi-lock-open-variant-outline' : 'mdi-lock-outline'"
                    @click="isEditAmt = !isEditAmt"
                  />
                </template>
              </v-autocomplete>
              
              <!--
              <v-checkbox
                label="Delivery Service"
                v-model="isSend"
                color="cyan-darken-2"
                @click="checkIsSend"
                :disabled="!fieldDisabled"
                class="mt-2"
              />
              -->
              <!-- Tipe Layanan Section -->
              <div class="mt-2 mb-3">
                <div class="text-caption font-weight-medium text-medium-emphasis mb-1">
                  Tipe Layanan
                </div>
                <v-btn-toggle
                  v-model="transactionData.fulfillment_type"
                  mandatory
                  divided
                  density="compact"
                  variant="outlined"
                  class="w-100"
                  :disabled="!fieldDisabled"
                  @update:model-value="onFulfillmentTypeChange"
                >
                  <v-btn
                    v-for="opt in fulfillmentOptions"
                    :key="opt.value"
                    :value="opt.value"
                    :color="opt.color"
                    size="small"
                    class="flex-grow-1 text-none"
                  >
                    <v-icon start size="16">{{ opt.icon }}</v-icon>
                    {{ opt.label }}
                  </v-btn>
                </v-btn-toggle>
              </div>

              <!-- Payment Method Section -->
              <div class="mb-3">
                <v-select
                  v-model="transactionData.payment_method_id"
                  :items="activePaymentMethods"
                  item-title="name"
                  item-value="id"
                  label="Metode Pembayaran"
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
                  v-model="transactionData.payment_method"
                  mandatory
                  rounded="lg"
                  variant="outlined"
                  divided
                  class="w-100"
                  density="compact"
                >
                  <v-btn
                    value="CASH"
                    class="flex-grow-1"
                    :color="transactionData.payment_method === 'CASH' ? 'cyan-darken-1' : undefined"
                    :variant="transactionData.payment_method === 'CASH' ? 'flat' : 'outlined'"
                  >
                    <v-icon
                      start
                      size="16"
                      :color="transactionData.payment_method === 'CASH' ? 'white' : (isDark ? 'cyan-accent-3' : 'cyan-darken-2')"
                    >
                      mdi-cash-check
                    </v-icon>
                    Lunas
                  </v-btn>
                  <v-btn
                    value="PARTIAL"
                    class="flex-grow-1"
                    :color="transactionData.payment_method === 'PARTIAL' ? 'amber-darken-3' : undefined"
                    :variant="transactionData.payment_method === 'PARTIAL' ? 'flat' : 'outlined'"
                  >
                    <v-icon
                      start
                      size="16"
                      :color="transactionData.payment_method === 'PARTIAL' ? 'white' : (isDark ? 'amber-accent-3' : 'amber-darken-3')"
                    >
                      mdi-cash-minus
                    </v-icon>
                    Tempo / Cicil
                  </v-btn>
                </v-btn-toggle>
              </div>

              <!-- Partial / Receivable Box -->
              <v-expand-transition>
                <div
                  v-if="transactionData.payment_method === 'PARTIAL'"
                  class="pa-3 rounded-lg mb-3"
                  :class="isDark ? 'partial-box--dark' : 'partial-box--light'"
                >
                  <div class="d-flex align-center justify-space-between mb-2">
                    <span class="text-caption font-weight-bold" :class="isDark ? 'text-amber-accent-2' : 'text-amber-darken-4'">
                      <v-icon size="16" start :color="isDark ? 'amber-accent-3' : 'amber-darken-3'">mdi-cash-minus</v-icon>
                      Piutang Otomatis (Belum Lunas)
                    </span>
                    <v-chip size="x-small" color="amber-darken-3" variant="tonal" class="font-weight-bold">
                      Receivable
                    </v-chip>
                  </div>

                  <!-- Total Tagihan -->
                  <div class="d-flex justify-space-between text-caption mb-1">
                    <span>Total Tagihan:</span>
                    <strong>{{ formatPrice(calculatedTotal) }}</strong>
                  </div>

                  <!-- Paid Amount (DP) -->
                  <div class="d-flex justify-space-between align-center mb-1">
                    <label class="text-caption font-weight-medium">Bayar Sekarang (DP)</label>
                    <div class="d-flex ga-1">
                      <v-btn
                        variant="text"
                        size="x-small"
                        color="amber-darken-3"
                        density="compact"
                        @click="transactionData.paid_amount = 0"
                      >
                        Rp 0 (Tempo)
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
                    prepend-inner-icon="mdi-currency-usd"
                    min="0"
                    :max="calculatedTotal"
                    hide-details
                    class="mb-2"
                  />

                  <!-- Sisa Piutang Calculation -->
                  <div class="d-flex justify-space-between text-caption font-weight-bold pt-1" style="border-top: 1px dashed rgba(148, 163, 184, 0.3);">
                    <span>Sisa Piutang:</span>
                    <span class="text-red-darken-1">{{ formatPrice(remainingReceivable) }}</span>
                  </div>

                  <div class="text-caption mt-1" :style="{ fontSize: '0.72rem', color: isDark ? '#94a3b8' : '#64748b' }">
                    <v-icon size="12" start>mdi-information-outline</v-icon>
                    Sisa akan otomatis tercatat di modul <strong>Receivable</strong>.
                  </div>
                </div>
              </v-expand-transition>

              <v-btn
                block
                class="text-white mt-4"
                variant="elevated"
                size="large"
                rounded="xl"
                color="cyan-darken-1"
                :disabled="isSaveDisabled"
                :loading="loadingButtonSave"
                @click="onCreateTransaction"
              >
                <v-icon left>mdi-content-save</v-icon>
                Save Transaction
              </v-btn>
            </v-card-text>
          </v-card>

          <v-card class="form-card rounded-xl mt-6" elevation="2" :class="isDark ? 'form-card-dark' : 'form-card-light'">
            <v-card-title :class="isDark ? 'card-header-dark' : 'card-header-light'">
              <v-icon start>mdi-package-variant-closed</v-icon>
              Select Item
            </v-card-title>
            <v-card-text class="pa-5">
                <v-autocomplete
                  v-model="transactionData.item_id"
                  :items="mItemsGasIsi"
                  item-title="item_name"
                  item-value="id"
                  label="Item"
                  :readonly="!isEditing"
                  :hint="!isEditing ? 'Click lock to edit' : 'Click lock to save'"
                  :disabled="!fieldDisabled"
                  persistent-hint
                  variant="filled"
                  rounded="lg"
                  prepend-inner-icon="mdi-cube-outline"
                >
                  <!-- Slot Custom Item Dropdown -->
                  <template v-slot:item="{ props, item }">
                    <v-list-item
                      v-bind="props"
                      :title="item.raw.item_name || item.raw.name"
                    />
                  </template>

                  <!-- Lock Icon Toggle -->
                  <template v-slot:append>
                    <v-icon
                      :color="isEditing ? 'error' : 'success'"
                      :icon="isEditing ? 'mdi-lock-open-variant-outline' : 'mdi-lock-outline'"
                      @click="isEditing = !isEditing"
                    />
                  </template>
                </v-autocomplete>
            </v-card-text>
          </v-card>
        </v-col>

        <!-- Right Column: Data Table -->
        <v-col cols="12" md="8">
          <v-card class="list-card rounded-xl" elevation="2" :class="isDark ? 'list-card-dark' : 'list-card-light'">
            <v-card-title :class="isDark ? 'card-header-dark' : 'card-header-light'" class="d-flex align-center">
              <v-icon start>mdi-format-list-bulleted</v-icon>
              Transaction History
              <v-spacer />
              <div class="d-flex align-center">
                <v-btn color="white" variant="tonal" @click="DialogDate = true" class="mr-3">
                  <v-icon start>mdi-calendar</v-icon>
                  {{ dateTitle }}
                </v-btn>
                <v-text-field
                  v-model="search"
                  density="compact"
                  label="Search"
                  prepend-inner-icon="mdi-magnify"
                  variant="solo-filled"
                  flat
                  hide-details
                  rounded="xl"
                  class="search-field"
                  width="300"
                />
              </div>
            </v-card-title>
            <v-divider :style="isDark ? 'border-color: rgba(255,255,255,0.08);' : ''" />
            <v-data-table-virtual
              :class="isDark ? 'modern-table-dark' : 'modern-table-light'"
              v-model:search="search"
              :headers="headersLocal"
              :items="transactions"
              :loading="loading"
              loading-text="Loading data..."
              hover
            >
              <template v-slot:[`item.customer_name`]="{ item }">
                {{ item.raw?.customer?.name || item.raw?.name || '' }}
              </template>
              <template v-slot:[`item.description`]="{ value }">
                <v-chip :color="getColorByDescription(value)" size="small" class="font-weight-bold">
                  {{ value }}
                </v-chip>
              </template>
              <template v-slot:[`item.actions`]="{ item }">
                <v-btn
                  v-if="isAdmin"
                  icon="mdi-pencil-outline"
                  variant="text"
                  :color="isDark ? 'cyan-accent-2' : 'blue-grey'"
                  @click="editTransaction(item.raw || item)"
                />
              </template>
              <template v-slot:[`item.amount`]="{ item }">
                {{ formatPrice(item.raw?.amount ?? item.amount) }}
              </template>
              <template v-slot:[`item.total`]="{ item }">
                {{ formatPrice(item.raw?.total ?? item.total) }}
              </template>
              <template v-slot:[`item.payment_method`]="{ item, value }">
                <v-chip
                  size="small"
                  :color="getPaymentChipColor(item.raw || item, value)"
                  variant="tonal"
                  class="font-weight-medium"
                >
                  <v-icon
                    start
                    size="15"
                    :color="getPaymentIconColor(item.raw || item, value)"
                  >
                    {{ getPaymentIcon(item.raw || item, value) }}
                  </v-icon>
                  {{ getPaymentLabel(item.raw || item, value) }}
                </v-chip>
              </template>
            </v-data-table-virtual>
          </v-card>
        </v-col>
      </v-row>

      <v-dialog v-model="DialogUpdate" max-width="600px" persistent>
        <v-card rounded="xl" :class="isDark ? 'dialog-card-dark' : 'dialog-card-light'">
          <v-card-title :class="isDark ? 'dialog-header-dark' : 'dialog-header-light'" class="d-flex align-center justify-space-between">
            <div class="d-flex align-center">
              <v-icon
                start
                :color="transactionUpdate.payment_method === 'PARTIAL' ? (isDark ? 'amber-accent-2' : 'amber-lighten-4') : ''"
              >
                {{ transactionUpdate.payment_method === 'PARTIAL' ? 'mdi-cash-minus' : 'mdi-update' }}
              </v-icon>
              <span>Update Transaction</span>
            </div>
            <v-chip
              v-if="transactionUpdate.payment_method === 'PARTIAL'"
              size="x-small"
              color="amber-accent-2"
              variant="flat"
              class="text-black font-weight-bold"
            >
              <v-icon start size="12" color="amber-darken-4">mdi-cash-minus</v-icon>
              Belum Lunas
            </v-chip>
          </v-card-title>
          <v-card-text class="pa-5">
             <v-autocomplete
                label="Customer"
                v-model="transactionUpdate.customer_id"
                variant="filled"
                rounded="lg"
                :items="customers"
                item-title="customer_name"
                item-value="id"
                prepend-inner-icon="mdi-account-search-outline"
                class="mb-4"
              >
                <template v-slot:item="{ props, item }">
                  <v-list-item
                    v-bind="props"
                    :subtitle="item.raw.nik"
                    :title="item.raw.customer_name"
                  />
                </template>
              </v-autocomplete>

              <v-number-input
                label="Quantity"
                v-model="transactionUpdate.quantity"
                variant="filled"
                rounded="lg"
                controlVariant="split"
                prepend-inner-icon="mdi-counter"
                class="mb-4"
              />

              <v-textarea
                label="Description"
                v-model="transactionUpdate.description"
                variant="filled"
                rounded="lg"
                rows="2"
                prepend-inner-icon="mdi-note-text-outline"
                class="mb-4"
              />

              <v-autocomplete
                v-model="transactionUpdate.amount"
                variant="filled"
                rounded="lg"
                :items="price"
                item-title="name"
                item-value="value"
                label="Price"
                hint="Click lock to edit"
                :readonly="!isEditAmt"
                persistent-hint
                prepend-inner-icon="mdi-currency-usd"
              >
                <template v-slot:append>
                  <v-icon
                    :color="isEditAmt ? 'error' : 'success'"
                    :icon="isEditAmt ? 'mdi-lock-open-variant-outline' : 'mdi-lock-outline'"
                    @click="isEditAmt = !isEditAmt"
                  />
                </template>
              </v-autocomplete>

              <!-- Payment Method Section (Update) -->
              <div class="mt-4 mb-3">
                <v-select
                  v-model="transactionUpdate.payment_method_id"
                  :items="activePaymentMethods"
                  item-title="name"
                  item-value="id"
                  label="Metode Pembayaran"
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
                  class="w-100"
                  density="compact"
                >
                  <v-btn
                    value="CASH"
                    class="flex-grow-1"
                    :color="transactionUpdate.payment_method === 'CASH' ? 'cyan-darken-1' : undefined"
                    :variant="transactionUpdate.payment_method === 'CASH' ? 'flat' : 'outlined'"
                  >
                    <v-icon
                      start
                      size="16"
                      :color="transactionUpdate.payment_method === 'CASH' ? 'white' : (isDark ? 'cyan-accent-3' : 'cyan-darken-2')"
                    >
                      mdi-cash-check
                    </v-icon>
                    Lunas
                  </v-btn>
                  <v-btn
                    value="PARTIAL"
                    class="flex-grow-1"
                    :color="transactionUpdate.payment_method === 'PARTIAL' ? 'amber-darken-3' : undefined"
                    :variant="transactionUpdate.payment_method === 'PARTIAL' ? 'flat' : 'outlined'"
                  >
                    <v-icon
                      start
                      size="16"
                      :color="transactionUpdate.payment_method === 'PARTIAL' ? 'white' : (isDark ? 'amber-accent-3' : 'amber-darken-3')"
                    >
                      mdi-cash-minus
                    </v-icon>
                    Tempo / Cicil
                  </v-btn>
                </v-btn-toggle>
              </div>

              <v-expand-transition>
                <div
                  v-if="transactionUpdate.payment_method === 'PARTIAL'"
                  class="pa-3 rounded-lg mb-3"
                  :class="isDark ? 'partial-box--dark' : 'partial-box--light'"
                >
                  <div class="d-flex align-center justify-space-between mb-2">
                    <span class="text-caption font-weight-bold" :class="isDark ? 'text-amber-accent-2' : 'text-amber-darken-4'">
                      <v-icon size="16" start :color="isDark ? 'amber-accent-3' : 'amber-darken-3'">mdi-cash-minus</v-icon>
                      Sisa Piutang (Belum Lunas)
                    </span>
                    <v-chip size="x-small" color="amber-darken-3" variant="tonal" class="font-weight-bold">
                      Receivable
                    </v-chip>
                  </div>
                  <div class="d-flex justify-space-between text-caption mb-1">
                    <span>Total Tagihan:</span>
                    <strong>{{ formatPrice(calculatedUpdateTotal) }}</strong>
                  </div>

                  <div class="d-flex justify-space-between align-center mb-1">
                    <label class="text-caption font-weight-medium">Bayar Sekarang (DP)</label>
                    <div class="d-flex ga-1">
                      <v-btn
                        variant="text"
                        size="x-small"
                        color="amber-darken-3"
                        density="compact"
                        @click="transactionUpdate.paid_amount = 0"
                      >
                        Rp 0 (Tempo)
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
                    prepend-inner-icon="mdi-currency-usd"
                    min="0"
                    :max="calculatedUpdateTotal"
                    hide-details
                    class="mb-2"
                  />

                  <div class="d-flex justify-space-between text-caption font-weight-bold pt-1" style="border-top: 1px dashed rgba(148, 163, 184, 0.3);">
                    <span>Sisa Piutang:</span>
                    <span class="text-red-darken-1">{{ formatPrice(remainingUpdateReceivable) }}</span>
                  </div>
                </div>
              </v-expand-transition>
          </v-card-text>
          <v-card-actions class="pa-4">
            <v-spacer />
            <v-btn @click="close" rounded="lg">Cancel</v-btn>
            <v-btn
              color="cyan-darken-1"
              class="text-white"
              :disabled="isUpdateDisabled"
              :loading="loadingButtonUpdate"
              @click="onCreateTransaction"
              rounded="lg"
            >
              <v-icon left>mdi-content-save-edit</v-icon>
              Update
            </v-btn>
          </v-card-actions>
        </v-card>
      </v-dialog>

      <v-dialog v-model="DialogDate" max-width="400px" persistent>
        <v-card rounded="xl" :class="isDark ? 'dialog-card-dark' : 'dialog-card-light'">
          <v-card-title :class="isDark ? 'dialog-header-dark' : 'dialog-header-light'">
            <v-icon start>mdi-calendar-search</v-icon>
            Select Date
          </v-card-title>
          <v-card-text class="pa-0">
            <v-date-picker
              v-model="pickDate"
              color="cyan-darken-2"
              @update:model-value="getTransactionByDate(); DialogDate = false"
              show-adjacent-months
              width="400"
            />
          </v-card-text>
        </v-card>
      </v-dialog>

    </v-container>

    <!-- Error & Success Snackbars -->
    <SnackbarError :messages="validationErrorMessages" v-model="validationShowError" :timeout="2000" />
    <SnackbarSuccess v-model="hasSaved" message="Action completed successfully!" :timeout="2000" />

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
      <template v-slot:actions>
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
import { SnackbarError, SnackbarSuccess } from '@/components/globalComponent';

  /* -----------------------------------------------------*
   * COMPOSABLES                                          *
   * ---------------------------------------------------- */
const {
  formatPrice,

  validationErrorMessages,
  validationShowError,
  validationError,
} = useGlobal();

const {
    theme,

    // state
    search,
    editedIndex,
    transactionData,
    transactionUpdate,
    DialogDate,
    DialogUpdate,
    isEditAmt,
    isEditing,
    isSend,
    hasSaved,
    transactionWarnings,
    loadingButtonSave,
    loadingButtonUpdate,
    fieldDisabled,

    // headers
    headersLocal,

    // date filter
    dateTitle,
    pickDate,

    // static
    price,

    // computed
    transactions,
    loading,
    isSaveDisabled,
    isUpdateDisabled,
    calculatedTotal,
    remainingReceivable,
    calculatedUpdateTotal,
    remainingUpdateReceivable,

    // utility functions
    getColorByDescription,
    getDateOptions,
    isPartialPayment,

    resetTransactionData,

    // actions
    createTransaction,
    editTransaction,
    close,
    // checkIsSend,
    getTransactionByDate,
    fetchOustandingTransaction,

    fulfillmentOptions,
    onFulfillmentTypeChange,
} = useTransaction();

const isDark = computed(() => theme.global.current.value.dark);
const { isAdmin } = useAuth();
const {
  activePaymentMethods,
  loadActivePaymentMethods,
} = usePaymentMethod();
const warningShow = ref(false);

watch(
  transactionWarnings,
  (warnings) => {
    warningShow.value = Array.isArray(warnings) && warnings.length > 0;
  },
  { deep: true }
);

const {
  //computed
  customers,
  //function
  loadCustomerData,
  loadTopCustomerTransaction,
} = useCustomer();

const {
  //mItems,
  //loadMasterItemByType,
  mItemsGasIsi,
  loadMitemGasIsi,
} = useMasterItem();

watch(
  mItemsGasIsi,
  (newItems) => {
    if (newItems && newItems.length > 0 && !transactionData.item_id) {
      transactionData.item_id = Number(newItems[0].id);
    }
  },
  { immediate: true }
);

  /* -----------------------------------------------------*
   * LIFECYCLE                                            *
   * ---------------------------------------------------- */
onMounted(() => {
  onLoadCustomerData();
  onLoadTopCustomerTransaction();
 // onLoadMasterItemByType('ITEM');
  onLoadMasterItemGasIsi();
  onLoadPaymentMethods();
  onGetTransactionByDate();
  fetchOustandingTransaction();
});

watch(
  activePaymentMethods,
  (methods) => {
    if (!methods.length) return;

    const defaultMethod =
      methods.find((method) => method.code === 'CASH') ?? methods[0];

    if (!transactionData.payment_method_id) {
      transactionData.payment_method_id = defaultMethod.id;
    }

    if (DialogUpdate.value && !transactionUpdate.payment_method_id) {
      transactionUpdate.payment_method_id = defaultMethod.id;
    }
  },
  { immediate: true }
);

  /* -----------------------------------------------------*
   * CONSTANTS AND API's                                  *
   * ---------------------------------------------------- */
  const onPayInFullUpdate = () => {
    transactionUpdate.payment_method = 'CASH';
    transactionUpdate.paid_amount = calculatedUpdateTotal.value;
  };

  const onPayInFullCreate = () => {
    transactionData.payment_method = 'CASH';
    transactionData.paid_amount = calculatedTotal.value;
  };

  watch(() => transactionData.payment_method, (newVal) => {
    if (newVal === 'CASH') {
      transactionData.paid_amount = calculatedTotal.value;
    }
  });

  watch(() => transactionUpdate.payment_method, (newVal) => {
    if (newVal === 'CASH') {
      transactionUpdate.paid_amount = calculatedUpdateTotal.value;
    }
  });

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
        (postData.paid_amount !== null && postData.paid_amount !== undefined && Number(postData.paid_amount) >= calcTotal && calcTotal > 0)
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

      // Set readable title
      dateTitle.value = pickDate.value.toLocaleDateString("id-ID", {
        year: "numeric",
        month: "long",
        day: "numeric"
      });

      // Disable fields if selected date is today
      fieldDisabled.value =
        getDateOptions(new Date()) === formattedDate;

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

  // const onLoadMasterItemByType = async (type: string) => {
  //   try {
  //     await loadMasterItemByType(type);
  //   } catch (e) {
  //     validationError(e);
  //   }
  // };
  const onLoadMasterItemGasIsi = async () => {
    try {
      const data = await loadMitemGasIsi();
      const items = (data && data.length > 0) ? data : mItemsGasIsi.value;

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

  /* -----------------------------------------------------*
   * PAYMENT METHOD & STATUS HELPERS                      *
   * ---------------------------------------------------- */
  const getPaymentIcon = (item: any, value?: any): string => {
    return isPartialPayment(item, value) ? 'mdi-cash-minus' : 'mdi-cash-check';
  };

  const getPaymentIconColor = (item: any, value?: any): string => {
    if (isPartialPayment(item, value)) {
      return isDark.value ? 'amber-accent-3' : 'amber-darken-4';
    }
    return isDark.value ? 'teal-accent-3' : 'teal-darken-2';
  };

  const getPaymentChipColor = (item: any, value?: any): string => {
    return isPartialPayment(item, value) ? 'amber-darken-3' : 'teal';
  };

  const getPaymentLabel = (item: any, value?: any): string => {
    const raw = item?.raw || item || {};
    if (isPartialPayment(raw, value)) {
      if (raw.paid_amount !== undefined && raw.paid_amount !== null && Number(raw.paid_amount) > 0) {
        return 'Cicil (Belum Lunas)';
      }
      return 'Tempo / Cicil';
    }
    const pm = String(raw.payment_method || raw.paymentMethod || value || '').toUpperCase();
    if (pm === 'CASH' || !pm || pm === 'PARTIAL' || pm === 'TUNAI') {
      return 'Lunas';
    }
    return String(raw.payment_method || raw.paymentMethod || value);
  };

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
  background: linear-gradient(135deg, #00BCD4 0%, #26C6DA 100%);
  color: white;
}

.page-header-dark {
  background: linear-gradient(135deg, #00838F 0%, #0097A7 100%);
  color: white;
}

/* Card Styles */
.form-card-light, .list-card-light, .dialog-card-light {
  background-color: #ffffff !important;
  border: 1px solid #e2e8f0 !important;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.04) !important;
  transition: box-shadow 0.25s ease;
}

.form-card-dark, .list-card-dark, .dialog-card-dark {
  background-color: #1e1e24 !important;
  border: 1px solid rgba(255, 255, 255, 0.08) !important;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.25) !important;
  transition: box-shadow 0.25s ease;
}

.form-card-light:hover, .list-card-light:hover {
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.08) !important;
}

.form-card-dark:hover, .list-card-dark:hover {
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.35) !important;
}

.card-header-light {
  background-color: #00BCD4 !important;
  color: white !important;
  font-size: 1.15rem;
  font-weight: 600;
}

.card-header-dark {
  background-color: #00838F !important;
  color: white !important;
  font-size: 1.15rem;
  font-weight: 600;
}

.dialog-header-light {
  background-color: #00BCD4 !important;
  color: white !important;
  font-size: 1.2rem;
  font-weight: 600;
  padding: 16px 24px;
}

.dialog-header-dark {
  background-color: #00838F !important;
  color: white !important;
  font-size: 1.2rem;
  font-weight: 600;
  padding: 16px 24px;
}

/* Modern Table Light */
.modern-table-light {
  border-radius: 12px;
  overflow: hidden;
}
.modern-table-light :deep(.v-table__wrapper) {
  background-color: transparent !important;
}
.modern-table-light :deep(thead) {
  background-color: #f8fafc;
}
.modern-table-light :deep(th) {
  color: #475569 !important;
  font-weight: 600 !important;
  font-size: 0.8rem;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  border-bottom: 1px solid #e2e8f0 !important;
  padding: 12px 16px !important;
}
.modern-table-light :deep(td) {
  color: #1e293b !important;
  padding: 12px 16px !important;
  border-bottom: 1px solid #f1f5f9 !important;
}
.modern-table-light :deep(tbody tr:hover td) {
  background-color: #f0fdfa !important;
}

/* Modern Table Dark */
.modern-table-dark {
  border-radius: 12px;
  overflow: hidden;
}
.modern-table-dark :deep(.v-table__wrapper) {
  background-color: transparent !important;
}
.modern-table-dark :deep(thead) {
  background-color: rgba(255, 255, 255, 0.04);
}
.modern-table-dark :deep(th) {
  color: #cbd5e1 !important;
  font-weight: 600 !important;
  font-size: 0.8rem;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.08) !important;
  padding: 12px 16px !important;
}
.modern-table-dark :deep(td) {
  color: #f1f5f9 !important;
  padding: 12px 16px !important;
  border-bottom: 1px solid rgba(255, 255, 255, 0.05) !important;
}
.modern-table-dark :deep(tbody tr:hover td) {
  background-color: rgba(0, 188, 212, 0.12) !important;
}

/* Form Controls Adjustments for Dark Mode */
.modern-layout-dark :deep(.v-field__input) {
  color: #ffffff !important;
}
.modern-layout-dark :deep(.v-field__outline) {
  color: rgba(255, 255, 255, 0.18) !important;
}
.modern-layout-dark :deep(.v-field--focused .v-field__outline) {
  color: #00bcd4 !important;
}
.modern-layout-dark :deep(.v-field--variant-filled .v-field__overlay) {
  background-color: rgba(255, 255, 255, 0.06) !important;
}
.modern-layout-dark :deep(.v-label) {
  color: #94a3b8 !important;
}
.modern-layout-dark :deep(.v-checkbox .v-label) {
  color: #e2e8f0 !important;
}
.modern-layout-dark :deep(.v-messages) {
  color: #94a3b8 !important;
}

.modern-layout-dark .search-field {
  background-color: rgba(255, 255, 255, 0.1) !important;
  border-radius: 24px;
}
.modern-layout-dark .search-field :deep(.v-field__input),
.modern-layout-dark .search-field :deep(.v-label) {
  color: #ffffff !important;
}
.modern-layout-dark .search-field :deep(.v-icon) {
  color: #94a3b8 !important;
}

/* Partial Payment Box */
.partial-box--light {
  background-color: #fffbeb;
  border: 1px dashed #d97706;
  border-radius: 8px;
  padding: 12px 16px;
}

.partial-box--dark {
  background-color: rgba(217, 119, 6, 0.08);
  border: 1px dashed rgba(217, 119, 6, 0.4);
  border-radius: 8px;
  padding: 12px 16px;
}
</style>
