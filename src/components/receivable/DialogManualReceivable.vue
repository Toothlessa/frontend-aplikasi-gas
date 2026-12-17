<template>
  <v-dialog v-model="localDialog" max-width="760px" persistent scrollable>
    <v-card class="surface-card" :class="{ 'is-dark': isDark }" rounded="xl" elevation="12">
      <div class="dialog-header pa-5 d-flex align-center justify-space-between">
        <div class="d-flex align-center ga-3">
          <v-avatar color="rgba(255, 255, 255, 0.18)" size="42" rounded="lg">
            <v-icon color="white" size="24">mdi-playlist-plus</v-icon>
          </v-avatar>
          <div>
            <div class="text-subtitle-1 font-weight-bold text-white">Tambah Piutang Manual</div>
            <div class="text-caption text-white" style="opacity: 0.85;">
              Catat saldo awal / koreksi piutang di luar transaksi penjualan
            </div>
          </div>
        </div>
        <v-btn icon="mdi-close" variant="text" color="white" size="small" @click="$emit('close')" />
      </div>

      <v-card-text class="pa-6">
        <v-form ref="formRef" @submit.prevent="onSubmit">
          <v-row dense>
            <v-col cols="12">
              <v-autocomplete
                v-model="localForm.customer_id"
                :items="customers"
                item-title="customer_name"
                item-value="id"
                label="Customer"
                variant="outlined"
                density="comfortable"
                rounded="lg"
                prepend-inner-icon="mdi-account-outline"
                :rules="[requiredRule('Customer wajib dipilih')]"
              >
                <template #item="{ props, item }">
                  <v-list-item
                    v-bind="props"
                    :title="item.raw.customer_name"
                    :subtitle="item.raw.nik ? `NIK: ${item.raw.nik}` : undefined"
                  />
                </template>
              </v-autocomplete>
            </v-col>

            <v-col cols="12" sm="6">
              <v-text-field
                v-model="localForm.invoice_date"
                type="date"
                label="Tanggal Invoice"
                variant="outlined"
                density="comfortable"
                rounded="lg"
                prepend-inner-icon="mdi-calendar"
                :rules="[requiredRule('Tanggal invoice wajib diisi')]"
              />
            </v-col>

            <v-col cols="12" sm="6">
              <v-text-field
                v-model="localForm.due_date"
                type="date"
                label="Jatuh Tempo (opsional)"
                variant="outlined"
                density="comfortable"
                rounded="lg"
                prepend-inner-icon="mdi-calendar-clock"
                :rules="[dueDateRule]"
              />
            </v-col>

            <v-col cols="12" sm="6">
              <v-text-field
                v-model.number="localForm.total_amount"
                type="number"
                min="1"
                label="Nominal Piutang"
                variant="outlined"
                density="comfortable"
                rounded="lg"
                prepend-inner-icon="mdi-currency-usd"
                :rules="[totalRule]"
              />
            </v-col>

            <v-col cols="12" sm="6">
              <v-text-field
                v-model.number="localForm.paid_amount"
                type="number"
                min="0"
                label="Nominal Terbayar Awal (opsional)"
                variant="outlined"
                density="comfortable"
                rounded="lg"
                prepend-inner-icon="mdi-cash-check"
                :rules="[paidRule]"
              />
            </v-col>

            <v-col cols="12">
              <v-select
                v-model="localForm.payment_method_id"
                :items="paymentMethods"
                item-title="name"
                item-value="id"
                label="Metode Pembayaran Awal (jika ada pembayaran)"
                variant="outlined"
                density="comfortable"
                rounded="lg"
                prepend-inner-icon="mdi-credit-card-outline"
                clearable
              />
            </v-col>

            <v-col cols="12">
              <v-textarea
                v-model="localForm.notes"
                label="Catatan / Keterangan"
                placeholder="Misal: saldo awal piutang dari pembukuan lama"
                variant="outlined"
                density="comfortable"
                rounded="lg"
                rows="2"
                maxlength="100"
                counter="100"
                prepend-inner-icon="mdi-note-text-outline"
                :rules="[requiredRule('Catatan wajib diisi'), maxLengthRule(100)]"
              />
            </v-col>
          </v-row>

          <v-divider class="my-4" />

          <div class="d-flex align-center justify-space-between mb-2">
            <div class="d-flex align-center ga-2">
              <v-icon size="18" color="indigo">mdi-basket-outline</v-icon>
              <span class="text-subtitle-2 font-weight-bold">Rincian Item (opsional)</span>
            </div>
            <v-btn
              size="small"
              variant="tonal"
              color="indigo"
              rounded="lg"
              prepend-icon="mdi-plus"
              @click="addItem"
            >
              Tambah Item
            </v-btn>
          </div>

          <div v-if="!localForm.items || localForm.items.length === 0" class="text-caption text-grey mb-2">
            Rincian item tidak wajib. Piutang manual tidak memotong stok gudang.
          </div>

          <v-row
            v-for="(row, index) in localForm.items"
            :key="index"
            dense
            align="center"
            class="mb-1"
          >
            <v-col cols="12" sm="5">
              <v-autocomplete
                v-model="row.item_id"
                :items="masterItems"
                item-title="item_name"
                item-value="id"
                label="Barang"
                variant="outlined"
                density="compact"
                rounded="lg"
                hide-details
                clearable
              />
            </v-col>
            <v-col cols="4" sm="2">
              <v-text-field
                v-model.number="row.qty"
                type="number"
                min="1"
                label="Qty"
                variant="outlined"
                density="compact"
                rounded="lg"
                hide-details
              />
            </v-col>
            <v-col cols="4" sm="3">
              <v-text-field
                v-model.number="row.price"
                type="number"
                min="0"
                label="Harga"
                variant="outlined"
                density="compact"
                rounded="lg"
                hide-details
              />
            </v-col>
            <v-col cols="4" sm="2" class="text-right">
              <v-btn
                icon="mdi-delete-outline"
                size="small"
                variant="text"
                color="error"
                @click="removeItem(index)"
              />
            </v-col>
          </v-row>

          <v-alert
            v-if="itemError"
            type="error"
            variant="tonal"
            density="compact"
            rounded="lg"
            class="mt-3"
          >
            {{ itemError }}
          </v-alert>
        </v-form>
      </v-card-text>

      <v-divider />

      <v-card-actions class="pa-4">
        <v-spacer />
        <v-btn variant="text" rounded="lg" :disabled="loading" @click="$emit('close')">
          Batal
        </v-btn>
        <v-btn
          class="primary-btn"
          rounded="lg"
          prepend-icon="mdi-content-save-outline"
          :loading="loading"
          @click="onSubmit"
        >
          Simpan Piutang
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue';
import { useTheme } from 'vuetify';
import type { ReceivableManualPayload } from '@/types';

interface CustomerOption {
  id: number;
  customer_name: string;
  nik?: string;
}

interface PaymentMethodOption {
  id: number;
  name: string;
  code: string;
}

interface MasterItemOption {
  id: number;
  item_name: string;
  item_code?: string;
  selling_price?: number | string;
}

const props = defineProps<{
  dialog: boolean;
  loading: boolean;
  form: ReceivableManualPayload;
  customers: CustomerOption[];
  paymentMethods: PaymentMethodOption[];
  masterItems: MasterItemOption[];
}>();

const emit = defineEmits<{
  (e: 'close'): void;
  (e: 'submit', payload: ReceivableManualPayload): void;
}>();

const theme = useTheme();
const isDark = computed(() => theme.global.current.value.dark);

const formRef = ref();
const itemError = ref('');
const localDialog = ref(props.dialog);
const localForm = reactive<ReceivableManualPayload>({
  customer_id: null,
  invoice_date: '',
  due_date: '',
  total_amount: 0,
  paid_amount: 0,
  notes: '',
  payment_method_id: null,
  items: [],
});

const cloneForm = (source: ReceivableManualPayload) => {
  Object.assign(localForm, {
    customer_id: source.customer_id ?? null,
    invoice_date: source.invoice_date ?? '',
    due_date: source.due_date ?? '',
    total_amount: source.total_amount ?? 0,
    paid_amount: source.paid_amount ?? 0,
    notes: source.notes ?? '',
    payment_method_id: source.payment_method_id ?? null,
    items: (source.items ?? []).map((item) => ({ ...item })),
  });
};

watch(
  () => props.dialog,
  (visible) => {
    localDialog.value = visible;
    if (visible) {
      cloneForm(props.form);
      itemError.value = '';
    }
  },
  { immediate: true }
);

watch(localDialog, (visible) => {
  if (!visible) {
    emit('close');
  }
});

const requiredRule = (message: string) => (value: unknown) =>
  (value !== null && value !== undefined && String(value).trim() !== '') || message;

const maxLengthRule = (max: number) => (value: unknown) =>
  !value || String(value).length <= max || `Maksimal ${max} karakter`;

const totalRule = (value: unknown) => Number(value) > 0 || 'Nominal piutang harus lebih dari 0';

const paidRule = (value: unknown) => {
  const paid = Number(value ?? 0);
  if (paid < 0) return 'Nominal terbayar tidak boleh negatif';
  if (paid > Number(localForm.total_amount ?? 0)) {
    return 'Nominal terbayar tidak boleh melebihi nominal piutang';
  }
  return true;
};

const dueDateRule = (value: unknown) => {
  if (!value) return true;
  if (!localForm.invoice_date) return true;
  return String(value) >= String(localForm.invoice_date)
    ? true
    : 'Jatuh tempo tidak boleh sebelum tanggal invoice';
};

const addItem = () => {
  if (!localForm.items) localForm.items = [];
  localForm.items.push({ item_id: null, qty: 1, price: 0 });
};

const removeItem = (index: number) => {
  localForm.items?.splice(index, 1);
};

const onSubmit = async () => {
  const result = await formRef.value?.validate();
  if (!result?.valid) return;

  itemError.value = '';
  const rows = localForm.items ?? [];

  for (const row of rows) {
    const touched = row.item_id || row.qty || row.price;
    if (!touched) continue;
    if (!row.item_id || Number(row.qty) < 1 || Number(row.price) < 0) {
      itemError.value =
        'Lengkapi rincian item: pilih barang, qty minimal 1, dan harga tidak boleh negatif.';
      return;
    }
  }

  emit('submit', {
    ...localForm,
    items: rows.filter((row) => row.item_id),
  });
};
</script>

<style scoped>
.surface-card {
  background-color: #ffffff !important;
  color: #0f172a !important;
  border: 1px solid #e2e8f0;
}

.surface-card.is-dark {
  background-color: #1e1e24 !important;
  color: #f4f4f5 !important;
  border-color: rgba(255, 255, 255, 0.08);
}

.dialog-header {
  background: linear-gradient(135deg, #4f46e5 0%, #9333ea 100%);
}

.primary-btn {
  background: linear-gradient(135deg, #4f46e5, #9333ea) !important;
  box-shadow: 0 6px 16px rgba(99, 102, 241, 0.35) !important;
  color: white !important;
  font-weight: 600;
  text-transform: none;
}
</style>
