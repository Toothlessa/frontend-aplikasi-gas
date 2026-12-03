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
        <v-icon size="26" class="mr-3">{{ isEdit ? 'mdi-pencil-outline' : 'mdi-plus-box-outline' }}</v-icon>
        <span class="text-h6 font-weight-medium">
          {{ isEdit ? 'Edit Item' : 'Create New Item' }}
        </span>
      </v-card-title>

      <!-- Form Fields -->
      <v-card-text class="pa-6">
        <v-text-field
          v-model="localItem.item_name"
          label="Item Name"
          variant="outlined"
          density="comfortable"
          prepend-inner-icon="mdi-tag-text-outline"
          class="form-field"
          clearable
        />

        <v-row dense>
          <v-col
            v-for="field in allFields"
            :key="field.model"
            cols="12"
            sm="6"
          >
            <v-autocomplete
              v-if="field.items"
              v-model="localItem[field.model]"
              :label="field.label"
              :items="field.items"
              :item-title="field.itemTitle"
              :item-value="field.itemValue"
              variant="outlined"
              density="comfortable"
              clearable
              hide-no-data
              class="form-field"
            />
            <v-text-field
              v-else
              v-model="localItem[field.model]"
              :label="field.label"
              variant="outlined"
              density="comfortable"
              clearable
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
          prepend-icon="mdi-shape-plus"
          :color="isDark ? 'cyan-accent-3': 'cyan-darken-1'" 
          variant="text"
          class="add-category-btn"
          @click="$emit('add-category')"
        >
          Add Category
        </v-btn>
        <v-spacer />
        <v-btn
          variant="text"
          :class="isDark ? 'cancel-btn-dark' : 'cancel-btn'"
          :loading="loadingCancel"
          @click="$emit('close')"
        >
          Cancel
        </v-btn>
        <v-btn
          :loading="loadingSave"
          color="cyan-darken-1"
          variant="elevated"
          class="save-btn"
          @click="$emit('submit', localItem)"
        >
          {{ isEdit ? 'Save Changes' : 'Create Item' }}
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script setup lang="ts">
import { ref, watch, reactive, computed } from 'vue';
import { useTheme } from 'vuetify';
import type { MasterItem, Field } from '@/types/MasterItem';

const theme = useTheme();
const isDark = computed(() => theme.global.current.value.dark);

/* ======================================================*
 * PROPS                                                  *
 * ======================================================*/
const props = defineProps<{
  dialog: boolean;
  isEdit: boolean;
  editedItem: Partial<MasterItem>;
  allFields: Field[];
  loadingSave: boolean;
  loadingCancel: boolean;
}>();

/* ======================================================*
 * EMITS                                                  *
 * ======================================================*/
const emit = defineEmits<{
  (e: 'close'): void;
  (e: 'submit', item: Partial<MasterItem>): void;
  (e: 'add-category'): void;
  (e: 'update:dialog', val: boolean): void;
}>();

/* ======================================================*
 * STATE — DIALOG                                         *
 * ======================================================*/
const localDialog = ref<boolean>(props.dialog);

/* ======================================================*
 * STATE — FORM ITEM                                      *
 * ======================================================*/
const localItem = reactive<Partial<MasterItem>>({});

/* ======================================================*
 * WATCHERS                                               *
 * ======================================================*/

// Populate localItem when dialog opens or editedItem changes
watch(
  () => [props.dialog, props.editedItem],
  ([dialog, newVal]) => {
    if (dialog && newVal) {
      Object.assign(localItem, newVal);
    }
  },
  { immediate: true }
);

// Sync dialog state from parent → local
watch(
  () => props.dialog,
  (val) => {
    localDialog.value = val;
  }
);

// Emit dialog state changes from local → parent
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
  border: 1px solid rgba(255, 255, 255, 008) !important;
}

.dialog-header-light {
  background: linear-gradient(135deg, #00BCD4 0%, #26C6DA 100%);
  color: white;
  padding: 16px 24px;
  display: flex;
  align-items: center;
}

.dialog-header-dark {
  background: linear-gradieng(135deg, #00838F 0%, #0097A7 100%);
  color: white;
  padding: 16px 24px;
  display: flex;
  align-items: center;
}

.form-field {
  margin-bottom: 12px;
}

.dialog-actions-light {
  padding: 16px 24px;
  background-color: #f7f9fa;
  border-top: 1px solid #e0e0e0;
  justify-content: flex-end;
}

.dialog-actions-dark {
  padding: 16px 24px;
  background-color: #1a1a20;
  border-top: 1px solid rgba(255, 255, 255, 0,08);
  justify-content: flex-end;
}

.cancel-btn {
  color: #555;
  margin-right: 8px;
}

.cancel-btn-dark {
  color: #cbd5e1;
  margin-right: 8px
}

.save-btn {
  background-color: #00BCD4;
  color: white;
  font-weight: 500;
}

.add-category-btn {
  color: #00BCD4;
}
</style>