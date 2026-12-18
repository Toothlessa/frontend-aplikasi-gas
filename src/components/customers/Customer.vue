<template>
  <div class="customer-page" :class="{ 'is-dark': isDark }">
    <v-container fluid class="py-6 px-4 px-md-6">
      <!-- ================= TOP HEADER ================= -->
      <div class="d-flex flex-wrap align-center justify-space-between ga-3 mb-5">
        <div>
          <div class="d-flex align-center ga-2">
            <h1 class="text-h5 font-weight-bold page-title">Manajemen Pelanggan</h1>
            <v-chip size="x-small" color="teal" variant="tonal" class="font-weight-bold">
              CUSTOMERS
            </v-chip>
          </div>
          <p class="text-body-2 page-subtitle mt-1 mb-0">
            Kelola database pelanggan, alamat pengantaran, kontak, dan import data CSV
          </p>
        </div>

        <div v-if="isAdmin" class="d-flex flex-wrap align-center ga-2">
          <v-btn
            variant="tonal"
            color="teal"
            rounded="lg"
            prepend-icon="mdi-cloud-upload-outline"
            class="text-none font-weight-semibold"
            @click="DialogOpenUploadCustomer = true"
          >
            Import CSV
          </v-btn>

          <v-btn
            color="teal-darken-1"
            variant="elevated"
            rounded="lg"
            prepend-icon="mdi-account-plus-outline"
            class="text-white text-none font-weight-bold px-4"
            @click="DialogCreateCustomer"
          >
            Tambah Pelanggan
          </v-btn>
        </div>
      </div>

      <!-- ================= KPI SUMMARY CARDS ================= -->
      <v-row class="mb-4">
        <v-col cols="12" sm="4">
          <v-card class="kpi-card surface-card pa-4" elevation="0" rounded="xl">
            <div class="d-flex align-center justify-space-between">
              <div>
                <div class="text-caption font-weight-medium muted-text">Total Pelanggan</div>
                <div class="text-h5 font-weight-bold mt-1 card-heading">
                  {{ customerStats.total.toLocaleString('id-ID') }}
                  <span class="text-body-2 font-weight-regular muted-text">Akun</span>
                </div>
              </div>
              <v-avatar size="44" rounded="lg" :color="isDark ? 'rgba(20, 184, 166, 0.16)' : 'teal-lighten-5'">
                <v-icon color="teal-darken-1" size="24">mdi-account-group-outline</v-icon>
              </v-avatar>
            </div>
          </v-card>
        </v-col>

        <v-col cols="12" sm="4">
          <v-card class="kpi-card surface-card pa-4" elevation="0" rounded="xl">
            <div class="d-flex align-center justify-space-between">
              <div>
                <div class="text-caption font-weight-medium muted-text">Pelanggan Aktif</div>
                <div class="text-h5 font-weight-bold mt-1 text-teal-accent-4">
                  {{ customerStats.active.toLocaleString('id-ID') }}
                  <span class="text-body-2 font-weight-regular muted-text">Aktif</span>
                </div>
              </div>
              <v-avatar size="44" rounded="lg" :color="isDark ? 'rgba(16, 185, 129, 0.16)' : 'green-lighten-5'">
                <v-icon color="green-darken-1" size="24">mdi-account-check-outline</v-icon>
              </v-avatar>
            </div>
          </v-card>
        </v-col>

        <v-col cols="12" sm="4">
          <v-card class="kpi-card surface-card pa-4" elevation="0" rounded="xl">
            <div class="d-flex align-center justify-space-between">
              <div>
                <div class="text-caption font-weight-medium muted-text">Pelanggan Nonaktif</div>
                <div class="text-h5 font-weight-bold mt-1 card-heading">
                  {{ customerStats.inactive.toLocaleString('id-ID') }}
                  <span class="text-body-2 font-weight-regular muted-text">Nonaktif</span>
                </div>
              </div>
              <v-avatar size="44" rounded="lg" :color="isDark ? 'rgba(245, 158, 11, 0.16)' : 'amber-lighten-5'">
                <v-icon color="amber-darken-2" size="24">mdi-account-off-outline</v-icon>
              </v-avatar>
            </div>
          </v-card>
        </v-col>
      </v-row>

      <!-- ================= MAIN TABLE CARD ================= -->
      <v-card class="surface-card overflow-hidden" elevation="0" rounded="xl">
        <!-- Unified Emerald/Teal Card Header -->
        <div class="card-header px-6 py-4 d-flex flex-wrap align-center justify-space-between ga-3">
          <div class="d-flex align-center ga-3">
            <v-avatar color="rgba(255, 255, 255, 0.18)" size="42" rounded="lg">
              <v-icon color="white" size="24">mdi-card-account-details-outline</v-icon>
            </v-avatar>
            <div>
              <div class="text-subtitle-1 font-weight-bold text-white">Daftar Pelanggan</div>
              <div class="text-caption text-white" style="opacity: 0.85;">
                Menampilkan {{ filteredCustomersByStatus.length }} dari {{ customers.length }} pelanggan terdaftar
              </div>
            </div>
          </div>

          <v-btn
            icon="mdi-refresh"
            variant="text"
            color="white"
            size="small"
            :loading="loading"
            title="Muat ulang data pelanggan"
            @click="onLoadCustomerData"
          />
        </div>

        <!-- Filter & Search Bar -->
        <div class="px-5 py-4 d-flex flex-wrap align-center justify-space-between ga-3 filter-bar">
          <v-chip-group
            v-model="statusFilter"
            mandatory
            selected-class="text-teal-accent-4 font-weight-bold"
          >
            <v-chip value="ALL" size="small" variant="tonal" filter>
              Semua ({{ customers.length }})
            </v-chip>
            <v-chip value="ACTIVE" size="small" variant="tonal" color="teal" filter>
              Aktif ({{ customerStats.active }})
            </v-chip>
            <v-chip value="INACTIVE" size="small" variant="tonal" color="grey" filter>
              Nonaktif ({{ customerStats.inactive }})
            </v-chip>
          </v-chip-group>

          <v-text-field
            v-model="search"
            placeholder="Cari nama, telepon, atau alamat pelanggan..."
            prepend-inner-icon="mdi-magnify"
            variant="outlined"
            density="compact"
            rounded="lg"
            hide-details
            clearable
            style="min-width: 270px;"
            class="modern-field"
          />
        </div>

        <v-divider :class="isDark ? 'border-opacity-25' : ''" />

        <!-- Master Customer Table -->
        <TableCustomer
          :headers="headerCustomer"
          :items="filteredCustomersByStatus"
          :search="search || ''"
          :loading="loading"
          :loadingDetailCustomer="loadingDetailKey"
          :loadingDeactivateCustomer="loadingDeactivateKey"
          :showActions="isAdmin"
          @edit="editItem"
          @deactivate="deactiveCustomer"
        />
      </v-card>

      <!-- Error & Success Snackbars -->
      <SnackbarError :messages="validationErrorMessages" v-model="validationShowError" :timeout="2500" />
      <SnackbarSuccess v-model="hasSaved" message="Data pelanggan berhasil diperbarui!" :timeout="2500" />

      <!-- Create/Edit Customer Dialog -->
      <DialogCustomerForm
        :dialog="DialogOpenCreate"
        :is-edit="isEditMode"
        :edited-item="editedItem"
        :all-fields="allFields"
        :loading-button-create="loadingButtonCreate"
        :loading-button-cancel="loadingButtonCancel"
        @close="DialogClose"
        @submit="onCreateCustomer"
        @update="onUpdateCustomer"
      />

      <!-- Deactivate Confirmation Dialog -->
      <DialogDeactivate
        :dialog="DialogOpenDeactive"
        :loading="loading"
        :loading-button-cancel="loadingButtonCancel"
        title="Ubah Status Pelanggan?"
        message="Apakah Anda yakin ingin mengubah status aktif pelanggan ini?"
        @confirm="onDeactivateCustomer"
        @cancel="DialogClose"
      />

      <!-- Upload Customer Dialog -->
      <DialogUploadCustomer
        v-model:csvFile="csvFile"
        :dialog="DialogOpenUploadCustomer"
        :loading="uploading"
        :loading-button-cancel="loadingButtonCancel"
        @confirm="onUploadCustomer"
        @close="DialogClose"
      />
    </v-container>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { useTheme } from 'vuetify';
import { Customer } from '@/types/Customer';
import { SnackbarError, SnackbarSuccess } from '@/components/globalComponent';
import TableCustomer from './TableCustomer.vue';
import DialogCustomerForm from './DialogCustomerForm.vue';
import DialogDeactivate from './DialogDeactivate.vue';
import DialogUploadCustomer from './DialogUploadCustomer.vue';
import { useCustomer } from '@/composables/useCustomer';
import { useGlobal } from '@/composables/useGlobal';
import { useAuth } from '@/composables/useAuth';

const theme = useTheme();
const isDark = computed(() => theme.global.current.value.dark);

const {
  validationError,
  validationShowError,
  validationErrorMessages,
} = useGlobal();

const { isAdmin } = useAuth();

const {
  DialogOpenCreate,
  DialogOpenDeactive,
  DialogOpenUploadCustomer,
  DialogCreateCustomer,
  DialogClose,
  search,
  editedItem,
  editedIndex,
  csvFile,
  uploading,
  headerCustomer,
  allFields,
  customers,
  loading,
  loadingButtonCreate,
  loadingButtonCancel,
  loadingDetailKey,
  loadingDeactivateKey,
  hasSaved,
  isEditMode,
  createCustomer,
  updateCustomer,
  loadCustomerData,
  deactivateCustomer,
  uploadCustomer,
} = useCustomer();

const statusFilter = ref<'ALL' | 'ACTIVE' | 'INACTIVE'>('ALL');

const isFlagTrue = (val: unknown): boolean =>
  val === true || val === 'Y' || val === 'y' || val === 1 || val === '1';

const customerStats = computed(() => {
  const list = customers.value || [];
  const active = list.filter((c) => isFlagTrue(c.active_flag)).length;
  return {
    total: list.length,
    active,
    inactive: list.length - active,
  };
});

const filteredCustomersByStatus = computed(() => {
  const list = customers.value || [];
  if (statusFilter.value === 'ACTIVE') {
    return list.filter((c) => isFlagTrue(c.active_flag));
  }
  if (statusFilter.value === 'INACTIVE') {
    return list.filter((c) => !isFlagTrue(c.active_flag));
  }
  return list;
});

onMounted(() => {
  onLoadCustomerData();
});

const editItem = (item: Customer) => {
  loadingDetailKey.value = `${item.id}`;
  setTimeout(() => {
    loadingDetailKey.value = null;
  }, 300);
  editedIndex.value = customers.value.indexOf(item);
  Object.assign(editedItem, item);
  DialogOpenCreate.value = true;
};

const onCreateCustomer = async (item: Partial<Customer>) => {
  try {
    Object.assign(editedItem, item);
    if (isEditMode.value) {
      await updateCustomer();
    } else {
      await createCustomer();
    }
    DialogClose();
  } catch (e) {
    validationError(e);
  }
};

const onUpdateCustomer = async (item: Partial<Customer>) => {
  try {
    Object.assign(editedItem, item);
    await updateCustomer();
    DialogClose();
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

const deactiveCustomer = (item: Customer) => {
  loadingDeactivateKey.value = `${item.id}`;
  setTimeout(() => {
    loadingDeactivateKey.value = null;
  }, 300);
  Object.assign(editedItem, item);
  DialogOpenDeactive.value = true;
};

const onDeactivateCustomer = async () => {
  try {
    await deactivateCustomer();
    DialogClose();
  } catch (e) {
    validationError(e);
  }
};

const onUploadCustomer = async () => {
  try {
    if (!csvFile.value) {
      validationError('Silakan pilih file CSV terlebih dahulu.');
      return;
    }
    await uploadCustomer();
    DialogClose();
  } catch (e) {
    validationError(e);
  }
};
</script>

<style scoped>
/* =====================================================
   PAGE & SURFACE (NEUTRAL CHARCOAL DARK MODE)
===================================================== */
.customer-page {
  min-height: 100vh;
  background-color: #f8fafc;
  color: #0f172a;
  transition: background-color 0.25s ease, color 0.25s ease;
}

.customer-page.is-dark {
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

.is-dark :deep(.modern-field .v-field) {
  background-color: #141418;
}

.is-dark :deep(.modern-field .v-field__outline) {
  color: rgba(255, 255, 255, 0.16);
}

.is-dark :deep(.modern-field .v-field__input),
.is-dark :deep(.modern-field .v-icon) {
  color: #f4f4f5 !important;
}
</style>