<template>
  <v-snackbar
    v-model="model"
    :timeout="timeout"
    location="top right"
    :color="color"
    elevation="24"
    rounded="lg"
    multi-line
  >
    <div class="d-flex align-center">
      <v-icon size="22" class="mr-3">mdi-alert-circle-outline</v-icon>
      <div>
        <div class="font-weight-medium">{{ title }}</div>
        <ul class="text-caption mt-1 pl-1">
          <li v-for="(e, i) in messages" :key="i">{{ e }}</li>
        </ul>
      </div>
    </div>
    <template #actions>
      <v-btn icon variant="text" @click="model = false">
        <v-icon>mdi-close</v-icon>
      </v-btn>
    </template>
  </v-snackbar>
</template>

<script setup lang="ts">
import { computed } from 'vue';

/* -----------------------------------------------------*
 * PROPS                                                *
 * ---------------------------------------------------- */
const props = withDefaults(defineProps<{
  modelValue: boolean;
  messages: string[];
  timeout?: number;
  title?: string;
  color?: string;
}>(), {
  title: 'Error Occurred',
  color: 'red-darken-3',
});

/* -----------------------------------------------------*
 * EMITS                                                *
 * ---------------------------------------------------- */
const emit = defineEmits(['update:modelValue']);

/* -----------------------------------------------------*
 * COMPUTED                                             *
 * ---------------------------------------------------- */
const model = computed({
  get: () => props.modelValue,
  set: (val) => emit('update:modelValue', val),
});
</script>
