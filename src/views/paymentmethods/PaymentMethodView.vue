<template>
  <v-container fluid class="pa-4">
    <v-card
      rounded="xl"
      elevation="0"
      :class="isDark ? 'page-card-dark' : 'page-card-light'"
    >
      <v-toolbar color="transparent" class="px-2">
        <v-toolbar-title
          :class="isDark ? 'text-white text-h6 font-weight-bold' : 'text-grey-darken-4 text-h6 font-weight-bold'"
        >
          <v-icon start color="teal-darken-1">mdi-credit-card-settings-outline</v-icon>
          Manajemen Metode Pembayaran
        </v-toolbar-title>
        <v-spacer />
        <v-btn
          variant="text"
          color="teal-darken-1"
          prepend-icon="mdi-refresh"
          :loading="loading"
          class="text-none mr-1"
          @click="onRefresh"
        >
          Refresh
        </v-btn>
        <v-btn
          color="teal-darken-1"
          variant="flat"
          prepend-icon="mdi-plus"
          class="text-none"
          @click="openCreate"
        >
          Tambah Metode
        </v-btn>
      </v-toolbar>

      <v-divider />

      <v-card-text class="pa-4">
        <v-row dense class="mb-3">
          <v-col cols="6" sm="3">
            <v-card variant="flat" rounded="lg" :class="isDark ? 'summary-card-dark' : 'summary-card-light'">
              <v-card-text class="pa-3">
                <div class="text-caption font-weight-medium">Total Metode</div>
                <div class="text-subtitle-1 font-weight-bold text-teal-darken-2 mt-1">
                  {{ paymentMethods.length }}
                </div>
              </v-card-text>
            </v-card>
          </v-col>
          <v-col cols="6" sm="3">
            <v-card variant="flat" rounded="lg" :class="isDark ? 'summary-card-dark' : 'summary-card-light'">
              <v-card-text class="pa-3">
                <div class="text-caption font-weight-medium">Aktif</div>
                <div class="text-subtitle-1 font-weight-bold text-green-darken-2 mt-1">
                  {{ activeCount }}
                </div>
              </v-card-text>
            </v-card>
          </v-col>
          <v-col cols="6" sm="3">
            <v-card variant="flat" rounded="lg" :class="isDark ? 'summary-card-dark' : 'summary-card-light'">
              <v-card-text class="pa-3">
                <div class="text-caption font-weight-medium">Nonaktif</div>
                <div class="text-subtitle-1 font-weight-bold text-grey-darken-2 mt-1">
                  {{ paymentMethods.length - activeCount }}
                </div>
              </v-card-text>
            </v-card>
          </v-col>
        </v-row>

        <v-data-table
          :headers="headers"
          :items="paymentMethods"
          :loading="loading"
          item-value="id"
          :class="isDark ? 'modern-table-dark' : 'modern-table-light'"
          no-data-text="Belum ada metode pembayaran."
        >
          <template #[`item.code`]="{ item }">
            <v-chip size="small" variant="tonal" color="teal-darken-2" class="font-weight-bold">
              {{ item.code }}
            </v-chip>
          </template>

          <template #[`item.name`]="{ item }">
            <span class="font-weight-medium">{{ item.name }}</span>
          </template>

          <template #[`item.is_active`]="{ item }">
            <v-chip
              size="small"
              variant="tonal"
              :color="item.is_active ? 'green-darken-2' : 'grey-darken-1'"
            >
              <v-icon start size="14">
                {{ item.is_active ? 'mdi-check-circle-outline' : 'mdi-minus-circle-outline' }}
              </v-icon>
              {{ item.is_active ? 'Aktif' : 'Nonaktif' }}
            </v-chip>
          </template>

          <template #[`item.sort_order`]="{ item }">
            {{ item.sort_order }}
          </template>

          <template #[`item.actions`]="{ item }">
            <v-btn
              icon
              size="small"
              variant="text"
              color="teal-darken-2"
              title="Edit metode"
              @click="openEdit(item)"
            >
              <v-icon size="20">mdi-pencil-outline</v-icon>
            </v-btn>
            <v-btn
              icon
              size="small"
              variant="text"
              color="red-darken-1"
              title="Nonaktifkan metode"
              :disabled="!item.is_active"
              @click="openDeactivate(item)"
            >
              <v-icon size="20">mdi-archive-off-outline</v-icon>
            </v-btn>
          </template>
        </v-data-table>
      </v-card-text>
    </v-card>

    <!-- Create / Edit Dialog -->
    <v-dialog v-model="dialogForm" max-width="480px" persistent>
      <v-card rounded="xl">
        <v-card-title class="text-white dialog-header">
          <v-icon start>
            {{ editingId ? 'mdi-pencil-outline' : 'mdi-plus-circle-outline' }}
          </v-icon>
          {{ editingId ? 'Edit Metode Pembayaran' : 'Tambah Metode Pembayaran' }}
        </v-card-title>

        <v-card-text class="pa-6">
          <v-text-field
            v-model="form.code"
            label="Kode"
            variant="outlined"
            hint="Contoh: CASH, TRANSFER, QRIS"
            persistent-hint
            class="mb-4"
            @update:model-value="onCodeChange"
          />
          <v-text-field
            v-model="form.name"
            label="Nama"
            variant="outlined"
            class="mb-4"
          />
          <v-text-field
            v-model.number="form.sort_order"
            label="Urutan Tampil"
            type="number"
            min="0"
            variant="outlined"
            class="mb-4"
          />
          <v-switch
            v-model="form.is_active"
            label="Aktif"
            color="teal-darken-1"
            hide-details
          />
        </v-card-text>

        <v-card-actions class="pa-4">
          <v-spacer />
          <v-btn variant="text" rounded="lg" @click="closeForm">Batal</v-btn>
          <v-btn
            color="teal-darken-1"
            variant="flat"
            rounded="lg"
            class="text-none"
            :loading="editingId ? loadingButtonUpdate : loadingButtonCreate"
            :disabled="isSaveDisabled"
            @click="onSave"
          >
            Simpan
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <!-- Deactivate Confirmation -->
    <v-dialog v-model="dialogDeactivate" max-width="420px" persistent>
      <v-card rounded="xl">
        <v-card-title class="text-white bg-red-darken-2">
          <v-icon start>mdi-alert-outline</v-icon>
          Nonaktifkan Metode
        </v-card-title>
        <v-card-text class="pt-5">
          Metode <strong>{{ selectedMethod?.name }}</strong> akan dinonaktifkan dan tidak
          lagi muncul pada form transaksi/pelunasan. Riwayat pembayaran tetap tersimpan.
        </v-card-text>
        <v-card-actions class="pa-4">
          <v-spacer />
          <v-btn variant="text" rounded="lg" @click="dialogDeactivate = false">Batal</v-btn>
          <v-btn
            color="red-darken-2"
            variant="flat"
            rounded="lg"
            class="text-none"
            :loading="loadingButtonUpdate"
            @click="onDeactivate"
          >
            Nonaktifkan
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <SnackbarError
      :messages="validationErrorMessages"
      v-model="validationShowError"
      :timeout="2500"
    />
    <SnackbarSuccess
      v-model="hasSaved"
      message="Data metode pembayaran berhasil disimpan!"
      :timeout="2500"
    />
  </v-container>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { useTheme } from 'vuetify';
import { usePaymentMethod } from '@/composables/usePaymentMethod';
import { useGlobal } from '@/composables/useGlobal';
import { SnackbarError, SnackbarSuccess } from '@/components/globalComponent';
import type { PaymentMethod, PaymentMethodPayload } from '@/types';

const theme = useTheme();
const isDark = computed(() => theme.global.current.value.dark);

const {
  form,
  paymentMethods,
  loading,
  loadingButtonCreate,
  loadingButtonUpdate,
  hasSaved,
  resetForm,
  setForm,
  loadPaymentMethods,
  createPaymentMethod,
  updatePaymentMethod,
  deactivatePaymentMethod,
} = usePaymentMethod();

const { validationError, validationErrorMessages, validationShowError } = useGlobal();

const dialogForm = ref(false);
const dialogDeactivate = ref(false);
const editingId = ref<number | null>(null);
const selectedMethod = ref<PaymentMethod | null>(null);

const headers = [
  { title: 'Kode', key: 'code', align: 'start' as const },
  { title: 'Nama', key: 'name', align: 'start' as const },
  { title: 'Status', key: 'is_active', align: 'center' as const },
  { title: 'Urutan', key: 'sort_order', align: 'end' as const },
  { title: 'Aksi', key: 'actions', align: 'center' as const, sortable: false },
];

const activeCount = computed(
  () => paymentMethods.value.filter((item) => item.is_active).length
);

const isSaveDisabled = computed(
  () => !form.code.trim() || !form.name.trim()
);

const onCodeChange = (value: string | number | null) => {
  form.code = String(value ?? '').toUpperCase();
};

const openCreate = () => {
  editingId.value = null;
  resetForm();
  dialogForm.value = true;
};

const openEdit = (item: PaymentMethod) => {
  editingId.value = item.id;
  setForm(item);
  dialogForm.value = true;
};

const closeForm = () => {
  dialogForm.value = false;
  editingId.value = null;
  resetForm();
};

const onSave = async () => {
  const payload: PaymentMethodPayload = {
    code: form.code.trim().toUpperCase(),
    name: form.name.trim(),
    is_active: form.is_active ?? true,
    sort_order: Number(form.sort_order ?? 0),
  };

  try {
    if (editingId.value) {
      await updatePaymentMethod(editingId.value, payload);
    } else {
      await createPaymentMethod(payload);
    }
    closeForm();
  } catch (error) {
    validationError(error);
  }
};

const openDeactivate = (item: PaymentMethod) => {
  selectedMethod.value = item;
  dialogDeactivate.value = true;
};

const onDeactivate = async () => {
  if (!selectedMethod.value) return;

  try {
    await deactivatePaymentMethod(selectedMethod.value.id);
    dialogDeactivate.value = false;
    selectedMethod.value = null;
  } catch (error) {
    validationError(error);
  }
};

const onRefresh = async () => {
  try {
    await loadPaymentMethods();
  } catch (error) {
    validationError(error);
  }
};

onMounted(onRefresh);
</script>

<style scoped>
.page-card-light {
  background-color: #ffffff;
  border: 1px solid #e2e8f0;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.04);
}

.page-card-dark {
  background-color: #1e1e24;
  border: 1px solid rgba(255, 255, 255, 0.08);
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.25);
}

.summary-card-light {
  background-color: #f0fdfa;
  border: 1px solid #99f6e4;
}

.summary-card-dark {
  background-color: rgba(20, 184, 166, 0.08);
  border: 1px solid rgba(20, 184, 166, 0.2);
}

.dialog-header {
  background: linear-gradient(135deg, #00897b, #26a69a);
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
  font-size: 0.78rem;
  text-transform: uppercase;
  letter-spacing: 0.4px;
  border-bottom: 1px solid #e2e8f0 !important;
}
.modern-table-light :deep(td) {
  color: #1e293b !important;
  border-bottom: 1px solid #f1f5f9 !important;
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
  font-size: 0.78rem;
  text-transform: uppercase;
  letter-spacing: 0.4px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.08) !important;
}
.modern-table-dark :deep(td) {
  color: #f1f5f9 !important;
  border-bottom: 1px solid rgba(255, 255, 255, 0.05) !important;
}
</style>
