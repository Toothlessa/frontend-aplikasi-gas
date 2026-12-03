<template>
  <Receivable />
</template>

<script lang="ts">
import { defineComponent } from 'vue';
import Receivable from '@/components/receivable/Receivable.vue';

export default defineComponent({
  name: 'ReceivableView',
  components: {
    Receivable,
  },
});
</script>

