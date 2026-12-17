<template>
  <v-dialog v-model="localDialog" max-width="600px" persistent>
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
              {{ isEdit ? 'mdi-account-edit-outline' : 'mdi-account-plus-outline' }}
            </v-icon>
          </v-avatar>
          <div>
            <div class="text-subtitle-1 font-weight-bold text-white">
              {{ isEdit ? 'Edit Data Pelanggan' : 'Tambah Pelanggan Baru' }}
            </div>
            <div class="text-caption text-white" style="opacity: 0.85;">
              Lengkapi identitas dan informasi kontak pelanggan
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
        <v-row dense>
          <v-col
            v-for="field in allFields"
            :key="field.model"
            cols="12"
            sm="6"
          >
            <div class="mb-3">
              <label class="field-label d-block mb-1">{{ field.label }}</label>
              <v-text-field
                v-model="localItem[field.model]"
                :placeholder="`Masukkan ${field.label}`"
                variant="outlined"
                density="comfortable"
                rounded="lg"
                hide-details="auto"
                clearable
                class="modern-field"
              />
            </div>
          </v-col>
        </v-row>
      </v-card-text>

      <v-divider />

      <!-- Actions -->
      <v-card-actions class="dialog-footer justify-end pa-4 ga-2">
        <v-btn
          variant="text"
          :color="isDark ? 'grey-lighten-1' : 'grey-darken-2'"
          rounded="lg"
          class="text-none"
          :loading="props.loadingButtonCancel"
          @click="$emit('close')"
        >
          Batal
        </v-btn>

        <v-btn
          color="teal-darken-1"
          variant="elevated"
          rounded="lg"
          prepend-icon="mdi-content-save-outline"
          class="text-white text-none font-weight-bold px-5"
          :loading="props.loadingButtonCreate"
          @click="$emit('submit', localItem)"
        >
          {{ isEdit ? 'Simpan Perubahan' : 'Buat Pelanggan' }}
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script setup lang="ts">
import { ref, reactive, watch, computed } from 'vue';
import { useTheme } from 'vuetify';
import type { Customer, CustomerField } from '@/types/Customer';

const theme = useTheme();
const isDark = computed(() => theme.global.current.value.dark);

const props = defineProps<{
  dialog: boolean;
  isEdit: boolean;
  editedItem: Partial<Customer>;
  allFields: CustomerField[];
  loadingButtonCreate: boolean;
  loadingButtonCancel: boolean;
}>();

const emit = defineEmits<{
  (e: 'close'): void;
  (e: 'submit', item: Partial<Customer>): void;
  (e: 'update:dialog', val: boolean): void;
}>();

const localDialog = ref<boolean>(props.dialog);
const localItem = reactive<Partial<Customer>>({});

watch(
  () => [props.dialog, props.editedItem],
  ([dialog, editedItem]) => {
    if (dialog && editedItem) {
      Object.assign(localItem, editedItem);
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
</style>