<template>
  <v-dialog v-model="localDialog" max-width="640px" persistent>
    <v-card
      class="surface-card overflow-hidden"
      :class="{ 'is-dark': isDark }"
      rounded="xl"
      elevation="12"
    >
      <!-- Unified Emerald/Teal Header -->
      <div class="dialog-header pa-5 d-flex align-center justify-space-between">
        <div class="d-flex align-center ga-3">
          <v-avatar color="rgba(255, 255, 255, 0.18)" size="42" rounded="lg">
            <v-icon color="white" size="24">mdi-account-plus-outline</v-icon>
          </v-avatar>
          <div>
            <div class="text-subtitle-1 font-weight-bold text-white">Kelola Owner Asset</div>
            <div class="text-caption text-white" style="opacity: 0.85;">
              Tambah atau perbarui data pemilik tabung / asset
            </div>
          </div>
        </div>

        <v-btn
          icon="mdi-close"
          variant="text"
          color="white"
          size="small"
          @click="handleClose"
        />
      </div>

      <!-- Form Fields -->
      <v-card-text class="pa-6">
        <label class="field-label d-block mb-1">
          Nama Owner <span class="text-error">*</span>
        </label>
        <div class="d-flex flex-wrap align-center ga-2">
          <v-text-field
            v-model="localOwner.name"
            placeholder="Contoh: Pangkalan Utama / Agen Bogor"
            variant="outlined"
            density="comfortable"
            rounded="lg"
            prepend-inner-icon="mdi-account-tie-outline"
            hide-details="auto"
            clearable
            class="modern-field flex-grow-1"
          />

          <v-btn
            color="teal-darken-1"
            variant="elevated"
            rounded="lg"
            height="48"
            prepend-icon="mdi-content-save-outline"
            class="text-white text-none font-weight-bold px-5"
            :loading="loadingButtonOwner"
            :disabled="!localOwner.name?.trim()"
            @click="handleSave"
          >
            {{ localOwner.id ? 'Update' : 'Simpan' }}
          </v-btn>
        </div>
      </v-card-text>

      <v-divider />

      <!-- Search Bar -->
      <div class="px-6 py-3 d-flex flex-wrap align-center justify-space-between ga-2 search-bar">
        <span class="text-caption font-weight-semibold muted-text">
          Daftar Owner ({{ filteredItems.length }})
        </span>
        <v-text-field
          v-model="search"
          placeholder="Cari nama owner..."
          variant="outlined"
          density="compact"
          rounded="lg"
          prepend-inner-icon="mdi-magnify"
          clearable
          hide-details
          style="max-width: 240px;"
          class="modern-field"
        />
      </div>

      <!-- Table -->
      <v-data-table-virtual
        :headers="headers as any"
        :items="filteredItems"
        :class="isDark ? 'modern-table-dark' : 'modern-table-light'"
        :loading="loadingOwner"
        loading-text="Memuat data owner..."
        density="comfortable"
        fixed-header
        height="270px"
        item-value="id"
        hover
      >

        <!-- Active Flag -->
      <template #[`item.active_flag`]="{ item }">
        <v-chip
          :color="isActive(getRaw(item).active_flag) ? 'green-darken-1' : 'grey'"
          variant="tonal"
          size="small"
          class="font-weight-bold"
        >
          {{ isActive(getRaw(item).active_flag) ? 'Active' : 'Inactive' }}
        </v-chip>
      </template>

        <template #[`item.actions`]="{ item }">
          <div class="d-flex align-center justify-center ga-1">
            <v-tooltip text="Edit Owner" location="top">
              <template #activator="{ props }">
                <v-btn
                  v-bind="props"
                  icon="mdi-pencil-outline"
                  size="small"
                  variant="tonal"
                  color="teal"
                  @click="handleEdit(item)"
                />
              </template>
            </v-tooltip>

            <v-tooltip text="Nonaktifkan Owner" location="top">
              <template #activator="{ props }">
                <v-btn
                  v-bind="props"
                  icon="mdi-toggle-switch-off-outline"
                  size="small"
                  variant="tonal"
                  color="amber-darken-2"
                  @click="openDeactivateDialog(item)"
                />
              </template>
            </v-tooltip>
          </div>
        </template>
      </v-data-table-virtual>

      <v-divider />

      <v-card-actions class="dialog-footer justify-end pa-4">
        <v-btn
          variant="text"
          :color="isDark ? 'grey-lighten-1' : 'grey-darken-2'"
          rounded="lg"
          class="text-none"
          @click="handleClose"
        >
          Tutup
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>

  <DialogDeactivate
    :dialog="dialogDeactivate"
    title="Nonaktifkan Owner?"
    message="Apakah Anda yakin ingin menonaktifkan owner ini?"
    @confirm="onDeactivateConfirm"
    @cancel="dialogDeactivate = false"
  />

  <SnackbarError v-model="validationShowError" :messages="validationErrorMessages" :timeout="2500" />
</template>

<script setup lang="ts">
import { useOwner } from '@/composables/useOwner';
import { watch, computed, reactive, ref } from 'vue';
import type { Owner, HeaderOwner } from '@/types/Asset';
import DialogDeactivate from '@/components/globalComponent/DialogDeactivate.vue';
import { SnackbarError } from '@/components/globalComponent';
import { useGlobal } from '@/composables/useGlobal';

const props = defineProps<{
  dialog: boolean;
  owners: Owner[];
  headers: HeaderOwner[];
}>();

const emit = defineEmits<{
  (e: 'close'): void;
}>();

const {
  theme,
  validationError,
  validationErrorMessages,
  validationShowError,
} = useGlobal();

const isDark = computed(() => theme.global.current.value.dark);

const {
  loadingOwner,
  loadingButtonOwner,
  loadOwners,
  createOwner,
  updateOwner,
  deactivateOwner,
} = useOwner();

const dialogDeactivate = ref(false);
const localDialog = ref(props.dialog);
const search = ref('');
const selectedItem = ref<Owner | null>(null);
const localOwner = reactive<Partial<Owner>>({});

const defaultOwner: Partial<Owner> = {
  name: '',
  active_flag: true,
  inactive_date: '',
};

watch(
  () => props.dialog,
  (val) => {
    localDialog.value = val;
    if (val) {
      loadOwners();
      Object.assign(localOwner, defaultOwner);
      delete localOwner.id;
    }
  },
  { immediate: true }
);

const getRaw = (item: any): Owner => (item?.raw ? item.raw : item);
const isActive = (val: unknown): boolean =>
  val === true || val === 'Y' || val === 'y' || val === 1 || val === '1';

const filteredItems = computed(() => {
  if (!search.value) return props.owners;
  const keyword = search.value.toLowerCase();
  return props.owners.filter((item) =>
    item.name?.toLowerCase().includes(keyword)
  );
});

const handleEdit = (item: Owner) => {
  Object.assign(localOwner, item);
};

const openDeactivateDialog = (item: Owner) => {
  selectedItem.value = item;
  dialogDeactivate.value = true;
};

const handleClose = () => {
  emit('close');
  Object.assign(localOwner, defaultOwner);
  delete localOwner.id;
};

const handleSave = async () => {
  try {
    if (localOwner.id) {
      await updateOwner(localOwner as Owner);
    } else {
      await createOwner(localOwner);
    }
    Object.assign(localOwner, defaultOwner);
    delete localOwner.id;
    await loadOwners();
  } catch (e) {
    validationError(e);
  }
};

const onDeactivateConfirm = async () => {
  if (selectedItem.value) {
    try {
      await deactivateOwner(selectedItem.value.id);
      dialogDeactivate.value = false;
      await loadOwners();
    } catch (e) {
      validationError(e);
    }
  }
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
  box-shadow: 0 16px 36px -10px rgba(0, 0, 0, 0.65) !important;
}

.dialog-header {
  background: linear-gradient(135deg, #0d9488 0%, #10b981 100%);
}

.is-dark .dialog-header {
  background: linear-gradient(135deg, #0f766e 0%, #059669 100%);
  border-bottom: 1px solid rgba(255, 255, 255, 0.12);
}

.search-bar,
.dialog-footer {
  background-color: #f8fafc;
}

.is-dark .search-bar,
.is-dark .dialog-footer {
  background-color: #18181d;
}

.muted-text {
  color: #64748b;
}

.is-dark .muted-text {
  color: #a1a1aa;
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

.is-dark :deep(.modern-field .v-field__input),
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
  font-size: 0.76rem;
  text-transform: uppercase;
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
  font-size: 0.76rem;
  text-transform: uppercase;
  border-bottom: 1px solid rgba(255, 255, 255, 0.09) !important;
}

.modern-table-dark :deep(td) {
  background-color: transparent !important;
  color: #f4f4f5 !important;
  border-bottom: 1px solid rgba(255, 255, 255, 0.05) !important;
}

.modern-table-dark :deep(tbody tr:hover td) {
  background-color: rgba(255, 255, 255, 0.04) !important;
}
</style>