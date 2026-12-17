<template>
  <v-dialog v-model="localDialog" max-width="740px" persistent>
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
            <v-icon color="white" size="24">mdi-shape-plus</v-icon>
          </v-avatar>
          <div>
            <div class="text-subtitle-1 font-weight-bold text-white">Kelola Kategori Item</div>
            <div class="text-caption text-white" style="opacity: 0.85;">
              Tambah atau perbarui kategori serta prefix kode otomatis
            </div>
          </div>
        </div>

        <v-btn
          icon="mdi-close"
          variant="text"
          color="white"
          size="small"
          :loading="loadingCancel"
          @click="handleClose"
        />
      </div>

      <!-- Form -->
      <v-card-text class="pa-6">
        <v-row dense>
          <v-col cols="12" sm="7">
            <label class="field-label d-block mb-1">Nama Kategori *</label>
            <v-text-field
              v-model="localCategory.name"
              placeholder="Contoh: Tabung Gas"
              variant="outlined"
              density="comfortable"
              rounded="lg"
              prepend-inner-icon="mdi-tag-outline"
              hide-details="auto"
              clearable
              class="modern-field"
            />
          </v-col>

          <v-col cols="12" sm="5">
            <label class="field-label d-block mb-1">Prefix Kode *</label>
            <v-text-field
              v-model="localCategory.prefix"
              placeholder="Contoh: GAS"
              variant="outlined"
              density="comfortable"
              rounded="lg"
              prepend-inner-icon="mdi-pound"
              hide-details="auto"
              clearable
              class="modern-field"
            />
          </v-col>
        </v-row>

        <div class="d-flex justify-end ga-2 mt-4">
          <v-btn
            variant="text"
            :color="isDark ? 'grey-lighten-1' : 'grey-darken-2'"
            rounded="lg"
            class="text-none"
            :loading="loadingCancel"
            @click="handleClose"
          >
            Tutup
          </v-btn>
          <v-btn
            color="teal-darken-1"
            variant="elevated"
            rounded="lg"
            prepend-icon="mdi-content-save-outline"
            class="text-white text-none font-weight-bold px-5"
            :loading="loadingSave"
            :disabled="!localCategory.name?.trim() || !localCategory.prefix?.trim()"
            @click="handleSave"
          >
            Simpan Kategori
          </v-btn>
        </div>
      </v-card-text>

      <v-divider />

      <!-- Search Bar -->
      <div class="px-6 py-3 d-flex flex-wrap align-center justify-space-between ga-2 search-bar">
        <span class="text-caption font-weight-semibold muted-text">
          Daftar Kategori ({{ filteredItems.length }})
        </span>
        <v-text-field
          :model-value="search"
          @update:model-value="$emit('update:search', $event)"
          placeholder="Cari kategori..."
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
        :loading="loading"
        loading-text="Memuat kategori..."
        density="comfortable"
        fixed-header
        height="270px"
        item-value="id"
        hover
      >
        <template #[`item.prefix`]="{ item }">
          <v-chip size="x-small" variant="outlined" class="font-weight-bold">
            {{ getRaw(item).prefix || '-' }}
          </v-chip>
        </template>

        <template #[`item.active_flag`]="{ item }">
          <v-chip
            :color="isActive(getRaw(item).active_flag) ? 'teal-darken-1' : 'grey'"
            variant="tonal"
            size="small"
            class="font-weight-bold"
          >
            {{ isActive(getRaw(item).active_flag) ? 'Active' : 'Inactive' }}
          </v-chip>
        </template>

        <template #[`item.actions`]="{ item }">
          <div class="d-flex align-center justify-center ga-1">
            <v-tooltip text="Edit Kategori" location="top">
              <template #activator="{ props }">
                <v-btn
                  v-bind="props"
                  icon="mdi-pencil-outline"
                  size="small"
                  variant="tonal"
                  color="teal"
                  @click="$emit('updateCategory', getRaw(item))"
                />
              </template>
            </v-tooltip>

            <v-tooltip
              :text="isActive(getRaw(item).active_flag) ? 'Nonaktifkan Kategori' : 'Aktifkan Kategori'"
              location="top"
            >
              <template #activator="{ props }">
                <v-btn
                  v-bind="props"
                  :icon="isActive(getRaw(item).active_flag) ? 'mdi-toggle-switch-off-outline' : 'mdi-toggle-switch-outline'"
                  size="small"
                  variant="tonal"
                  color="amber-darken-2"
                  @click="$emit('deactivate', getRaw(item))"
                />
              </template>
            </v-tooltip>
          </div>
        </template>
      </v-data-table-virtual>
    </v-card>
  </v-dialog>
</template>

<script setup lang="ts">
import { ref, watch, reactive, computed } from 'vue';
import { useTheme } from 'vuetify';
import type { CategoryItem, HeaderCategory } from '@/types/MasterItem';

const theme = useTheme();
const isDark = computed(() => theme.global.current.value.dark);

const props = defineProps<{
  dialog: boolean;
  newCategory: Partial<CategoryItem>;
  search: string;
  categories: CategoryItem[];
  headers: HeaderCategory[];
  loading: boolean;
  loadingSave: boolean;
  loadingCancel: boolean;
}>();

const emit = defineEmits<{
  (e: 'close'): void;
  (e: 'submit', item: Partial<CategoryItem>): void;
  (e: 'updateCategory', item: CategoryItem): void;
  (e: 'deactivate', item: CategoryItem): void;
  (e: 'update:dialog', val: boolean): void;
  (e: 'update:search', search: string): void;
}>();

const localDialog = ref<boolean>(props.dialog);
const localCategory = reactive<Partial<CategoryItem>>({});

const defaultCategory: Partial<CategoryItem> = {
  id: 0,
  name: '',
  prefix: '',
  active_flag: 'Y',
  inactive_date: '',
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const getRaw = (item: any): CategoryItem => (item?.raw ? item.raw : item);

const isActive = (val: unknown): boolean =>
  val === true || val === 'Y' || val === 'y' || val === 1 || val === '1';

const filteredItems = computed(() => {
  const q = (props.search || '').toLowerCase().trim();
  if (!q) return props.categories;
  return props.categories.filter(
    (c) =>
      c.name?.toLowerCase().includes(q) ||
      c.prefix?.toLowerCase().includes(q)
  );
});

const handleSave = () => {
  emit('submit', { ...localCategory });
  Object.assign(localCategory, defaultCategory);
};

const handleClose = () => {
  Object.assign(localCategory, defaultCategory);
  emit('close');
};

watch(
  () => props.dialog,
  (val) => {
    localDialog.value = val;
    emit('update:dialog', val);
  }
);

watch(
  () => props.newCategory,
  (newVal) => {
    if (localDialog.value && newVal) {
      Object.assign(localCategory, defaultCategory, newVal);
    }
  },
  { immediate: true, deep: true }
);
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

.search-bar {
  background-color: #f8fafc;
}

.is-dark .search-bar {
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