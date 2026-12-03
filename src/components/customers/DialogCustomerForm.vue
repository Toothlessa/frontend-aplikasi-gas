<template>
  <v-dialog v-model="localDialog" max-width="600px" persistent>
    <v-card 
      class="dialog-card" 
      rounded="xl"
      :class="isDark ? 'dialog-card-dark' : 'dialog-card-light'"
    >
      <!-- Header -->
      <v-card-title 
        class="dialog-header"
        :class="isDark ? 'dialog-header-dark' : 'dialog-header-light'"
      >
        <v-icon size="26" class="mr-3">{{ isEdit ? 'mdi-account-edit-outline' : 'mdi-account-plus-outline' }}</v-icon>
        <span class="text-h6 font-weight-medium">
          {{ isEdit ? 'Edit Customer' : 'Add New Customer' }}
        </span>
      </v-card-title>

      <!-- Form Fields -->
      <v-card-text class="pa-6">
        <v-row dense>
          <v-col
            v-for="field in allFields"
            :key="field.model"
            cols="12"
            sm="6"
          >
            <v-text-field
              v-model="localItem[field.model]"
              :label="field.label"
              variant="outlined"
              density="comfortable"
              class="form-field"
            />
          </v-col>
        </v-row>
      </v-card-text>

      <!-- Actions -->
      <v-card-actions 
        class="dialog-actions"
        :class="isDark ? 'dialog-actions-dark' : 'dialog-actions-light'"
      >
        <v-btn
          variant="text"
          :class=" isDark ? 'cancel-btn-dark' : 'cancel-btn'"
          :loading="props.loadingButtonCancel"
          @click="$emit('close')"
        >
          Cancel
        </v-btn>
        <v-btn
          variant="elevated"
          class="save-btn"
          :loading="props.loadingButtonCreate"
          @click="$emit('submit', localItem)"
        >
          {{ isEdit ? 'Save Changes' : 'Create Customer' }}
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script setup lang="ts">
import { ref, reactive, watch, computed } from 'vue';
import { useTheme } from 'vuetify';
import type { Customer, CustomerField } from '@/types/Customer';

/*
* Use  (Light/Dark)Theme
*/
const theme = useTheme();
const isDark =  computed(() => theme.global.current.value.dark);

/* =========================================================
 * Props
 * Data yang diterima dari Parent (READ-ONLY)
 * ========================================================= */
const props = defineProps<{
  dialog: boolean;                 // kontrol buka/tutup dialog
  isEdit: boolean;                 // mode edit / create
  editedItem: Partial<Customer>;   // data customer yang diedit
  allFields: CustomerField[];      // konfigurasi field form
  loadingButtonCreate: boolean;    // kontrol loading button create
  loadingButtonCancel: boolean;    // kontrol loading button cancel
}>();

/* =========================================================
 * Emits
 * Event yang dikirim ke Parent
 * ========================================================= */
const emit = defineEmits<{
  (e: 'close'): void;
  (e: 'submit', item: Partial<Customer>): void;
  (e: 'update:dialog', val: boolean): void;
}>();

/* =========================================================
 * Local State
 * State internal component (boleh dimodifikasi)
 * ========================================================= */
const localDialog = ref<boolean>(props.dialog);
const localItem = reactive<Partial<Customer>>({});

/* =========================================================
 * Watchers
 * ========================================================= */

/**
 * Sinkronisasi data edit dari Parent ke form lokal
 * - Trigger saat dialog dibuka
 * - Trigger saat editedItem berubah
 */
watch(
  () => [props.dialog, props.editedItem],
  ([dialog, editedItem]) => {
    if (dialog && editedItem) {
      Object.assign(localItem, editedItem);
    }
  },
  { immediate: true }
);

/**
 * Sinkronisasi dialog dari Parent → Child
 * Jika parent mengubah dialog, localDialog ikut berubah
 */
watch(
  () => props.dialog,
  (val) => {
    localDialog.value = val;
  }
);

/**
 * Sinkronisasi dialog dari Child → Parent
 * Mendukung v-model:dialog
 */
watch(
  localDialog,
  (val) => {
    emit('update:dialog', val);
  }
);
</script>


<style scoped>
.dialog-card-light {
  box-shadow: 0 10px 30px -5px rgba(0,0,0,0.2) !important;
  background: #ffffff !important;
}

.dialog-card-dark {
  box-shadow: 0 10px 30px -5px rgba(0,0,0,0.5) !important;
  background: #1e1e24 !important;
  border: 1px solid rgba(255, 255, 255, 0.08) !important;
}

.dialog-header-light {
  background: linear-gradient(to right, #1e88e5, #42a5f5);
  color: white;
  padding: 16px 24px;
  display: flex;
  align-items: center;
}

.dialog-header-dark {
  background: linear-gradient(135deg, #1565C0 0%, #1976D2 100%);
  color: white;
  padding: 16px 24px;
  display: flex;
  align-items: center;
}

.form-field {
  margin-bottom: 12px;
}

.dialog-actions-light{
  padding: 16px 24px;
  background-color: #f7f9fa;
  border-top: 1px solid #e0e0e0;
  justify-content: flex-end;
}

.dialog-actions-dark{
  padding: 16px 24px;
  background-color: #1a1a20;
  border-top: 1px solid rgba(255, 255, 255, 0.08);
  justify-content: flex-end;
}

.cancel-btn {
  color: #555;
  margin-right: 8px;
}

.cancel-btn-dark{
  color: #cbd5e1;
  margin-right: 8px;
}

.save-btn {
  background-color: #1e88e5;
  color: white;
  font-weight: 500;
}
</style>