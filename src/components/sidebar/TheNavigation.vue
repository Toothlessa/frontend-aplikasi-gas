<template>
  <nav>
    <!-- ================= FLOATING NAVIGATION DRAWER ================= -->
    <v-navigation-drawer
      v-model="drawer"
      app
      floating
      :location="drawerLocation"
      width="272"
      :class="isDark ? 'modern-drawer-dark' : 'modern-drawer'"
      class="nav-shell"
    >
      <!-- Top Brand Header -->
      <div class="brand-header d-flex align-center px-4 pt-6 pb-4">
        <div
          class="d-flex align-center ga-3 cursor-pointer overflow-hidden"
          @click="handleNavigation('/')"
        >
          <div class="brand-logo-box">
            <v-icon icon="mdi-gas-cylinder" size="22" color="white" />
          </div>
          <div class="min-w-0">
            <div class="text-subtitle-1 font-weight-bold brand-title text-truncate">
              Aplikasi Gas
            </div>
            <!-- <div class="text-caption muted-text text-truncate mt-0.5">
              ERP &amp; POS Pangkalan
            </div> -->
          </div>
        </div>
      </div>

      <!-- User Profile Card -->
      <div class="px-3 mb-5">
        <div class="d-flex align-center ga-3 pa-3 rounded-xl">
          <v-avatar size="40" rounded="lg" class="profile-avatar">
            <span class="text-subtitle-2 font-weight-bold text-white">
              {{ userInitials }}
            </span>
          </v-avatar>

          <div class="min-w-0 flex-grow-1">
            <div class="d-flex align-center ga-2 min-w-0">
              <span class="text-body-2 font-weight-bold heading-text text-truncate">
                {{ userData.username || 'Admin' }}
              </span>
              <span class="online-indicator flex-shrink-0" title="Online" />
            </div>
            <div class="text-caption muted-text text-truncate mt-0.5">
              {{ userData.email || 'Operator Pangkalan' }}
            </div>
          </div>
        </div>
      </div>

      <!-- Section Label -->
      <div class="px-5 pb-2">
        <span class="section-caption">MENU UTAMA</span>
      </div>

      <!-- Navigation List -->
      <v-list density="comfortable" nav class="px-3 d-flex flex-column ga-1">
        <!-- Dashboard -->
        <v-list-item
          prepend-icon="mdi-view-dashboard-outline"
          title="Dashboard"
          class="nav-item"
          :class="{ 'nav-item--active': isExactActive('/') }"
          rounded="xl"
          @click="handleNavigation('/')"
        >
          <template #append v-if="loadingPath === '/'">
            <v-progress-circular indeterminate size="18" width="2" color="teal" />
          </template>
        </v-list-item>

        <!-- Sales Group -->
        <v-list-group value="Transaction" class="nav-group">
          <template #activator="{ props }">
            <v-list-item
              v-bind="props"
              title="Sales"
              prepend-icon="mdi-point-of-sale"
              class="nav-item"
              :class="{ 'nav-group--active': isGroupActive(transactionPageChild) }"
              rounded="xl"
            />
          </template>

          <div class="d-flex flex-column ga-1 mt-1 mb-2">
            <v-list-item
              v-for="([icon, title, to], i) in transactionPageChild"
              :key="i"
              :prepend-icon="icon"
              :title="title"
              class="nav-subitem"
              :class="{ 'nav-subitem--active': isExactActive(to) }"
              rounded="xl"
              @click="handleNavigation(to)"
            >
              <template #append v-if="loadingPath === to">
                <v-progress-circular indeterminate size="16" width="2" color="teal" />
              </template>
            </v-list-item>
          </div>
        </v-list-group>

        <!-- Master Group -->
        <v-list-group value="Master" class="nav-group">
          <template #activator="{ props }">
            <v-list-item
              v-bind="props"
              title="Master"
              prepend-icon="mdi-database-cog-outline"
              class="nav-item"
              :class="{ 'nav-group--active': isGroupActive(masterPageChild) }"
              rounded="xl"
            />
          </template>

          <div class="d-flex flex-column ga-1 mt-1 mb-2">
            <v-list-item
              v-for="([icon, title, to], i) in masterPageChild"
              :key="i"
              :prepend-icon="icon"
              :title="title"
              class="nav-subitem"
              :class="{ 'nav-subitem--active': isExactActive(to) }"
              rounded="xl"
              @click="handleNavigation(to)"
            >
              <template #append v-if="loadingPath === to">
                <v-progress-circular indeterminate size="16" width="2" color="teal" />
              </template>
            </v-list-item>
          </div>
        </v-list-group>

        <!-- Other Pages -->
        <template v-if="pages && pages.length">
          <div class="px-2 pt-4 pb-1">
            <span class="section-caption">LAINNYA</span>
          </div>

          <v-list-item
            v-for="(item, i) in pages"
            :key="i"
            :prepend-icon="item.icon"
            :title="item.text"
            class="nav-item"
            :class="{ 'nav-item--active': isExactActive(item.to) }"
            rounded="xl"
            @click="handleNavigation(item.to)"
          >
            <template #append v-if="loadingPath === item.to">
              <v-progress-circular indeterminate size="18" width="2" color="teal" />
            </template>
          </v-list-item>
        </template>
      </v-list>

      <!-- Bottom Controls: Theme & Logout -->
      <template #append>
        <div class="pa-3">
          <v-divider class="mb-3 section-divider" />

          <!-- Theme Switcher Pill -->
          <div class="theme-pill d-flex align-center justify-space-between px-3 py-2 rounded-xl mb-2">
            <div class="d-flex align-center ga-2">
              <v-icon
                size="18"
                :color="isDarkTheme ? 'amber-lighten-2' : 'teal-darken-1'"
              >
                {{ isDarkTheme ? 'mdi-weather-night' : 'mdi-weather-sunny' }}
              </v-icon>
              <span class="text-caption font-weight-semibold heading-text">
                {{ isDarkTheme ? 'Charcoal Dark' : 'Clean Light' }}
              </span>
            </div>
            <v-switch
              v-model="isDarkTheme"
              hide-details
              density="compact"
              inset
              color="teal"
            />
          </div>

          <!-- Logout Button -->
          <v-list-item
            prepend-icon="mdi-logout-variant"
            title="Logout"
            class="nav-item logout-item ma-0"
            rounded="xl"
            @click="DialogLogout = true"
          />
        </div>
      </template>
    </v-navigation-drawer>

    <!-- ================= FLOATING GLASS APP BAR ================= -->
    <v-app-bar
      app
      flat
      floating
      height="68"
      :class="isDark ? 'app-bar-modern-dark' : 'app-bar-modern'"
      :style="appBarStyles"
    >
      <div class="d-flex align-center ga-1 pl-2">
        <v-btn
          icon="mdi-menu"
          variant="text"
          size="small"
          rounded="lg"
          :color="isDark ? 'grey-lighten-1' : 'grey-darken-2'"
          title="Toggle Sidebar"
          @click="drawer = !drawer"
        />

        <v-btn
          icon="mdi-swap-horizontal"
          variant="tonal"
          size="x-small"
          rounded="lg"
          color="teal"
          class="mr-2"
          title="Pindah posisi sidebar (Kiri / Kanan)"
          @click="toggleDrawerLocation"
        />
      </div>

      <!-- Dynamic Page Title & Breadcrumb -->
      <div class="min-w-0">
        <div class="d-flex align-center ga-2">
          <span class="text-subtitle-1 font-weight-bold heading-text text-truncate">
            {{ currentPageTitle }}
          </span>
          <v-chip
            size="x-small"
            variant="tonal"
            color="teal"
            class="d-none d-sm-inline-flex font-weight-semibold"
          >
            {{ currentSectionBadge }}
          </v-chip>
        </div>
        <div class="text-caption muted-text d-none d-md-block text-truncate">
          {{ currentRoutePath }}
        </div>
      </div>

      <v-spacer />

      <!-- Global Search -->
      <div class="d-none d-sm-flex align-center flex-shrink-0 mr-2" style="width: 260px;">
        <v-text-field
          v-model="search"
          density="compact"
          placeholder="Cari menu atau transaksi..."
          prepend-inner-icon="mdi-magnify"
          variant="outlined"
          rounded="xl"
          hide-details
          clearable
          class="w-100"
          :class="isDark ? 'search-field-appbar-dark' : 'search-field-appbar'"
        />
      </div>

      <!-- Quick Action: Notifications -->
      <v-btn
        icon
        variant="text"
        size="small"
        rounded="lg"
        class="mx-0.5"
        :color="isDark ? 'grey-lighten-1' : 'grey-darken-2'"
      >
        <v-badge content="3" color="rose" dot>
          <v-icon size="21">mdi-bell-outline</v-icon>
        </v-badge>
      </v-btn>

      <!-- Quick Theme Toggle on AppBar -->
      <v-btn
        :icon="isDarkTheme ? 'mdi-weather-sunny' : 'mdi-weather-night'"
        variant="text"
        size="small"
        rounded="lg"
        class="mx-0.5"
        :color="isDarkTheme ? 'amber-lighten-2' : 'grey-darken-2'"
        @click="isDarkTheme = !isDarkTheme"
      />

      <!-- User Account Menu -->
      <v-menu location="bottom end" offset="8">
        <template #activator="{ props }">
          <v-btn
            v-bind="props"
            variant="text"
            rounded="xl"
            class="user-menu-btn px-2 ml-1 mr-2 text-none"
          >
            <v-avatar size="32" rounded="lg" class="profile-avatar mr-2">
              <span class="text-caption font-weight-bold text-white">
                {{ userInitials }}
              </span>
            </v-avatar>
            <div class="text-left d-none d-md-block mr-1">
              <div class="text-caption font-weight-bold heading-text leading-tight">
                {{ userData.username || 'Admin' }}
              </div>
              <div class="text-caption muted-text" style="font-size: 0.68rem;">
                Active
              </div>
            </div>
            <v-icon size="16" class="muted-text">mdi-chevron-down</v-icon>
          </v-btn>
        </template>

        <v-card
          min-width="220"
          rounded="xl"
          elevation="10"
          :class="isDark ? 'menu-surface-dark' : 'menu-surface'"
        >
          <v-list density="compact" nav class="pa-2">
            <v-list-item
              title="Profile"
              prepend-icon="mdi-account-outline"
              rounded="lg"
            />
            <v-list-item
              title="Settings"
              prepend-icon="mdi-cog-outline"
              rounded="lg"
            />
            <v-divider class="my-1 section-divider" />
            <v-list-item
              title="Logout"
              prepend-icon="mdi-logout-variant"
              rounded="lg"
              class="text-red-accent-2"
              @click="DialogLogout = true"
            />
          </v-list>
        </v-card>
      </v-menu>
    </v-app-bar>

    <!-- ================= LOGOUT CONFIRMATION DIALOG ================= -->
    <v-dialog v-model="DialogLogout" max-width="420px" persistent>
      <v-card
        rounded="xl"
        elevation="12"
        :class="isDark ? 'menu-surface-dark' : 'menu-surface'"
        class="overflow-hidden"
      >
        <div class="pa-6 text-center">
          <v-avatar size="56" rounded="xl" color="rgba(239, 68, 68, 0.14)" class="mb-4">
            <v-icon size="28" color="red-accent-2">mdi-logout-variant</v-icon>
          </v-avatar>

          <h3 class="text-h6 font-weight-bold heading-text mb-1">Konfirmasi Keluar</h3>
          <p class="text-body-2 muted-text mb-0">
            Apakah Anda yakin ingin mengakhiri sesi dan keluar dari akun ini?
          </p>
        </div>

        <v-divider class="section-divider" />

        <v-card-actions class="pa-4 justify-end ga-2">
          <v-btn
            variant="text"
            :color="isDark ? 'grey-lighten-1' : 'grey-darken-2'"
            rounded="lg"
            class="text-none font-weight-medium"
            @click="DialogLogout = false"
          >
            Batal
          </v-btn>

          <v-btn
            variant="elevated"
            color="red-darken-2"
            rounded="lg"
            prepend-icon="mdi-logout"
            class="text-white text-none font-weight-bold px-5"
            @click="onLogout"
          >
            Ya, Keluar
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <!-- Error & Success Snackbars -->
    <SnackbarError :messages="validationErrorMessages" v-model="validationShowError" :timeout="2000" />
    <SnackbarSuccess v-model="hasSaved" message="Action completed successfully!" :timeout="2000" />
  </nav>
</template>

<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue';
import { useRoute } from 'vue-router';
import { useUser } from '@/composables/useUser';
import { useNavigation } from '@/composables/useNavigation';
import router from '@/router';
import { useGlobal } from '@/composables/useGlobal';
import { SnackbarError, SnackbarSuccess } from '@/components/globalComponent';
import { useAuth } from '@/composables/useAuth';

const route = useRoute();

const {
  validationError,
  validationShowError,
  validationErrorMessages,
} = useGlobal();

const {
  userData,
  user,
  hasSaved,
  loadUser,
} = useUser();

const { logout } = useAuth();

const {
  DialogLogout,
  theme,
  isDarkTheme,
  pages,
  transactionPageChild,
  masterPageChild,
  search,
  drawer,
  //rail,
  drawerLocation,
  appBarStyles,
  toggleDrawerLocation,
} = useNavigation();

const isDark = computed(() => theme.global.current.value.dark);
const loadingPath = ref<string | null>(null);

const userInitials = computed(() => {
  const name = String(userData.username || 'AD').trim();
  const parts = name.split(/\s+/);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }
  return name.slice(0, 2).toUpperCase();
});

const currentRoutePath = computed(() => route.path);

const isExactActive = (path: string) => route.path === path;

const isGroupActive = (children: Array<[string, string, string]>) =>
  Array.isArray(children) && children.some(([, , to]) => route.path === to);

const currentPageTitle = computed(() => {
  if (route.path === '/') return 'Dashboard Overview';

  const txMatch = (transactionPageChild.value || []).find(([, , to]) => to === route.path);
  if (txMatch) return txMatch[1];

  const masterMatch = (masterPageChild.value || []).find(([, , to]) => to === route.path);
  if (masterMatch) return masterMatch[1];

  const pageMatch = (pages.value || []).find((p) => p.to === route.path);
  if (pageMatch) return pageMatch.text;

  return String(route.name || 'Aplikasi Gas');
});

const currentSectionBadge = computed(() => {
  if (route.path === '/') return 'OVERVIEW';
  if (isGroupActive(transactionPageChild.value)) return 'SALES';
  if (isGroupActive(masterPageChild.value)) return 'MASTER DATA';
  return 'MODUL';
});

onMounted(() => {
  onLoadUser();
});

watch(isDarkTheme, (newVal) => {
  theme.global.name.value = newVal ? 'dark' : 'light';
  localStorage.setItem('theme', newVal ? 'dark' : 'light');
});

const handleNavigation = async (path: string) => {
  loadingPath.value = path;
  try {
    await router.push(path);
  } catch (e) {
    console.error('Navigation error:', e);
  } finally {
    loadingPath.value = null;
  }
};

const onLoadUser = async () => {
  try {
    await loadUser();
    userData.username = user.value?.username;
    userData.email = user.value?.email;
  } catch (e) {
    validationError(e);
  }
};

const onLogout = async () => {
  try {
    await logout();
    router.push('/login');
  } catch (e) {
    validationError(e);
  }
};
</script>

<style scoped>
/* =====================================================
   FLOATING DRAWER (NEUTRAL CHARCOAL DARK MODE)
===================================================== */
.nav-shell {
  border-radius: 22px !important;
  margin: 12px !important;
  height: calc(100vh - 24px) !important;
  transition: width 0.25s ease, background-color 0.25s ease !important;
}

.modern-drawer {
  background-color: rgba(255, 255, 255, 0.92) !important;
  backdrop-filter: blur(14px);
  color: #0f172a;
  border: 1px solid #e2e8f0 !important;
  box-shadow: 0 12px 32px -12px rgba(15, 23, 42, 0.12) !important;
}

.modern-drawer-dark {
  background-color: rgba(30, 30, 36, 0.94) !important;
  backdrop-filter: blur(14px);
  color: #f4f4f5;
  border: 1px solid rgba(255, 255, 255, 0.08) !important;
  box-shadow: 0 16px 38px -12px rgba(0, 0, 0, 0.65) !important;
}

/* =====================================================
   BRAND & PROFILE CARD
===================================================== */
.brand-logo-box {
  width: 38px;
  height: 38px;
  border-radius: 11px;
  background: linear-gradient(135deg, #0d9488 0%, #10b981 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  box-shadow: 0 6px 14px rgba(13, 148, 136, 0.28);
}

.brand-title,
.heading-text {
  color: #0f172a;
}

.modern-drawer-dark .brand-title,
.modern-drawer-dark .heading-text,
.app-bar-modern-dark .heading-text,
.menu-surface-dark .heading-text {
  color: #fafafa;
}

.muted-text {
  color: #64748b;
}

.modern-drawer-dark .muted-text,
.app-bar-modern-dark .muted-text,
.menu-surface-dark .muted-text {
  color: #a1a1aa;
}

.profile-avatar {
  background: linear-gradient(135deg, #0d9488 0%, #10b981 100%);
  flex-shrink: 0;
}

.online-indicator {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background-color: #10b981;
  flex-shrink: 0;
}

.section-caption {
  font-size: 0.68rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  color: #94a3b8;
}

.modern-drawer-dark .section-caption {
  color: #71717a;
}

.section-divider {
  border-color: rgba(100, 116, 139, 0.14) !important;
}

.modern-drawer-dark .section-divider,
.menu-surface-dark .section-divider {
  border-color: rgba(255, 255, 255, 0.08) !important;
}

/* =====================================================
   NAVIGATION ITEMS & ACTIVE STATES
===================================================== */
.nav-item {
  min-height: 44px !important;
  color: #475569;
  font-weight: 500;
  transition: all 0.2s ease;
}

.modern-drawer-dark .nav-item {
  color: #a1a1aa;
}

.nav-item:hover {
  background-color: rgba(20, 184, 166, 0.1);
  color: #0d9488;
}

.modern-drawer-dark .nav-item:hover {
  background-color: rgba(20, 184, 166, 0.14);
  color: #2dd4bf;
}

.nav-item--active {
  background: linear-gradient(135deg, #0d9488 0%, #10b981 100%) !important;
  color: #ffffff !important;
  font-weight: 700 !important;
  box-shadow: 0 6px 16px -4px rgba(13, 148, 136, 0.45);
}

.nav-item--active :deep(.v-icon) {
  color: #ffffff !important;
}

.nav-group--active {
  color: #0d9488 !important;
  font-weight: 600;
}

.modern-drawer-dark .nav-group--active {
  color: #2dd4bf !important;
}

.nav-subitem {
  min-height: 40px !important;
  padding-left: 44px !important;
  font-size: 0.85rem;
  color: #64748b;
  transition: all 0.2s ease;
}

.modern-drawer-dark .nav-subitem {
  color: #a1a1aa;
}

.nav-subitem:hover {
  background-color: rgba(20, 184, 166, 0.08);
  color: #0d9488;
}

.modern-drawer-dark .nav-subitem:hover {
  color: #2dd4bf;
}

.nav-subitem--active {
  background-color: rgba(20, 184, 166, 0.14) !important;
  color: #0d9488 !important;
  font-weight: 700 !important;
}

.modern-drawer-dark .nav-subitem--active {
  background-color: rgba(45, 212, 191, 0.14) !important;
  color: #2dd4bf !important;
}

/* =====================================================
   THEME PILL & LOGOUT
===================================================== */
.theme-pill {
  background-color: #f8fafc;
  border: 1px solid #e2e8f0;
}

.modern-drawer-dark .theme-pill {
  background-color: #16161b;
  border-color: rgba(255, 255, 255, 0.07);
}

.logout-item {
  color: #e11d48 !important;
}

.logout-item:hover {
  background-color: rgba(225, 29, 72, 0.12) !important;
  color: #f43f5e !important;
}

/* =====================================================
   FLOATING GLASS APP BAR
===================================================== */
.app-bar-modern {
  background-color: rgba(255, 255, 255, 0.82) !important;
  backdrop-filter: blur(14px);
  border: 1px solid #e2e8f0;
  border-radius: 18px !important;
  margin-top: 12px !important;
  box-shadow: 0 8px 24px -10px rgba(15, 23, 42, 0.08) !important;
  width: auto;
  left: 16px;
  right: 16px;
}

.app-bar-modern-dark {
  background-color: rgba(30, 30, 36, 0.85) !important;
  backdrop-filter: blur(14px);
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 18px !important;
  margin-top: 12px !important;
  box-shadow: 0 10px 28px -10px rgba(0, 0, 0, 0.6) !important;
  width: auto;
  left: 16px;
  right: 16px;
}

.search-field-appbar :deep(.v-field) {
  background-color: #f8fafc;
}

.search-field-appbar-dark :deep(.v-field) {
  background-color: #141418;
  color: #f4f4f5;
}

.search-field-appbar-dark :deep(.v-field__outline) {
  color: rgba(255, 255, 255, 0.14);
}

.search-field-appbar-dark :deep(.v-field__input),
.search-field-appbar-dark :deep(.v-icon) {
  color: #f4f4f5 !important;
}

.menu-surface {
  background-color: #ffffff !important;
  border: 1px solid #e2e8f0;
}

.menu-surface-dark {
  background-color: #1e1e24 !important;
  color: #f4f4f5 !important;
  border: 1px solid rgba(255, 255, 255, 0.08);
}
</style>