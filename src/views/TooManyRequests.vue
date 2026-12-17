<template>
  <div class="rate-limit-page" :class="{ 'rate-limit-page--dark': isDark }">
    <div class="rate-limit-orb rate-limit-orb--top" />
    <div class="rate-limit-orb rate-limit-orb--bottom" />

    <v-container class="fill-height position-relative py-10">
      <v-row align="center" justify="center" class="fill-height">
        <v-col cols="12" sm="10" md="8" lg="6" xl="5">
          <v-card
            class="rate-limit-card mx-auto"
            :class="{ 'rate-limit-card--dark': isDark }"
            elevation="0"
            rounded="xl"
          >
            <div class="d-flex justify-center pt-8">
              <v-chip
                color="warning"
                variant="flat"
                size="small"
                class="status-chip text-uppercase font-weight-bold"
              >
                <v-icon start size="16">mdi-alert-octagon-outline</v-icon>
                429 • Too Many Requests
              </v-chip>
            </div>

            <v-card-item class="text-center pt-6 pb-0">
              <div class="warning-icon-shell mx-auto">
                <v-icon size="46" color="warning">mdi-timer-alert-outline</v-icon>
              </div>

              <v-card-title class="text-h4 font-weight-bold mt-6 title-text">
                Batas Permintaan Tercapai
              </v-card-title>

              <v-card-subtitle class="text-body-1 mt-3 message-text">
                {{ message }}
              </v-card-subtitle>
            </v-card-item>

            <v-card-text class="px-6 pb-8 pt-6">
              <div class="countdown-panel text-center">
                <div class="countdown-value">
                  {{ formattedCountdown }}
                </div>
                <div class="countdown-label">detik tersisa</div>

                <v-progress-linear
                  :model-value="progress"
                  color="warning"
                  height="8"
                  rounded
                  class="mt-5"
                />
              </div>

              <v-alert
                v-if="canRetry"
                type="success"
                variant="tonal"
                density="comfortable"
                class="mt-5 text-left"
                rounded="lg"
              >
                Waktu tunggu selesai. Anda sudah dapat mencoba lagi.
              </v-alert>

              <div class="d-flex flex-column flex-sm-row justify-center ga-3 mt-8">
                <v-btn
                  color="warning"
                  size="large"
                  rounded="pill"
                  prepend-icon="mdi-refresh"
                  :disabled="!canRetry"
                  @click="retry"
                >
                  Coba Lagi
                </v-btn>

                <v-btn
                  variant="outlined"
                  size="large"
                  rounded="pill"
                  prepend-icon="mdi-view-dashboard-outline"
                  @click="goToDashboard"
                >
                  Ke Dashboard
                </v-btn>
              </div>
            </v-card-text>
          </v-card>

          <p class="text-center text-caption mt-5 footnote-text">
            Halaman ini tidak memuat ulang data dari server secara otomatis.
          </p>
        </v-col>
      </v-row>
    </v-container>
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import { useTheme } from 'vuetify';
import {
  clearRateLimitPayload,
  readRateLimitPayload,
} from '@/utils/globalErrorNotifier';

const router = useRouter();
const theme = useTheme();
const payload = readRateLimitPayload();
const totalSeconds = Math.max(1, payload.retryAfter);
const elapsedSeconds = Math.max(
  0,
  Math.floor((Date.now() - payload.timestamp) / 1000)
);

const message = ref(payload.message);
const countdown = ref(Math.max(0, totalSeconds - elapsedSeconds));
let countdownTimer: number | undefined;

const isDark = computed(() => theme.global.current.value.dark);
const canRetry = computed(() => countdown.value === 0);
const formattedCountdown = computed(() =>
  String(countdown.value).padStart(2, '0')
);
const progress = computed(() => {
  const elapsed = Math.max(0, totalSeconds - countdown.value);
  return Math.min(100, (elapsed / totalSeconds) * 100);
});

const stopCountdown = () => {
  if (countdownTimer !== undefined) {
    window.clearInterval(countdownTimer);
    countdownTimer = undefined;
  }
};

const startCountdown = () => {
  if (countdown.value === 0) {
    return;
  }

  countdownTimer = window.setInterval(() => {
    countdown.value = Math.max(0, countdown.value - 1);

    if (countdown.value === 0) {
      stopCountdown();
    }
  }, 1000);
};

const retry = () => {
  if (!canRetry.value) {
    return;
  }

  clearRateLimitPayload();

  if (window.history.length > 1) {
    router.back();
    return;
  }

  router.replace('/');
};

const goToDashboard = () => {
  clearRateLimitPayload();
  router.replace('/');
};

onMounted(startCountdown);
onBeforeUnmount(stopCountdown);
</script>

<style scoped>
.rate-limit-page {
  position: relative;
  min-height: 100vh;
  overflow: hidden;
  background:
    radial-gradient(circle at 20% 15%, rgba(251, 140, 0, 0.16), transparent 32%),
    radial-gradient(circle at 82% 84%, rgba(37, 117, 252, 0.12), transparent 30%),
    linear-gradient(145deg, #f8fafc 0%, #fff7ed 48%, #f1f5f9 100%);
  color: #0f172a;
}

.rate-limit-page--dark {
  background:
    radial-gradient(circle at 20% 15%, rgba(251, 140, 0, 0.13), transparent 34%),
    radial-gradient(circle at 82% 84%, rgba(37, 117, 252, 0.14), transparent 32%),
    linear-gradient(145deg, #111214 0%, #17130f 52%, #101418 100%);
  color: #f8fafc;
}

.rate-limit-orb {
  position: absolute;
  border-radius: 999px;
  filter: blur(2px);
  opacity: 0.7;
  pointer-events: none;
}

.rate-limit-orb--top {
  top: -120px;
  right: -80px;
  width: 280px;
  height: 280px;
  background: rgba(251, 191, 36, 0.18);
}

.rate-limit-orb--bottom {
  bottom: -140px;
  left: -90px;
  width: 320px;
  height: 320px;
  background: rgba(59, 130, 246, 0.14);
}

.rate-limit-card {
  overflow: hidden;
  border: 1px solid rgba(251, 140, 0, 0.22);
  background: rgba(255, 255, 255, 0.88);
  box-shadow: 0 28px 80px rgba(148, 88, 15, 0.14);
  backdrop-filter: blur(18px);
}

.rate-limit-card--dark {
  border-color: rgba(251, 191, 36, 0.2);
  background: rgba(30, 30, 32, 0.9);
  box-shadow: 0 28px 80px rgba(0, 0, 0, 0.45);
}

.status-chip {
  letter-spacing: 0.08em;
}

.warning-icon-shell {
  display: grid;
  place-items: center;
  width: 92px;
  height: 92px;
  border: 1px solid rgba(251, 140, 0, 0.28);
  border-radius: 28px;
  background: linear-gradient(145deg, rgba(251, 191, 36, 0.2), rgba(251, 140, 0, 0.08));
}

.title-text {
  color: #14181f;
  letter-spacing: -0.03em;
}

.message-text {
  max-width: 30rem;
  margin-right: auto;
  margin-left: auto;
  line-height: 1.7;
  opacity: 1;
  color: #475569;
  white-space: normal;
}

.countdown-panel {
  padding: 1.5rem;
  border: 1px solid rgba(251, 140, 0, 0.2);
  border-radius: 24px;
  background: rgba(251, 191, 36, 0.08);
}

.countdown-value {
  font-size: clamp(3.4rem, 12vw, 5rem);
  font-weight: 800;
  line-height: 1;
  letter-spacing: -0.06em;
  color: #b45309;
  font-variant-numeric: tabular-nums;
}

.countdown-label {
  margin-top: 0.45rem;
  font-size: 0.9rem;
  font-weight: 600;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: #92400e;
}

.footnote-text {
  color: #64748b;
}

.rate-limit-page--dark .title-text {
  color: #f8fafc;
}

.rate-limit-page--dark .message-text {
  color: #cbd5e1;
}

.rate-limit-page--dark .countdown-panel {
  border-color: rgba(251, 191, 36, 0.24);
  background: rgba(251, 191, 36, 0.1);
}

.rate-limit-page--dark .countdown-value,
.rate-limit-page--dark .countdown-label {
  color: #fbbf24;
}

.rate-limit-page--dark .footnote-text {
  color: #94a3b8;
}

@media (max-width: 600px) {
  .countdown-panel {
    padding: 1.2rem;
  }
}
</style>
