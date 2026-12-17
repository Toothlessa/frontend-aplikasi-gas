<template>
  <v-data-table-virtual
    :headers="headers"
    :items="items"
    :loading="loading"
    :class="isDark ? 'modern-table-dark' : 'modern-table-light'"
    item-value="id"
    height="340"
    :no-data-text="emptyText"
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

    <template #[`item.receivable`]="{ item }">
      <v-chip
        v-if="isReceivablePaid(item.receivable)"
        size="x-small"
        variant="tonal"
        color="teal-darken-2"
        prepend-icon="mdi-check-circle-outline"
      >
        LUNAS
      </v-chip>
      <v-chip
        v-else
        size="x-small"
        variant="tonal"
        color="orange-darken-3"
        prepend-icon="mdi-cash-clock"
      >
        Belum Lunas: {{ formatPrice(Number(item.receivable?.remaining_amount ?? 0)) }}
      </v-chip>
    </template>

    <template #[`item.actions`]="{ item }">
      <v-btn
        size="x-small"
        variant="tonal"
        :color="getType(item) === 'KIRIM' ? 'indigo-darken-2' : 'orange-darken-3'"
        @click="$emit('action', item)"
      >
        {{ getType(item) === 'KIRIM' ? 'Antar' : 'Ambil' }}
      </v-btn>
    </template>
  </v-data-table-virtual>
</template>

<script setup lang="ts">
import type { DashboardPendingTitipKirim, ReceivableSnapshot } from '@/types';
import { useGlobal } from '@/composables/useGlobal';

interface TableHeader {
  title: string;
  key: string;
  align?: 'start' | 'center' | 'end';
  sortable?: boolean;
}

defineProps<{
  items: DashboardPendingTitipKirim[];
  headers: TableHeader[];
  loading: boolean;
  emptyText: string;
  isDark: boolean;
}>();

defineEmits<{
  (e: 'action', item: DashboardPendingTitipKirim): void;
}>();

const { formatPrice } = useGlobal();

const getType = (item: DashboardPendingTitipKirim): string =>
  String(item.type ?? 'TITIP').toUpperCase();

const isReceivablePaid = (receivable?: ReceivableSnapshot | null) => {
  if (!receivable) return true;
  return (
    String(receivable.status).toUpperCase() === 'PAID' ||
    Number(receivable.remaining_amount) <= 0
  );
};

const statusColor = (status?: string) => {
  const s = String(status || '').toUpperCase();
  if (s === 'SELESAI' || s === 'TERKIRIM') return 'teal-darken-2';
  if (s === 'SEBAGIAN') return 'light-blue-darken-2';
  if (s === 'DITITIPKAN' || s === 'MENUNGGU') return 'orange-darken-3';
  return 'grey';
};

const formatDate = (date?: string) => {
  if (!date) return '-';
  const d = new Date(date);
  if (Number.isNaN(d.getTime())) return date;
  return d.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' });
};
</script>
