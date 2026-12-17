<template>
  <v-dialog v-model="localDialog" max-width="620px" persistent>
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
            <v-icon color="white" size="24">
              {{ isEdit ? 'mdi-pencil-outline' : 'mdi-plus-box-outline' }}
            </v-icon>
          </v-avatar>
          <div>
            <div class="text-subtitle-1 font-weight-bold text-white">
              {{ isEdit ? 'Edit Master Item' : 'Tambah Master Item Baru' }}
            </div>
            <div class="text-caption text-white" style="opacity: 0.85;">
              Lengkapi nama, tipe, kategori, serta rincian harga item
            </div>
          </div>
        </div>

        <v-btn
          icon="mdi-close"
          variant="text"
          color="white"
          size="small"
          @click="$emit('close')"
        />
      </div>

      <!-- Form Fields -->
      <v-card-text class="pa-6">
        <div class="mb-4">
          <label class="field-label d-block mb-1">
            Nama Item <span class="text-error">*</span>
          </label>
          <v-text-field
            v-model="localItem.item_name"
            placeholder="Contoh: Gas LPG 12 Kg Bright Gas"
            variant="outlined"
            density="comfortable"
            rounded="lg"
            prepend-inner-icon="mdi-tag-text-outline"
            hide-details="auto"
            class="modern-field"
            clearable
          />
        </div>

        <v-row dense>
          <v-col
            v-for="field in allFields"
            :key="field.model"
            cols="12"
            sm="6"
          >
            <div class="mb-3">
              <label class="field-label d-block mb-1">{{ field.label }}</label>
              <v-autocomplete
                v-if="field.items"
                v-model="localItem[field.model]"
                :placeholder="`Pilih ${field.label}`"
                :items="field.items"
                :item-title="field.itemTitle"
                :item-value="field.itemValue"
                variant="outlined"
                density="comfortable"
                rounded="lg"
                hide-details="auto"
                clearable
                hide-no-data
                class="modern-field"
              />
              <v-text-field
                v-else
                v-model="localItem[field.model]"
                :placeholder="`Masukkan ${field.label}`"
                type="number"
                variant="outlined"
                density="comfortable"
                rounded="lg"
                prefix="Rp"
                hide-details="auto"
                clearable
                class="modern-field"
              />
            </div>
          </v-col>
        </v-row>

        <!-- Live Margin Preview -->
        <div v-if="marginPreview !== null" class="preview-box pa-3 rounded-lg mt-2">
          <div class="d-flex justify-space-between text-caption">
            <span class="muted-text">Estimasi Margin Keuntungan / Unit:</span>
            <strong :class="marginPreview >= 0 ? 'text-teal-accent-4' : 'text-red-darken-1'">
              {{ formatPrice(marginPreview) }}
            </strong>
          </div>
        </div>
      </v-card-text>

      <v-divider />

      <!-- Actions -->
      <v-card-actions class="dialog-footer px-5 py-4">
        <v-btn
          prepend-icon="mdi-shape-plus"
          color="teal"
          variant="tonal"
          rounded="lg"
          class="text-none font-weight-semibold"
          @click="$emit('add-category')"
        >
          Kelola Kategori
        </v-btn>

        <v-spacer />

        <v-btn
          variant="text"
          :color="isDark ? 'grey-lighten-1' : 'grey-darken-2'"
          rounded="lg"
          class="text-none"
          :loading="loadingCancel"
          @click="$emit('close')"
        >
          Batal
        </v-btn>

        <v-btn
          :loading="loadingSave"
          color="teal-darken-1"
          variant="elevated"
          rounded="lg"
          prepend-icon="mdi-content-save-outline"
          class="text-white text-none font-weight-bold px-5"
          @click="$emit('submit', localItem)"
        >
          {{ isEdit ? 'Simpan Perubahan' : 'Buat Item' }}
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script setup lang="ts">
import { ref, watch, reactive, computed } from 'vue';
import { useTheme } from 'vuetify';
import { useGlobal } from '@/composables/useGlobal';
import type { MasterItem, Field } from '@/types/MasterItem';

const theme = useTheme();
const isDark = computed(() => theme.global.current.value.dark);
const { formatPrice } = useGlobal();

const props = defineProps<{
  dialog: boolean;
  isEdit: boolean;
  editedItem: Partial<MasterItem>;
  allFields: Field[];
  loadingSave: boolean;
  loadingCancel: boolean;
}>();

const emit = defineEmits<{
  (e: 'close'): void;
  (e: 'submit', item: Partial<MasterItem>): void;
  (e: 'add-category'): void;
  (e: 'update:dialog', val: boolean): void;
}>();

const localDialog = ref<boolean>(props.dialog);
const localItem = reactive<Partial<MasterItem>>({});

const marginPreview = computed(() => {
  const cogs = Number(localItem.cost_of_goods_sold);
  const sell = Number(localItem.selling_price);
  if (!cogs && !sell) return null;
  return sell - cogs;
});

watch(
  () => [props.dialog, props.editedItem],
  ([dialog, newVal]) => {
    if (dialog && newVal) {
      Object.assign(localItem, newVal);
    }
  },
  { immediate: true }
);

watch(
  () => props.dialog,
  (val) => {
    localDialog.value = val;
  }
);

watch(localDialog, (val) => {
  emit('update:dialog', val);
});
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

.dialog-footer {
  background-color: #f8fafc;
}

.is-dark .dialog-footer {
  background-color: #18181d;
}

.preview-box {
  background-color: #f0fdfa;
  border: 1px solid #ccfbf1;
}

.is-dark .preview-box {
  background-color: rgba(20, 184, 166, 0.08);
  border-color: rgba(20, 184, 166, 0.22);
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
.is-dark :deep(.modern-field .v-field__prefix),
.is-dark :deep(.modern-field .v-icon) {
  color: #f4f4f5 !important;
}
</style>