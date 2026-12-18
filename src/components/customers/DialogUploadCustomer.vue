<template>
  <v-dialog v-model="localDialog" max-width="540px" persistent>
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
            <v-icon color="white" size="24">mdi-cloud-upload-outline</v-icon>
          </v-avatar>
          <div>
            <div class="text-subtitle-1 font-weight-bold text-white">
              Import Data Pelanggan (CSV)
            </div>
            <div class="text-caption text-white" style="opacity: 0.85;">
              Unggah file CSV untuk menambahkan data pelanggan secara massal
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

      <!-- Body -->
      <v-card-text class="pa-6">
        <label class="field-label d-block mb-1">
          Pilih File CSV <span class="text-error">*</span>
        </label>
        <v-file-input
          :model-value="props.csvFile"
          @update:model-value="handleFileUpdate"
          placeholder="Klik untuk memilih file .csv"
          accept=".csv, text/csv"
          prepend-icon=""
          prepend-inner-icon="mdi-file-delimited-outline"
          variant="outlined"
          density="comfortable"
          rounded="lg"
          hide-details="auto"
          class="modern-field mb-4"
          clearable
        />

        <v-progress-linear
          v-if="uploading"
          indeterminate
          color="teal-darken-1"
          height="6"
          class="mb-2 rounded-pill"
        />

        <div v-else class="info-box pa-3 rounded-lg d-flex align-center ga-2 text-caption">
          <v-icon size="18" color="teal-darken-1">mdi-information-outline</v-icon>
          <span class="muted-text">
            Pastikan format kolom pada file CSV sudah sesuai dengan template master pelanggan.
          </span>
        </div>
      </v-card-text>

      <v-divider />

      <!-- Actions -->
      <v-card-actions class="dialog-footer justify-end pa-4 ga-2">
        <v-btn
          variant="text"
          :color="isDark ? 'grey-lighten-1' : 'grey-darken-2'"
          rounded="lg"
          class="text-none"
          :loading="loadingButtonCancel"
          @click="$emit('close')"
        >
          Batal
        </v-btn>

        <v-btn
          variant="elevated"
          color="teal-darken-1"
          rounded="lg"
          prepend-icon="mdi-upload-outline"
          class="text-white text-none font-weight-bold px-5"
          :loading="uploading"
          :disabled="!props.csvFile || uploading"
          @click="$emit('confirm')"
        >
          Upload Sekarang
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script setup lang="ts">
import { ref, watch, computed } from 'vue';
import { useTheme } from 'vuetify';

const theme = useTheme();
const isDark = computed(() => theme.global.current.value.dark);

const props = defineProps<{
  dialog: boolean;
  csvFile: File | null;
  loading: boolean;
  loadingButtonCancel: boolean;
}>();

const emit = defineEmits<{
  (e: 'confirm'): void;
  (e: 'close'): void;
  (e: 'update:dialog', val: boolean): void;
  (e: 'update:csvFile', val: File | null): void;
}>();

const localDialog = ref<boolean>(props.dialog);
const uploading = computed<boolean>(() => props.loading);

watch(
  () => props.dialog,
  (val) => {
    localDialog.value = val;
  }
);

watch(localDialog, (val) => {
  if (val !== props.dialog) {
    emit('update:dialog', val);
  }
});

const handleFileUpdate = (file: File | File[] | null) => {
  const selected = Array.isArray(file) ? file[0] : file;
  emit('update:csvFile', selected ?? null);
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

.dialog-footer {
  background-color: #f8fafc;
}

.is-dark .dialog-footer {
  background-color: #18181d;
}

.info-box {
  background-color: #f0fdfa;
  border: 1px solid #ccfbf1;
}

.is-dark .info-box {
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
.is-dark :deep(.modern-field .v-icon) {
  color: #f4f4f5 !important;
}
</style>