<template>
  <v-dialog v-model="localDialog" max-width="440px" persistent>
    <v-card
      class="surface-card overflow-hidden"
      :class="{ 'is-dark': isDark }"
      rounded="xl"
      elevation="12"
    >
      <div class="dialog-header pa-5 d-flex align-center ga-3">
        <v-avatar color="rgba(255, 255, 255, 0.18)" size="40" rounded="lg">
          <v-icon color="white" size="22">mdi-alert-circle-outline</v-icon>
        </v-avatar>
        <div class="text-subtitle-1 font-weight-bold text-white">
          {{ title }}
        </div>
      </div>

      <v-card-text class="pa-6 text-body-2">
        {{ message }}
      </v-card-text>

      <v-divider />

      <v-card-actions class="dialog-footer justify-end pa-4 ga-2">
        <v-btn
          variant="text"
          :color="isDark ? 'grey-lighten-1' : 'grey-darken-2'"
          rounded="lg"
          class="text-none"
          :loading="loadingButtonCancel"
          @click="$emit('cancel')"
        >
          Batal
        </v-btn>

        <v-btn
          color="teal-darken-1"
          variant="elevated"
          rounded="lg"
          prepend-icon="mdi-check-circle-outline"
          class="text-white text-none font-weight-bold px-5"
          :loading="loading"
          @click="$emit('confirm')"
        >
          Konfirmasi
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { useTheme } from 'vuetify';

const theme = useTheme();
const isDark = computed(() => theme.global.current.value.dark);

const props = defineProps<{
  dialog: boolean;
  title?: string;
  message?: string;
  loading: boolean;
  loadingButtonCancel: boolean;
}>();

const emit = defineEmits<{
  (e: 'confirm'): void;
  (e: 'cancel'): void;
  (e: 'update:dialog', val: boolean): void;
}>();

const localDialog = ref<boolean>(props.dialog);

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
</style>