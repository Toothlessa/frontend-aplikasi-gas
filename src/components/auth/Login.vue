<template>
  <div class="login-page" :class="{ 'is-dark': isDark }">
    <!-- Top Bar: Theme Toggle -->
    <div class="theme-toggle">
      <v-btn
        :icon="isDark ? 'mdi-weather-sunny' : 'mdi-weather-night'"
        variant="tonal"
        size="small"
        rounded="lg"
        :color="isDark ? 'amber-lighten-2' : 'teal-darken-1'"
        :title="isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'"
        @click="toggleTheme"
      />
    </div>

    <!-- Ambient Background -->
    <div class="bg-glow glow-1"></div>
    <div class="bg-glow glow-2"></div>
    <div class="grid-pattern"></div>

    <v-container class="fill-height position-relative py-8">
      <v-row justify="center" align="center">
        <v-col cols="12" sm="10" md="9" lg="8" xl="7">
          <v-card class="login-shell overflow-hidden" elevation="0" rounded="xl">
            <v-row no-gutters>
              <!-- ================= LEFT BRANDING PANEL (DESKTOP) ================= -->
              <v-col
                cols="12"
                md="5"
                class="brand-panel pa-8 d-none d-md-flex flex-column justify-space-between"
              >
                <div>
                  <div class="d-flex align-center ga-3 mb-8">
                    <div class="logo-box">
                      <v-icon icon="mdi-gas-cylinder" size="26" color="teal-darken-2" />
                    </div>
                    <div>
                      <div class="text-subtitle-1 font-weight-bold text-white leading-tight">
                        Aplikasi Gas
                      </div>
                      <div class="text-caption text-white" style="opacity: 0.8;">
                        ERP &amp; Distribusi LPG
                      </div>
                    </div>
                  </div>

                  <h1 class="text-h5 font-weight-bold text-white mb-3" style="line-height: 1.3;">
                    Kelola stok, penjualan &amp; distribusi lebih terukur.
                  </h1>
                  <p class="text-body-2 text-white mb-0" style="opacity: 0.88;">
                    Pantau pergerakan tabung gas, titip/kirim pelanggan, dan piutang harian dalam satu sistem terpadu.
                  </p>
                </div>

                <!-- Feature Highlights -->
                <div class="d-flex flex-column ga-3 mt-8">
                  <div class="feature-item d-flex align-center ga-3">
                    <v-avatar size="30" rounded="lg" color="rgba(255, 255, 255, 0.16)">
                      <v-icon size="16" color="white">mdi-chart-timeline-variant</v-icon>
                    </v-avatar>
                    <span class="text-caption font-weight-medium text-white">
                      Monitoring stok &amp; omzet realtime
                    </span>
                  </div>

                  <div class="feature-item d-flex align-center ga-3">
                    <v-avatar size="30" rounded="lg" color="rgba(255, 255, 255, 0.16)">
                      <v-icon size="16" color="white">mdi-truck-delivery-outline</v-icon>
                    </v-avatar>
                    <span class="text-caption font-weight-medium text-white">
                      Kontrol titip tabung &amp; jadwal antar
                    </span>
                  </div>

                  <div class="feature-item d-flex align-center ga-3">
                    <v-avatar size="30" rounded="lg" color="rgba(255, 255, 255, 0.16)">
                      <v-icon size="16" color="white">mdi-shield-check-outline</v-icon>
                    </v-avatar>
                    <span class="text-caption font-weight-medium text-white">
                      Rekap piutang &amp; pembayaran akurat
                    </span>
                  </div>
                </div>
              </v-col>

              <!-- ================= RIGHT FORM PANEL ================= -->
              <v-col cols="12" md="7" class="form-panel">
                <v-window v-model="step" class="auth-window">
                  <v-window-item :value="1">
                    <v-card-text class="auth-content">
                      <!-- Mobile Brand Header -->
                      <div class="d-flex d-md-none align-center ga-3 mb-6">
                        <div class="mobile-logo">
                          <v-icon icon="mdi-gas-cylinder" size="24" color="white" />
                        </div>
                        <div>
                          <div class="text-subtitle-1 font-weight-bold">Aplikasi Gas</div>
                          <div class="text-caption muted-text">ERP &amp; Distribusi LPG</div>
                        </div>
                      </div>

                      <div class="heading">
                        <v-chip
                          size="x-small"
                          color="teal"
                          variant="tonal"
                          class="font-weight-bold mb-2"
                        >
                          PORTAL AKSES
                        </v-chip>
                        <h2>Selamat datang kembali</h2>
                        <p>Masuk menggunakan akun terdaftar untuk melanjutkan</p>
                      </div>

                      <!-- ERROR ALERT -->
                      <v-alert
                        v-if="validationShowError"
                        type="error"
                        variant="tonal"
                        density="comfortable"
                        rounded="lg"
                        closable
                        class="error-alert"
                        @click:close="validationShowError = false"
                      >
                        <div v-if="validationErrorMessages.length > 1">
                          <ul class="pl-4 mb-0">
                            <li v-for="(msg, i) in validationErrorMessages" :key="i">
                              {{ msg }}
                            </li>
                          </ul>
                        </div>
                        <div v-else>
                          {{ validationErrorMessages[0] }}
                        </div>
                      </v-alert>

                      <v-form @submit.prevent="onLogin">
                        <!-- EMAIL -->
                        <div class="field">
                          <label>Alamat Email</label>
                          <v-text-field
                            v-model="loginForm.email"
                            variant="outlined"
                            density="comfortable"
                            placeholder="nama@domain.com"
                            prepend-inner-icon="mdi-email-outline"
                            hide-details="auto"
                            class="modern-input"
                          />
                        </div>

                        <!-- PASSWORD -->
                        <div class="field password-field">
                          <label>Kata Sandi</label>
                          <password-input
                            v-model="loginForm.password"
                            placeholder="Masukkan kata sandi"
                            class="modern-input"
                          />
                        </div>

                        <div class="forgot-row">
                          <a href="#" @click.prevent>Lupa kata sandi?</a>
                        </div>

                        <v-btn
                          block
                          size="large"
                          type="submit"
                          :loading="loading"
                          class="submit-button"
                        >
                          <span>Masuk ke Sistem</span>
                          <v-icon icon="mdi-arrow-right" size="20" />
                        </v-btn>
                      </v-form>
                    </v-card-text>
                  </v-window-item>
                </v-window>
              </v-col>
            </v-row>
          </v-card>

          <!-- FOOTER -->
          <div class="footer">
            <span>© {{ new Date().getFullYear() }} Aplikasi Gas</span>
            <span class="dot">•</span>
            <span>All rights reserved</span>
          </div>
        </v-col>
      </v-row>
    </v-container>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useTheme } from 'vuetify';
import { useGlobal } from '@/composables/useGlobal';
import PasswordInput from './PasswordInput.vue';
import { useAuth } from '@/composables/useAuth';
import { useRouter } from 'vue-router';

const router = useRouter();
const theme = useTheme();
const isDark = computed(() => theme.global.current.value.dark);

const toggleTheme = () => {
  theme.global.name.value = isDark.value ? 'light' : 'dark';
};

const {
  validationErrorMessages,
  validationShowError,
  validationError,
} = useGlobal();

const {
  step,
  loading,
  loginForm,
  login,
} = useAuth();

const onLogin = async () => {
  try {
    await login();
    router.push('/');
  } catch (e) {
    validationError(e);
  }
};
</script>

<style scoped>
/* =====================================================
   PAGE & NEUTRAL CHARCOAL DARK MODE
===================================================== */
.login-page {
  min-height: 100vh;
  position: relative;
  overflow: hidden;
  background-color: #f8fafc;
  color: #0f172a;
  transition: background-color 0.25s ease, color 0.25s ease;
}

.login-page.is-dark {
  background-color: #121214;
  color: #f4f4f5;
}

.theme-toggle {
  position: absolute;
  top: 20px;
  right: 20px;
  z-index: 10;
}

/* =====================================================
   AMBIENT GLOW & GRID
===================================================== */
.bg-glow {
  position: absolute;
  width: 440px;
  height: 440px;
  border-radius: 50%;
  filter: blur(100px);
  pointer-events: none;
}

.glow-1 {
  top: -210px;
  left: -170px;
  background: rgba(13, 148, 136, 0.16);
}

.is-dark .glow-1 {
  background: rgba(16, 185, 129, 0.14);
}

.glow-2 {
  right: -210px;
  bottom: -210px;
  background: rgba(16, 185, 129, 0.12);
}

.is-dark .glow-2 {
  background: rgba(13, 148, 136, 0.12);
}

.grid-pattern {
  position: absolute;
  inset: 0;
  opacity: 0.35;
  background-image:
    linear-gradient(rgba(148, 163, 184, 0.08) 1px, transparent 1px),
    linear-gradient(90deg, rgba(148, 163, 184, 0.08) 1px, transparent 1px);
  background-size: 32px 32px;
  mask-image: linear-gradient(to bottom, black, transparent 75%);
  pointer-events: none;
}

.is-dark .grid-pattern {
  opacity: 0.18;
}

/* =====================================================
   SPLIT CARD SHELL
===================================================== */
.login-shell {
  background-color: #ffffff !important;
  border: 1px solid #e2e8f0;
  box-shadow: 0 24px 48px -14px rgba(15, 23, 42, 0.1) !important;
  animation: fade-up 0.55s ease;
}

.is-dark .login-shell {
  background-color: #1e1e24 !important;
  border-color: rgba(255, 255, 255, 0.08);
  box-shadow: 0 28px 56px -14px rgba(0, 0, 0, 0.65) !important;
}

/* =====================================================
   LEFT EMERALD / TEAL PANEL
===================================================== */
.brand-panel {
  background: linear-gradient(145deg, #0d9488 0%, #059669 100%);
  position: relative;
}

.is-dark .brand-panel {
  background: linear-gradient(145deg, #0f766e 0%, #047857 100%);
}

.logo-box {
  width: 44px;
  height: 44px;
  border-radius: 12px;
  background-color: #ffffff;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 8px 18px rgba(0, 0, 0, 0.15);
}

.mobile-logo {
  width: 42px;
  height: 42px;
  border-radius: 12px;
  background: linear-gradient(135deg, #0d9488 0%, #10b981 100%);
  display: flex;
  align-items: center;
  justify-content: center;
}

.feature-item {
  padding: 8px 10px;
  border-radius: 12px;
  background-color: rgba(255, 255, 255, 0.08);
  border: 1px solid rgba(255, 255, 255, 0.12);
}

/* =====================================================
   RIGHT FORM PANEL
===================================================== */
.form-panel {
  background-color: #ffffff;
}

.is-dark .form-panel {
  background-color: #1e1e24;
}

.auth-content {
  padding: 36px 38px !important;
}

.heading {
  margin-bottom: 24px;
}

.heading h2 {
  margin: 0;
  font-size: 1.45rem;
  font-weight: 700;
  letter-spacing: -0.5px;
  color: #0f172a;
}

.is-dark .heading h2 {
  color: #fafafa;
}

.heading p,
.muted-text {
  margin-top: 4px;
  font-size: 0.86rem;
  color: #64748b;
}

.is-dark .heading p,
.is-dark .muted-text {
  color: #a1a1aa;
}

.error-alert {
  margin-bottom: 20px;
  font-size: 0.82rem;
}

/* =====================================================
   FORM FIELDS
===================================================== */
.field {
  margin-bottom: 18px;
}

.field label {
  display: block;
  margin-bottom: 6px;
  font-size: 0.82rem;
  font-weight: 600;
  color: #334155;
}

.is-dark .field label {
  color: #d4d4d8;
}

.password-field {
  margin-bottom: 0;
}

:deep(.modern-input .v-field) {
  min-height: 46px;
  border-radius: 11px !important;
  background-color: #ffffff;
}

.is-dark :deep(.modern-input .v-field) {
  background-color: #141418;
  color: #f4f4f5;
}

.is-dark :deep(.modern-input .v-field__outline) {
  color: rgba(255, 255, 255, 0.16);
}

:deep(.modern-input .v-field--focused) {
  box-shadow: 0 0 0 3px rgba(13, 148, 136, 0.14);
}

.is-dark :deep(.modern-input .v-field__input),
.is-dark :deep(.modern-input .v-icon) {
  color: #f4f4f5 !important;
}

/* =====================================================
   FORGOT & SUBMIT BUTTON
===================================================== */
.forgot-row {
  display: flex;
  justify-content: flex-end;
  margin-top: 8px;
}

.forgot-row a {
  font-size: 0.78rem;
  font-weight: 600;
  color: #0d9488;
  text-decoration: none;
}

.is-dark .forgot-row a {
  color: #2dd4bf;
}

.forgot-row a:hover {
  text-decoration: underline;
}

.submit-button {
  height: 48px !important;
  margin-top: 24px;
  border-radius: 11px !important;
  background: linear-gradient(135deg, #0d9488 0%, #10b981 100%) !important;
  color: #ffffff !important;
  font-size: 0.92rem;
  font-weight: 700;
  text-transform: none;
  letter-spacing: 0.2px;
  box-shadow: 0 8px 18px rgba(13, 148, 136, 0.24) !important;
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.submit-button:hover {
  transform: translateY(-2px);
  box-shadow: 0 12px 24px rgba(13, 148, 136, 0.32) !important;
}

.submit-button :deep(.v-icon) {
  margin-left: 8px;
  transition: transform 0.2s ease;
}

.submit-button:hover :deep(.v-icon) {
  transform: translateX(3px);
}

/* =====================================================
   FOOTER & ANIMATION
===================================================== */
.footer {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 8px;
  margin-top: 20px;
  font-size: 0.75rem;
  color: #64748b;
}

.is-dark .footer {
  color: #71717a;
}

.dot {
  opacity: 0.6;
}

@keyframes fade-up {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@media (max-width: 600px) {
  .auth-content {
    padding: 26px 22px !important;
  }
}
</style>