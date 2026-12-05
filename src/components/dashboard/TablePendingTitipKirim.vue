<template>
  <div>
    <v-toolbar color="transparent" density="compact" class="px-0">
      <v-toolbar-title
        :class="isDark ? 'text-orange-accent-2 text-h6 font-weight-bold' : 'text-orange-darken-3 text-h6 font-weight-bold'"
      >
        <v-icon start size="22" :color="isDark ? 'orange-accent-2' : 'orange-darken-3'">
          mdi-gas-cylinder
        </v-icon>
        Pending Titip / Kirim
      </v-toolbar-title>
      <v-spacer />
      <v-chip
        size="small"
        variant="tonal"
        :color="isDark ? 'orange-accent-2' : 'orange-darken-3'"
        prepend-icon="mdi-format-list-bulleted"
      >
        {{ items.length }} item
      </v-chip>
    </v-toolbar>

    <v-divider class="my-2" :style="isDark ? 'border-color: rgba(255,255,255,0.08);' : ''" />

    <v-row dense class="mb-2">
      <v-col cols="6" sm="3">
        <v-card variant="flat" rounded="lg" :class="isDark ? 'summary-card-dark' : 'summary-card-light'">
          <v-card-text class="pa-3">
            <div class="text-caption font-weight-medium">Titip Aktif</div>
            <div class="text-subtitle-1 font-weight-bold text-orange-darken-3 mt-1">
              {{ summary?.titip_active ?? 0 }}
            </div>
          </v-card-text>
        </v-card>
      </v-col>
      <v-col cols="6" sm="3">
        <v-card variant="flat" rounded="lg" :class="isDark ? 'summary-card-dark' : 'summary-card-light'">
          <v-card-text class="pa-3">
            <div class="text-caption font-weight-medium">Sisa Titip</div>
            <div class="text-subtitle-1 font-weight-bold text-orange-darken-3 mt-1">
              {{ summary?.titip_remaining ?? 0 }}
            </div>
          </v-card-text>
        </v-card>
      </v-col>
      <v-col cols="6" sm="3">
        <v-card variant="flat" rounded="lg" :class="isDark ? 'summary-card-dark' : 'summary-card-light'">
          <v-card-text class="pa-3">
            <div class="text-caption font-weight-medium">Kirim Aktif</div>
            <div class="text-subtitle-1 font-weight-bold text-indigo-darken-2 mt-1">
              {{ summary?.pengiriman_active ?? 0 }}
            </div>
          </v-card-text>
        </v-card>
      </v-col>
      <v-col cols="6" sm="3">
        <v-card variant="flat" rounded="lg" :class="isDark ? 'summary-card-dark' : 'summary-card-light'">
          <v-card-text class="pa-3">
            <div class="text-caption font-weight-medium">Sisa Kirim</div>
            <div class="text-subtitle-1 font-weight-bold text-indigo-darken-2 mt-1">
              {{ summary?.pengiriman_remaining ?? 0 }}
            </div>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>

    <div class="table-wrapper">
      <v-data-table-virtual
        :headers="headers"
        :items="items"
        :loading="loading"
        :class="isDark ? 'modern-table-dark' : 'modern-table-light'"
        item-value="id"
        height="390"
        no-data-text="Tidak ada data titip atau kirim."
      >
        <template #[`item.type`]="{ item }">
          <v-chip
            size="x-small"
            variant="flat"
            :color="getType(item) === 'KIRIM' ? 'indigo-darken-2' : 'orange-darken-3'"
          >
            <v-icon start size="12">
              {{ getType(item) === 'KIRIM' ? 'mdi-truck-delivery-outline' : 'mdi-gas-cylinder' }}
            </v-icon>
            {{ getType(item) }}
          </v-chip>
        </template>

        <template #[`item.tanggal_titip`]="{ item }">
          {{ formatDate(item.tanggal_titip) }}
        </template>

        <template #[`item.customer`]="{ item }">
          <div class="font-weight-medium">{{ item.customer?.customer_name || '-' }}</div>
          <div class="text-caption text-medium-emphasis">{{ item.customer?.phone || item.customer?.nik || '' }}</div>
        </template>

        <template #[`item.item`]="{ item }">
          <div>{{ item.item?.item_name || '-' }}</div>
          <div class="text-caption text-medium-emphasis">{{ item.item?.item_code || '' }}</div>
        </template>

        <template #[`item.jumlah`]="{ item }">
          {{ item.jumlah }}
        </template>

        <template #[`item.jumlah_diambil`]="{ item }">
          {{ item.jumlah_diambil }}
        </template>

        <template #[`item.sisa`]="{ item }">
          <v-chip
            size="x-small"
            variant="tonal"
            :color="Number(item.sisa) > 0 ? 'orange-darken-3' : 'teal-darken-2'"
          >
            {{ item.sisa }}
          </v-chip>
        </template>

        <template #[`item.status`]="{ item }">
          <v-chip size="x-small" variant="tonal" :color="statusColor(item.status)">
            {{ item.status || '-' }}
          </v-chip>
        </template>

        <template #[`item.actions`]="{ item }">
          <v-btn
            size="x-small"
            variant="tonal"
            :color="getType(item) === 'KIRIM' ? 'indigo-darken-2' : 'orange-darken-3'"
            @click="router.push(getType(item) === 'KIRIM' ? '/pengiriman' : '/titip-tabung')"
          >
            {{ getType(item) === 'KIRIM' ? 'Antar' : 'Ambil' }}
          </v-btn>
        </template>
      </v-data-table-virtual>
    </div>

    <SnackbarError
      :messages="validationErrorMessages"
      v-model="validationShowError"
      :timeout="2500"
    />
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted } from 'vue';
import { useTheme } from 'vuetify';
import { SnackbarError } from '@/components/globalComponent';
import { useDashboard } from '@/composables/useDashboard';
import { useGlobal } from '@/composables/useGlobal';
import type { DashboardPendingTitipKirim } from '@/types';
import { useRouter } from 'vue-router';

const theme = useTheme();
const isDark = computed(() => theme.global.current.value.dark);
const router = useRouter();

const {
  validationError,
  validationErrorMessages,
  validationShowError,
} = useGlobal();

const {
  pendingTitipKirim,
  pendingSummary,
  loadingPending,
  fetchPendingTitipKirim,
} = useDashboard();

const headers = [
  { title: 'Tipe', key: 'type', align: 'center' as const },
  { title: 'Tanggal', key: 'tanggal_titip', align: 'start' as const },
  { title: 'Customer', key: 'customer', align: 'start' as const },
  { title: 'Item', key: 'item', align: 'start' as const },
  { title: 'Jumlah', key: 'jumlah', align: 'end' as const },
  { title: 'Diambil', key: 'jumlah_diambil', align: 'end' as const },
  { title: 'Sisa', key: 'sisa', align: 'end' as const },
  { title: 'Status', key: 'status', align: 'center' as const },
  { title: 'Aksi', key: 'actions', align: 'center' as const, sortable: false },
];

const items = computed(() => pendingTitipKirim.value);
const summary = computed(() => pendingSummary.value);
const loading = computed(() => loadingPending.value);

const getType = (item: DashboardPendingTitipKirim): string =>
  String(item.type ?? 'TITIP').toUpperCase();

const statusColor = (status?: string) => {
  switch (String(status || '').toUpperCase()) {
    case 'PENDING':
    case 'DITITIPKAN':
    case 'AKTIF':
    case 'ACTIVE':
      return 'orange-darken-3';
    case 'SEBAGIAN':
      return 'amber-darken-3';
    case 'SELESAI':
    case 'DONE':
    case 'COMPLETED':
      return 'teal-darken-2';
    case 'DIBATALKAN':
    case 'CANCELLED':
      return 'red-darken-2';
    default:
      return 'grey';
  }
};

const formatDate = (value?: string) => {
  if (!value) return '-';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date);
};

const loadData = async () => {
  try {
    await fetchPendingTitipKirim();
  } catch (error) {
    validationError(error);
  }
};

onMounted(loadData);
</script>

<style scoped>
.summary-card-light {
  background-color: #fffaf0;
  border: 1px solid #fed7aa;
}

.summary-card-dark {
  background-color: rgba(249, 115, 22, 0.08);
  border: 1px solid rgba(249, 115, 22, 0.2);
}

.table-wrapper {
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
  font-size: 0.75rem;
  text-transform: uppercase;
  letter-spacing: 0.4px;
  border-bottom: 1px solid #e2e8f0 !important;
  padding: 10px 12px !important;
}
.modern-table-light :deep(td) {
  color: #1e293b !important;
  padding: 10px 12px !important;
  border-bottom: 1px solid #f1f5f9 !important;
  background-color: transparent !important;
}
.modern-table-light :deep(tbody tr:hover td) {
  background-color: #fff7ed !important;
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
  font-size: 0.75rem;
  text-transform: uppercase;
  letter-spacing: 0.4px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.08) !important;
  padding: 10px 12px !important;
}
.modern-table-dark :deep(td) {
  color: #f1f5f9 !important;
  padding: 10px 12px !important;
  border-bottom: 1px solid rgba(255, 255, 255, 0.05) !important;
  background-color: transparent !important;
}
.modern-table-dark :deep(tbody tr:hover td) {
  background-color: rgba(249, 115, 22, 0.12) !important;
}
</style>
