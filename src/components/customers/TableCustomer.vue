<template>
  <v-data-table-virtual
    :headers="headers as any"
    :items="filteredItems"
    :loading="loading"
    loading-text="Memuat data pelanggan..."
    :class="isDark ? 'modern-table-dark' : 'modern-table-light'"
    density="comfortable"
    fixed-header
    height="490px"
    hover
    item-value="id"
  >
    <!-- Customer Name with Avatar -->
    <template #[`item.customer_name`]="{ item }">
      <div class="d-flex align-center ga-3 py-2">
        <v-avatar
          size="34"
          rounded="lg"
          :color="isDark ? 'rgba(20, 184, 166, 0.16)' : 'teal-lighten-5'"
        >
          <span class="text-caption font-weight-bold text-teal-darken-1">
            {{ getInitials(getRaw(item).customer_name) }}
          </span>
        </v-avatar>
        <span class="font-weight-bold text-body-2">
          {{ getRaw(item).customer_name }}
        </span>
      </div>
    </template>

    <!-- Active Flag -->
    <template #[`item.active_flag`]="{ item }">
      <v-chip
        :color="isActive(getRaw(item).active_flag) ? 'teal-darken-1' : 'grey'"
        variant="tonal"
        size="small"
        class="font-weight-bold"
      >
        <v-icon start size="14">
          {{ isActive(getRaw(item).active_flag) ? 'mdi-check-circle-outline' : 'mdi-minus-circle-outline' }}
        </v-icon>
        {{ isActive(getRaw(item).active_flag) ? 'Active' : 'Inactive' }}
      </v-chip>
    </template>

    <!-- Actions -->
    <template #[`item.actions`]="{ item }">
      <div v-if="showActions" class="d-flex align-center justify-center ga-1">
        <v-tooltip text="Edit Pelanggan" location="top">
          <template #activator="{ props }">
            <v-btn
              v-bind="props"
              icon="mdi-pencil-outline"
              size="small"
              variant="tonal"
              :color="isDark ? 'teal-accent-3' : 'teal-darken-1'"
              :loading="loadingDetailCustomer === String(getRaw(item).id)"
              @click="$emit('edit', getRaw(item))"
            />
          </template>
        </v-tooltip>

        <v-tooltip
          :text="isActive(getRaw(item).active_flag) ? 'Nonaktifkan Pelanggan' : 'Aktifkan Pelanggan'"
          location="top"
        >
          <template #activator="{ props }">
            <v-btn
              v-bind="props"
              :icon="isActive(getRaw(item).active_flag) ? 'mdi-toggle-switch-off-outline' : 'mdi-toggle-switch-outline'"
              size="small"
              variant="tonal"
              :color="isActive(getRaw(item).active_flag) ? 'amber-darken-2' : 'teal'"
              :loading="loadingDeactivateCustomer === String(getRaw(item).id)"
              @click="$emit('deactivate', getRaw(item))"
            />
          </template>
        </v-tooltip>
      </div>
    </template>

    <!-- No Data State -->
    <template #no-data>
      <div class="py-10 text-center">
        <v-icon size="46" color="grey" class="mb-2">mdi-account-search-outline</v-icon>
        <div class="text-subtitle-1 font-weight-medium">Tidak ada data pelanggan ditemukan</div>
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
import type { Customer, HeaderCustomer } from '@/types/Customer';

const theme = useTheme();
const isDark = computed(() => theme.global.current.value.dark);

const props = withDefaults(
  defineProps<{
    headers: HeaderCustomer[];
    items: Customer[];
    search: string;
    loading: boolean;
    loadingDetailCustomer: string | null;
    loadingDeactivateCustomer: string | null;
    showActions?: boolean;
  }>(),
  {
    showActions: true,
  }
);

defineEmits(['edit', 'deactivate']);

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const getRaw = (item: any): Customer => (item?.raw ? item.raw : item);

const isActive = (val: unknown): boolean =>
  val === true || val === 'Y' || val === 'y' || val === 1 || val === '1';

const getInitials = (name?: string): string => {
  const clean = (name || 'P').trim();
  const parts = clean.split(/\s+/);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }
  return clean.slice(0, 2).toUpperCase();
};

const filteredItems = computed(() => {
  const keyword = (props.search || '').toLowerCase().trim();
  if (!keyword) return props.items;

  return props.items.filter((item) =>
    Object.values(item).some((val) =>
      String(val ?? '').toLowerCase().includes(keyword)
    )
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