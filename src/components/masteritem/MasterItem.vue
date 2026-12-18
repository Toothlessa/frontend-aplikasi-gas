<template>
  <div class="master-item-page" :class="{ 'is-dark': isDark }">
    <v-container fluid class="py-6 px-4 px-md-6">
      <!-- ================= TOP HEADER ================= -->
      <div class="d-flex flex-wrap align-center justify-space-between ga-3 mb-5">
        <div>
          <div class="d-flex align-center ga-2">
            <h1 class="text-h5 font-weight-bold page-title">Master Item & Produk</h1>
            <v-chip size="x-small" color="teal" variant="tonal" class="font-weight-bold">
              CATALOG
            </v-chip>
          </div>
          <p class="text-body-2 page-subtitle mt-1 mb-0">
            Kelola daftar tabung gas, aset, kategori, harga modal (COGS), dan harga jual
          </p>
        </div>

        <div v-if="isAdmin" class="d-flex flex-wrap align-center ga-2">
          <v-btn
            variant="tonal"
            color="teal"
            rounded="lg"
            prepend-icon="mdi-shape-outline"
            class="text-none font-weight-semibold"
            @click="
              DialogOpenCategory = true;
              selectedCategory = {};
            "
          >
            Kelola Kategori
          </v-btn>

          <v-btn
            color="teal-darken-1"
            variant="elevated"
            rounded="lg"
            prepend-icon="mdi-plus-circle-outline"
            class="text-white text-none font-weight-bold px-4"
            @click="
              DialogOpenCreate = true;
              resetEditedItem();
              editedIndex = -1;
            "
          >
            Tambah Item Baru
          </v-btn>
        </div>
      </div>

      <!-- ================= KPI SUMMARY CARDS ================= -->
      <v-row class="mb-4">
        <v-col cols="12" sm="6" lg="3">
          <v-card class="kpi-card surface-card pa-4" elevation="0" rounded="xl">
            <div class="d-flex align-center justify-space-between">
              <div>
                <div class="text-caption font-weight-medium muted-text">Total Item Terdaftar</div>
                <div class="text-h5 font-weight-bold mt-1 card-heading">
                  {{ itemStats.total }}
                  <span class="text-body-2 font-weight-regular muted-text">Item</span>
                </div>
              </div>
              <v-avatar size="44" rounded="lg" :color="isDark ? 'rgba(20, 184, 166, 0.16)' : 'teal-lighten-5'">
                <v-icon color="teal-darken-1" size="24">mdi-package-variant-closed</v-icon>
              </v-avatar>
            </div>
          </v-card>
        </v-col>

        <v-col cols="12" sm="6" lg="3">
          <v-card class="kpi-card surface-card pa-4" elevation="0" rounded="xl">
            <div class="d-flex align-center justify-space-between">
              <div>
                <div class="text-caption font-weight-medium muted-text">Item Aktif</div>
                <div class="text-h5 font-weight-bold mt-1 text-teal-accent-4">
                  {{ itemStats.active }}
                  <span class="text-body-2 font-weight-regular muted-text">Aktif</span>
                </div>
              </div>
              <v-avatar size="44" rounded="lg" :color="isDark ? 'rgba(16, 185, 129, 0.16)' : 'green-lighten-5'">
                <v-icon color="green-darken-1" size="24">mdi-check-decagram-outline</v-icon>
              </v-avatar>
            </div>
          </v-card>
        </v-col>

        <v-col cols="12" sm="6" lg="3">
          <v-card class="kpi-card surface-card pa-4" elevation="0" rounded="xl">
            <div class="d-flex align-center justify-space-between">
              <div>
                <div class="text-caption font-weight-medium muted-text">Tersedia (In Stock)</div>
                <div class="text-h5 font-weight-bold mt-1 card-heading">
                  {{ itemStats.inStock }}
                  <span class="text-body-2 font-weight-regular muted-text">Item</span>
                </div>
              </div>
              <v-avatar size="44" rounded="lg" :color="isDark ? 'rgba(59, 130, 246, 0.16)' : 'blue-lighten-5'">
                <v-icon color="blue-darken-1" size="24">mdi-gas-cylinder</v-icon>
              </v-avatar>
            </div>
          </v-card>
        </v-col>

        <v-col cols="12" sm="6" lg="3">
          <v-card class="kpi-card surface-card pa-4" elevation="0" rounded="xl">
            <div class="d-flex align-center justify-space-between">
              <div>
                <div class="text-caption font-weight-medium muted-text">Total Kategori</div>
                <div class="text-h5 font-weight-bold mt-1 card-heading">
                  {{ categories.length }}
                  <span class="text-body-2 font-weight-regular muted-text">Kategori</span>
                </div>
              </div>
              <v-avatar size="44" rounded="lg" :color="isDark ? 'rgba(245, 158, 11, 0.16)' : 'amber-lighten-5'">
                <v-icon color="amber-darken-2" size="24">mdi-shape-outline</v-icon>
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
              <v-icon color="white" size="24">mdi-view-list-outline</v-icon>
            </v-avatar>
            <div>
              <div class="text-subtitle-1 font-weight-bold text-white">Daftar Master Item</div>
              <div class="text-caption text-white" style="opacity: 0.85;">
                Menampilkan {{ filteredItemsByStatus.length }} dari {{ mItems.length }} item terdaftar
              </div>
            </div>
          </div>

          <v-btn
            icon="mdi-refresh"
            variant="text"
            color="white"
            size="small"
            :loading="loading"
            title="Muat ulang data"
            @click="onLoadMasterItem"
          />
        </div>

        <!-- Filter & Search Bar -->
        <div class="px-5 py-4 d-flex flex-wrap align-center justify-space-between ga-3 filter-bar">
          <v-chip-group
            v-model="statusFilter"
            mandatory
            selected-class="text-teal-accent-4 font-weight-bold"
          >
            <v-chip value="ALL" size="small" variant="tonal" filter>Semua ({{ mItems.length }})</v-chip>
            <v-chip value="ACTIVE" size="small" variant="tonal" color="teal" filter>Aktif</v-chip>
            <v-chip value="IN_STOCK" size="small" variant="tonal" color="green" filter>In Stock</v-chip>
            <v-chip value="INACTIVE" size="small" variant="tonal" color="grey" filter>Nonaktif</v-chip>
          </v-chip-group>

          <v-text-field
            v-model="search"
            placeholder="Cari nama, kode, atau kategori item..."
            prepend-inner-icon="mdi-magnify"
            variant="outlined"
            density="compact"
            rounded="lg"
            hide-details
            clearable
            style="min-width: 260px;"
            class="modern-field"
          />
        </div>

        <v-divider :class="isDark ? 'border-opacity-25' : ''" />

        <!-- Master Item Table -->
        <TableItem
          :headers="headers"
          :items="filteredItemsByStatus"
          :search="search || ''"
          :loading="loading"
          :loadingEditItem="loadingDetailKey"
          :loadingDeactivateItem="loadingDeactivateKey"
          :showActions="isAdmin"
          @edit="editItem"
          @submit="onCreateItem"
          @deactivate="deactivateItem"
        />
      </v-card>

      <!-- Error & Success Snackbars -->
      <SnackbarError :messages="validationErrorMessages" v-model="validationShowError" :timeout="2500" />
      <SnackbarSuccess v-model="hasSaved" message="Perubahan berhasil disimpan!" :timeout="2500" />

      <!-- Create/Edit Master Item Dialog -->
      <DialogItemForm
        :loadingSave="loadingSaveButton"
        :loadingCancel="loadingCancelButton"
        :dialog="DialogOpenCreate"
        :isEdit="editedIndex !== -1"
        :editedItem="editedItem"
        :allFields="allFields"
        @close="close"
        @submit="onSubmit"
        @add-category="
          DialogOpenCategory = true;
          selectedCategory = {};
        "
      />

      <!-- Add New Category Dialog -->
      <DialogCategory
        :loadingSave="loadingSaveButton"
        :loadingCancel="loadingCancelButton"
        :dialog="DialogOpenCategory"
        :newCategory="selectedCategory"
        :search="searchCategory"
        @update:search="searchCategory = $event"
        :categories="categories"
        :headers="localHCategory"
        :loading="loading"
        @close="onCloseCategory"
        @submit="onCreateCategory"
        @deactivate="deactivateCategory"
        @updateCategory="onUpdateCategory"
      />

      <!-- Deactivate Item Dialog -->
      <DialogDeactivate
        :loadingSave="loadingSaveButton"
        :loadingCancel="loadingCancelButton"
        :dialog="dialogDeactivate"
        title="Ubah Status Item?"
        message="Apakah Anda yakin ingin mengubah status aktif item ini?"
        @confirm="onDeactivateItem"
        @cancel="close"
      />

      <!-- Deactivate Category Dialog -->
      <DialogDeactivate
        :loadingSave="loadingSaveButton"
        :loadingCancel="loadingCancelButton"
        :dialog="dialogDeactivateCategory"
        title="Ubah Status Kategori?"
        message="Apakah Anda yakin ingin mengubah status aktif kategori ini?"
        @confirm="onDeactivatedCategory"
        @cancel="close"
      />
    </v-container>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { useTheme } from 'vuetify';
import { SnackbarError, SnackbarSuccess } from '@/components/globalComponent';
import TableItem from './TableItem.vue';
import DialogItemForm from './DialogItemForm.vue';
import DialogCategory from './DialogCategory.vue';
import DialogDeactivate from './DialogDeactivate.vue';
import { headers, type CategoryItem, type MasterItem } from '@/types/MasterItem';
import { useMasterItem } from '@/composables/useMasterItem';
import { useCategoryItem } from '@/composables/useCategoryItem';
import { useGlobal } from '@/composables/useGlobal';
import { useAuth } from '@/composables/useAuth';

const theme = useTheme();
const isDark = computed(() => theme.global.current.value.dark);

const {
  validationErrorMessages,
  validationShowError,
  validationError,
} = useGlobal();

const { isAdmin } = useAuth();

const {
  dialogDeactivate,
  dialogDeactivateCategory,
  search,
  editedIndex,
  editedItem,
  defaultItem,
  allFields,
  mItems,
  createItem,
  loadMasterItem,
  loadCategories,
  deactiveItem,
  hasSaved,
  loading,
} = useMasterItem();

const {
  DialogOpenCategory,
  DialogOpenCreate,
  searchCategory,
  newCategory,
  selectedCategory,
  localHCategory,
  categories,
  createCategory,
  deactiveCategory,
  onUpdateCategory,
  onClose,
} = useCategoryItem();

const statusFilter = ref<'ALL' | 'ACTIVE' | 'IN_STOCK' | 'INACTIVE'>('ALL');

const isFlagTrue = (val: unknown): boolean =>
  val === true || val === 'Y' || val === 'y' || val === 1 || val === '1';

const itemStats = computed(() => {
  const list = mItems.value || [];
  return {
    total: list.length,
    active: list.filter((i) => isFlagTrue(i.active_flag)).length,
    inStock: list.filter((i) => isFlagTrue(i.in_stock)).length,
  };
});

const filteredItemsByStatus = computed(() => {
  const list = mItems.value || [];
  if (statusFilter.value === 'ACTIVE') {
    return list.filter((i) => isFlagTrue(i.active_flag));
  }
  if (statusFilter.value === 'IN_STOCK') {
    return list.filter((i) => isFlagTrue(i.in_stock));
  }
  if (statusFilter.value === 'INACTIVE') {
    return list.filter((i) => !isFlagTrue(i.active_flag));
  }
  return list;
});

onMounted(() => {
  onLoadMasterItem();
  onLoadCategories();
});

const loadingSaveButton = ref<boolean>(false);
const loadingCancelButton = ref<boolean>(false);
const loadingDetailKey = ref<string | null>(null);
const loadingDeactivateKey = ref<string | null>(null);

const editItem = (item: MasterItem) => {
  loadingDetailKey.value = `${item.id}`;
  setTimeout(() => {
    loadingDetailKey.value = null;
  }, 300);
  editedIndex.value = mItems.value.indexOf(item);
  Object.assign(editedItem, item);
  DialogOpenCreate.value = true;
};

const close = () => {
  loadingCancelButton.value = true;
  setTimeout(() => {
    loadingCancelButton.value = false;
    DialogOpenCreate.value = false;
    dialogDeactivate.value = false;
    dialogDeactivateCategory.value = false;
    editedIndex.value = -1;
  }, 250);
};

const resetEditedItem = () => {
  Object.assign(editedItem, defaultItem);
};

const onSubmit = (item: Partial<MasterItem>) => {
  Object.assign(editedItem, item);
  onCreateItem();
};

const deactivateItem = (item: MasterItem) => {
  loadingDeactivateKey.value = `${item.id}`;
  setTimeout(() => {
    loadingDeactivateKey.value = null;
  }, 300);
  Object.assign(editedItem, item);
  dialogDeactivate.value = true;
};

const deactivateCategory = (item: CategoryItem) => {
  Object.assign(newCategory, item);
  dialogDeactivateCategory.value = true;
};

const onLoadMasterItem = async () => {
  try {
    await loadMasterItem();
  } catch (e) {
    validationError(e);
  }
};

const onLoadCategories = async () => {
  try {
    await loadCategories();
  } catch (e) {
    validationError(e);
  }
};

const onCreateItem = async () => {
  loadingSaveButton.value = true;
  try {
    await createItem();
    DialogOpenCreate.value = false;
  } catch (e) {
    validationError(e);
  } finally {
    loadingSaveButton.value = false;
  }
};

const onDeactivateItem = async () => {
  loadingSaveButton.value = true;
  try {
    await deactiveItem();
    dialogDeactivate.value = false;
  } catch (e) {
    validationError(e);
  } finally {
    loadingSaveButton.value = false;
  }
};

const onCreateCategory = async (item: Partial<CategoryItem>) => {
  loadingSaveButton.value = true;
  try {
    await createCategory(item);
    newCategory.name = '';
    DialogOpenCategory.value = false;
  } catch (e) {
    validationError(e);
  } finally {
    loadingSaveButton.value = false;
  }
};

const onDeactivatedCategory = async () => {
  loadingSaveButton.value = true;
  try {
    await deactiveCategory();
    dialogDeactivateCategory.value = false;
  } catch (e) {
    validationError(e);
  } finally {
    loadingSaveButton.value = false;
  }
};

const onCloseCategory = () => {
  loadingCancelButton.value = true;
  setTimeout(() => {
    loadingCancelButton.value = false;
    onClose();
  }, 300);
};
</script>

<style scoped>
/* =====================================================
   PAGE & SURFACE (NEUTRAL CHARCOAL DARK MODE)
===================================================== */
.master-item-page {
  min-height: 100vh;
  background-color: #f8fafc;
  color: #0f172a;
  transition: background-color 0.25s ease, color 0.25s ease;
}

.master-item-page.is-dark {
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