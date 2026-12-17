<template>
  <v-data-table-virtual
    :headers="tableHeaders"
    :items="filteredItems"
    :loading="loading"
    loading-text="Memuat data master item..."
    :class="isDark ? 'modern-table-dark' : 'modern-table-light'"
    density="comfortable"
    fixed-header
    height="490px"
    hover
    item-value="id"
  >
    <!-- Item Name & Avatar -->
    <template #[`item.item_name`]="{ item }">
      <div class="d-flex align-center ga-2 py-2">
        <v-avatar
          size="34"
          rounded="lg"
          :color="isDark ? 'rgba(20, 184, 166, 0.14)' : 'teal-lighten-5'"
        >
          <v-icon size="18" color="teal-darken-1">
            {{ getRaw(item).item_type === 'ASSET' ? 'mdi-archive-outline' : 'mdi-gas-cylinder' }}
          </v-icon>
        </v-avatar>
        <span class="font-weight-bold text-body-2">
          {{ getRaw(item).item_name }}
        </span>
      </div>
    </template>

    <!-- Item Code -->
    <template #[`item.item_code`]="{ item }">
      <v-chip
        size="x-small"
        variant="outlined"
        :color="isDark ? 'grey-lighten-1' : 'blue-grey'"
        class="font-weight-bold"
      >
        {{ getRaw(item).item_code || '-' }}
      </v-chip>
    </template>

    <!-- Item Type -->
    <template #[`item.item_type`]="{ item }">
      <v-chip
        size="x-small"
        :color="getRaw(item).item_type === 'ASSET' ? 'indigo' : 'teal'"
        variant="tonal"
        class="font-weight-bold text-uppercase"
      >
        {{ getRaw(item).item_type || '-' }}
      </v-chip>
    </template>

    <!-- Selling Price -->
    <template #[`item.selling_price`]="{ item }">
      <span class="font-weight-bold text-teal-accent-4">
        {{ formatPrice(getRaw(item).selling_price) }}
      </span>
    </template>

    <!-- In Stock -->
    <template #[`item.in_stock`]="{ item }">
      <v-chip
        :color="isInStock(getRaw(item).in_stock) ? 'teal-darken-1' : 'red-darken-1'"
        variant="tonal"
        size="small"
        class="font-weight-bold"
      >
        <v-icon start size="14">
          {{ isInStock(getRaw(item).in_stock) ? 'mdi-check-circle-outline' : 'mdi-close-circle-outline' }}
        </v-icon>
        {{ isInStock(getRaw(item).in_stock) ? 'In Stock' : 'Out of Stock' }}
      </v-chip>
    </template>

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

    <!-- Actions -->
    <template #[`item.actions`]="{ item }">
      <div v-if="showActions" class="d-flex align-center justify-center ga-1">
        <v-tooltip text="Edit Item" location="top">
          <template #activator="{ props }">
            <v-btn
              v-bind="props"
              icon="mdi-pencil-outline"
              size="small"
              variant="tonal"
              :color="isDark ? 'teal-accent-3' : 'teal-darken-1'"
              :loading="loadingEditItem === String(getRaw(item).id)"
              @click="$emit('edit', getRaw(item))"
            />
          </template>
        </v-tooltip>

        <v-tooltip
          :text="isActive(getRaw(item).active_flag) ? 'Nonaktifkan Item' : 'Aktifkan Item'"
          location="top"
        >
          <template #activator="{ props }">
            <v-btn
              v-bind="props"
              :icon="isActive(getRaw(item).active_flag) ? 'mdi-toggle-switch-off-outline' : 'mdi-toggle-switch-outline'"
              size="small"
              variant="tonal"
              :color="isActive(getRaw(item).active_flag) ? 'amber-darken-2' : 'teal'"
              :loading="loadingDeactivateItem === String(getRaw(item).id)"
              @click="$emit('deactivate', getRaw(item))"
            />
          </template>
        </v-tooltip>
      </div>
    </template>

    <!-- No Data State -->
    <template #no-data>
      <div class="py-10 text-center">
        <v-icon size="46" color="grey" class="mb-2">mdi-package-variant-remove</v-icon>
        <div class="text-subtitle-1 font-weight-medium">Tidak ada data item ditemukan</div>
        <div class="text-caption text-grey">
          Coba ubah kata kunci pencarian atau filter status di atas.
        </div>
      </div>
    </template>
  </v-data-table-virtual>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useTheme } from 'vuetify';
import { useGlobal } from '@/composables/useGlobal';
import type { MasterItem, Header } from '@/types/MasterItem';

const theme = useTheme();
const isDark = computed(() => theme.global.current.value.dark);
const { formatPrice } = useGlobal();

const props = withDefaults(
  defineProps<{
    headers: Header<MasterItem>[];
    items: MasterItem[];
    search: string;
    loading: boolean;
    loadingEditItem: string | null;
    loadingDeactivateItem: string | null;
    showActions?: boolean;
  }>(),
  {
    showActions: true,
  }
);

defineEmits(['edit', 'deactivate']);

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const getRaw = (item: any): MasterItem => (item?.raw ? item.raw : item);

const isActive = (val: unknown): boolean =>
  val === true || val === 'Y' || val === 'y' || val === 1 || val === '1';

const isInStock = (val: unknown): boolean =>
  val === true || val === 'Y' || val === 'y' || val === 1 || val === '1';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const tableHeaders = computed(() => props.headers as any[]);

const filteredItems = computed(() => {
  const keyword = (props.search || '').toLowerCase().trim();
  if (!keyword) return props.items;

  return props.items.filter(
    (item) =>
      item.item_name?.toLowerCase().includes(keyword) ||
      item.item_code?.toLowerCase().includes(keyword) ||
      item.category_name?.toLowerCase().includes(keyword) ||
      item.item_type?.toLowerCase().includes(keyword)
  );
});
</script>

<style scoped>
/* =====================================================
   LIGHT & NEUTRAL CHARCOAL DARK TABLE
===================================================== */
.modern-table-light {
  background-color: #ffffff !important;
}

.modern-table-light :deep(.v-table__wrapper) {
  background-color: #ffffff !important;
}

.modern-table-light :deep(thead th) {
  background-color: #f8fafc !important;
  color: #475569 !important;
  font-weight: 700 !important;
  font-size: 0.78rem;
  text-transform: uppercase;
  letter-spacing: 0.4px;
  border-bottom: 1px solid #e2e8f0 !important;
}

.modern-table-light :deep(td) {
  color: #1e293b !important;
  font-size: 0.9rem;
  border-bottom: 1px solid #f1f5f9 !important;
}

.modern-table-light :deep(tbody tr:hover td) {
  background-color: #f0fdfa !important;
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
  font-size: 0.78rem;
  text-transform: uppercase;
  letter-spacing: 0.4px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.09) !important;
}

.modern-table-dark :deep(td) {
  background-color: transparent !important;
  color: #f4f4f5 !important;
  font-size: 0.9rem;
  border-bottom: 1px solid rgba(255, 255, 255, 0.05) !important;
}

.modern-table-dark :deep(tbody tr:hover td) {
  background-color: rgba(255, 255, 255, 0.04) !important;
}
</style>