<template>
  <v-app>
    <TheNavigation v-if="showNavigation" />
    <v-main>
      <router-view />
    </v-main>

    <SnackbarError
      v-model="globalErrorState.show"
      :messages="globalErrorState.messages"
      title="Terlalu Banyak Permintaan"
      color="amber-darken-3"
      :timeout="6000"
    />
  </v-app>
</template>

<script lang="ts">
import { computed, defineComponent, watch } from 'vue';
import TheNavigation from '@/components/sidebar/TheNavigation.vue';
import { SnackbarError } from '@/components/globalComponent';
import { globalErrorState } from '@/utils/globalErrorNotifier';
import { useStore } from 'vuex';
import { useRoute, useRouter } from 'vue-router';
import { RootState } from './store/types';

export default defineComponent({
  name: 'App',

  components: {
    TheNavigation,
    SnackbarError,
  },

  setup() {
    const store = useStore<RootState>();
    const router = useRouter();
    const route = useRoute();

    const autoLogout = store.state.auth.autoLogout;

    watch(
      () => store.state.auth.autoLogout,
      (newValue, oldValue) => {
        if (newValue && newValue !== oldValue) {
          router.replace('/login');
        }
      }
    );

    const showNavigation = computed(() => {
      return route.path !== '/login' && !route.meta?.hideTheNavigation;
    });

    return {
      autoLogout,
      showNavigation,
      globalErrorState,
    };
  },
});
</script>
