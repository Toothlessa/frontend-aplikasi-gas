<template>
  <TitipTabung />
</template>

<script lang="ts">
import { defineComponent } from 'vue';
import TitipTabung from '@/components/titiptabung/TitipTabung.vue';

export default defineComponent({
  name: 'TitipTabungView',
  components: {
    TitipTabung,
  },
});
</script>
