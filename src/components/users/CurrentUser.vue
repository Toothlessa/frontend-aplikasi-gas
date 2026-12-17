<template>
  <div class="user-page" :class="{ 'is-dark': isDark }">
    <v-container class="py-6 px-4" style="max-width: 920px;">
      <!-- Page Header -->
      <div class="d-flex flex-wrap align-center justify-space-between ga-3 mb-6">
        <div>
          <div class="d-flex align-center ga-2">
            <h1 class="text-h5 font-weight-bold page-title">Profil & Akun</h1>
            <v-chip
              size="x-small"
              :color="isAdmin ? 'indigo' : 'teal'"
              variant="tonal"
              class="font-weight-bold text-uppercase"
            >
              {{ roleLabel }}
            </v-chip>
          </div>
          <p class="text-body-2 page-subtitle mt-1 mb-0">
            Kelola informasi identitas akun dan hak akses pengguna aplikasi
          </p>
        </div>

        <v-btn
          v-if="isAdmin"
          color="primary"
          variant="elevated"
          rounded="lg"
          prepend-icon="mdi-account-plus-outline"
          class="add-user-btn text-none font-weight-bold"
          @click="createDialog = true"
        >
          Tambah User Baru
        </v-btn>
      </div>

      <v-row>
        <!-- ================= LEFT COLUMN: IDENTITY & ACCESS ================= -->
        <v-col cols="12" md="5">
          <v-card class="surface-card identity-card overflow-hidden" elevation="0" rounded="xl">
            <!-- Cover Banner -->
            <div class="cover-banner">
              <div class="cover-pattern"></div>
            </div>

            <v-card-text class="pt-0 px-6 pb-6 text-center position-relative">
              <!-- Avatar with Initials & Online Dot -->
              <div class="avatar-wrapper mx-auto">
                <v-avatar size="84" class="profile-avatar">
                  <span class="text-h4 font-weight-bold text-white">
                    {{ userInitials }}
                  </span>
                </v-avatar>
                <span class="status-dot" title="Akun Aktif"></span>
              </div>

              <!-- Name & Email -->
              <h2 class="text-h6 font-weight-bold mt-3 mb-0 card-heading">
                {{ user?.username || userData.username || 'Pengguna' }}
              </h2>
              <p class="text-body-2 muted-text mt-1 mb-3">
                {{ user?.email || userData.email || 'Email belum diatur' }}
              </p>

              <!-- Role & ID Chips -->
              <div class="d-flex justify-center align-center flex-wrap ga-2 mb-5">
                <v-chip
                  size="small"
                  :color="isAdmin ? 'indigo' : 'teal'"
                  variant="tonal"
                  class="font-weight-bold"
                >
                  <v-icon start size="15">
                    {{ isAdmin ? 'mdi-shield-crown-outline' : 'mdi-badge-account-outline' }}
                  </v-icon>
                  {{ roleLabel }}
                </v-chip>

                <v-chip
                  v-if="user?.id"
                  size="small"
                  variant="outlined"
                  class="id-chip font-weight-medium"
                >
                  ID #{{ String(user.id).padStart(3, '0') }}
                </v-chip>
              </div>

              <v-divider class="mb-4" />

              <!-- Role Permissions Detail Box -->
              <div class="permissions-box text-left pa-3 rounded-lg">
                <div class="d-flex align-center justify-space-between mb-2">
                  <span class="text-caption font-weight-bold text-uppercase tracking-wide muted-text">
                    Hak Akses Role
                  </span>
                  <v-icon size="16" :color="isAdmin ? 'indigo' : 'teal'">
                    mdi-check-decagram-outline
                  </v-icon>
                </div>

                <div
                  v-for="(perm, idx) in rolePermissions"
                  :key="idx"
                  class="d-flex align-center ga-2 text-caption py-1 permission-item"
                >
                  <v-icon size="14" color="teal">mdi-check-circle</v-icon>
                  <span>{{ perm }}</span>
                </div>
              </div>
            </v-card-text>
          </v-card>
        </v-col>

        <!-- ================= RIGHT COLUMN: ACCOUNT DETAILS FORM ================= -->
        <v-col cols="12" md="7">
          <v-card class="surface-card" elevation="0" rounded="xl">
            <div class="d-flex align-center justify-space-between px-6 py-4 card-header">
              <div class="d-flex align-center ga-3">
                <v-avatar
                  size="38"
                  rounded="lg"
                  :color="isDark ? 'rgba(59, 130, 246, 0.16)' : 'blue-lighten-5'"
                >
                  <v-icon color="blue-darken-1" size="20">mdi-account-cog-outline</v-icon>
                </v-avatar>
                <div>
                  <div class="text-subtitle-1 font-weight-bold card-heading">
                    Informasi Akun
                  </div>
                  <div class="text-caption muted-text">
                    {{ isEditing ? 'Ubah data profil lalu klik Simpan' : 'Detail kredensial yang terdaftar' }}
                  </div>
                </div>
              </div>

              <v-btn
                :color="isEditing ? 'grey' : 'primary'"
                :variant="isEditing ? 'tonal' : 'tonal'"
                size="small"
                rounded="lg"
                :prepend-icon="isEditing ? 'mdi-close' : 'mdi-pencil-outline'"
                class="text-none font-weight-semibold"
                @click="toggleEdit"
              >
                {{ isEditing ? 'Batal' : 'Edit Profil' }}
              </v-btn>
            </div>

            <v-divider />

            <v-card-text class="pa-6">
              <v-form @submit.prevent="onUpdate">
                <!-- Username -->
                <div class="mb-4">
                  <label class="field-label d-block mb-1">Username</label>
                  <v-text-field
                    v-model="userData.username"
                    variant="outlined"
                    density="comfortable"
                    rounded="lg"
                    prepend-inner-icon="mdi-account-outline"
                    placeholder="Masukkan username"
                    :readonly="!isEditing"
                    :bg-color="!isEditing ? (isDark ? 'rgba(255,255,255,0.02)' : '#f8fafc') : undefined"
                    hide-details="auto"
                    class="modern-field"
                  />
                </div>

                <!-- Email -->
                <div class="mb-4">
                  <label class="field-label d-block mb-1">Alamat Email</label>
                  <v-text-field
                    v-model="userData.email"
                    type="email"
                    variant="outlined"
                    density="comfortable"
                    rounded="lg"
                    prepend-inner-icon="mdi-email-outline"
                    placeholder="nama@domain.com"
                    :readonly="!isEditing"
                    :bg-color="!isEditing ? (isDark ? 'rgba(255,255,255,0.02)' : '#f8fafc') : undefined"
                    hide-details="auto"
                    class="modern-field"
                  />
                </div>

                <!-- Read-only Role & Status Metadata -->
                <v-row class="mt-1">
                  <v-col cols="12" sm="6">
                    <label class="field-label d-block mb-1">Peran / Role</label>
                    <v-text-field
                      :model-value="roleLabel"
                      variant="outlined"
                      density="comfortable"
                      rounded="lg"
                      prepend-inner-icon="mdi-shield-account-outline"
                      readonly
                      :bg-color="isDark ? 'rgba(255,255,255,0.02)' : '#f8fafc'"
                      hide-details
                      class="modern-field"
                    />
                  </v-col>

                  <v-col cols="12" sm="6">
                    <label class="field-label d-block mb-1">Status Akun</label>
                    <v-text-field
                      model-value="Aktif"
                      variant="outlined"
                      density="comfortable"
                      rounded="lg"
                      prepend-inner-icon="mdi-check-circle-outline"
                      readonly
                      :bg-color="isDark ? 'rgba(255,255,255,0.02)' : '#f8fafc'"
                      hide-details
                      class="modern-field"
                    />
                  </v-col>
                </v-row>

                <!-- Action Footer when Editing -->
                <v-expand-transition>
                  <div v-if="isEditing" class="mt-6 pt-4 border-top d-flex justify-end ga-2">
                    <v-btn
                      variant="text"
                      rounded="lg"
                      class="text-none"
                      @click="toggleEdit"
                    >
                      Batal
                    </v-btn>
                    <v-btn
                      type="submit"
                      color="primary"
                      variant="elevated"
                      rounded="lg"
                      prepend-icon="mdi-content-save-outline"
                      :loading="loadingButtonUpdate"
                      :disabled="!userData.username?.trim()"
                      class="text-none font-weight-bold px-5"
                    >
                      Simpan Perubahan
                    </v-btn>
                  </div>
                </v-expand-transition>
              </v-form>
            </v-card-text>
          </v-card>
        </v-col>
      </v-row>

      <!-- ================= DIALOG: TAMBAH USER BARU (ADMIN) ================= -->
      <v-dialog v-model="createDialog" max-width="500px" persistent>
        <v-card class="surface-card overflow-hidden" :class="{ 'is-dark': isDark }" rounded="xl" elevation="8">
          <div class="dialog-header pa-5 d-flex align-center justify-space-between">
            <div class="d-flex align-center ga-3">
              <v-avatar color="rgba(255,255,255,0.18)" size="40" rounded="lg">
                <v-icon color="white" size="22">mdi-account-plus-outline</v-icon>
              </v-avatar>
              <div>
                <div class="text-subtitle-1 font-weight-bold text-white">
                  Tambah User Baru
                </div>
                <div class="text-caption text-white" style="opacity: 0.85;">
                  Buat akun baru untuk operator kasir atau admin
                </div>
              </div>
            </div>
            <v-btn
              icon="mdi-close"
              variant="text"
              color="white"
              size="small"
              @click="closeCreateDialog"
            />
          </div>

          <v-card-text class="pa-6">
            <div class="mb-4">
              <label class="field-label d-block mb-1">
                Username <span class="text-error">*</span>
              </label>
              <v-text-field
                v-model="createUserForm.username"
                placeholder="Contoh: kasir2"
                variant="outlined"
                density="comfortable"
                rounded="lg"
                prepend-inner-icon="mdi-account-outline"
                hide-details="auto"
                class="modern-field"
              />
            </div>

            <div class="mb-4">
              <label class="field-label d-block mb-1">
                Email <span class="text-caption muted-text">(Opsional)</span>
              </label>
              <v-text-field
                v-model="createUserForm.email"
                placeholder="kasir2@gas.local"
                type="email"
                variant="outlined"
                density="comfortable"
                rounded="lg"
                prepend-inner-icon="mdi-email-outline"
                hide-details="auto"
                class="modern-field"
              />
            </div>

            <div class="mb-4">
              <label class="field-label d-block mb-1">
                Password <span class="text-error">*</span>
              </label>
              <v-text-field
                v-model="createUserForm.password"
                placeholder="Minimal 6 karakter"
                :type="showPassword ? 'text' : 'password'"
                variant="outlined"
                density="comfortable"
                rounded="lg"
                prepend-inner-icon="mdi-lock-outline"
                :append-inner-icon="showPassword ? 'mdi-eye-off-outline' : 'mdi-eye-outline'"
                hide-details="auto"
                class="modern-field"
                @click:append-inner="showPassword = !showPassword"
              />
            </div>

            <div>
              <label class="field-label d-block mb-1">
                Role Akses <span class="text-error">*</span>
              </label>
              <v-select
                v-model="createUserForm.role"
                :items="roleOptions"
                item-title="title"
                item-value="value"
                variant="outlined"
                density="comfortable"
                rounded="lg"
                prepend-inner-icon="mdi-shield-account-outline"
                hide-details="auto"
                class="modern-field"
              >
                <template #item="{ props, item }">
                  <v-list-item v-bind="props" :subtitle="item.raw.subtitle" class="py-2" />
                </template>
              </v-select>
            </div>
          </v-card-text>

          <v-divider />

          <v-card-actions class="justify-end pa-4 ga-2">
            <v-btn
              variant="text"
              rounded="lg"
              class="text-none"
              @click="closeCreateDialog"
            >
              Batal
            </v-btn>
            <v-btn
              color="primary"
              variant="elevated"
              rounded="lg"
              prepend-icon="mdi-check"
              class="text-none font-weight-bold px-5"
              :loading="loadingButtonCreate"
              :disabled="!isCreateUserValid"
              @click="onCreateUser"
            >
              Simpan User
            </v-btn>
          </v-card-actions>
        </v-card>
      </v-dialog>
    </v-container>

    <!-- Error & Success Snackbars -->
    <SnackbarError :messages="validationErrorMessages" v-model="validationShowError" :timeout="2500" />
    <SnackbarSuccess v-model="hasSaved" message="Perubahan berhasil disimpan!" :timeout="2500" />
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { useTheme } from 'vuetify';
import { useUser } from '@/composables/useUser';
import { useAuth } from '@/composables/useAuth';
import { useGlobal } from '@/composables/useGlobal';
import { SnackbarError, SnackbarSuccess } from '@/components/globalComponent';

const {
  validationError,
  validationShowError,
  validationErrorMessages,
} = useGlobal();

const {
  hasSaved,
  loadingButtonCreate,
  loadingButtonUpdate,
  isEditing,
  userData,
  createUserForm,
  user,
  loadUser,
  updateUser,
  createUser,
  resetCreateUserForm,
} = useUser();

const { isAdmin } = useAuth();

const theme = useTheme();
const isDark = computed(() => theme.global.current.value.dark);

const createDialog = ref(false);
const showPassword = ref(false);

const roleOptions = [
  {
    title: 'Operator (Kasir)',
    value: 'operator',
    subtitle: 'Input transaksi, antar/ambil tabung, dan catat pembayaran piutang',
  },
  {
    title: 'Administrator',
    value: 'admin',
    subtitle: 'Akses penuh termasuk kelola user, edit transaksi, dan metode pembayaran',
  },
];

const roleLabel = computed(() => (isAdmin.value ? 'Administrator' : 'Operator'));

const rolePermissions = computed(() =>
  isAdmin.value
    ? [
        'Kelola akun pengguna & hak akses',
        'Buat, ubah, dan batalkan transaksi',
        'Kelola stok tabung, pengiriman & titip tabung',
        'Kelola piutang, laporan & metode pembayaran',
      ]
    : [
        'Buat transaksi penjualan baru',
        'Proses pengantaran & pengambilan tabung',
        'Catat pembayaran / pelunasan piutang',
        'Lihat ringkasan dashboard & stok harian',
      ]
);

const userInitials = computed(() => {
  const name = (user.value?.username || userData.username || 'U').trim();
  const parts = name.split(/[\s._-]+/).filter(Boolean);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }
  return name.slice(0, 2).toUpperCase();
});

const isCreateUserValid = computed(() =>
  Boolean(
    createUserForm.username?.trim() &&
      createUserForm.password &&
      createUserForm.role
  )
);

onMounted(() => {
  onLoadUser();
});

const onLoadUser = async () => {
  try {
    await loadUser();
    userData.username = user.value?.username;
    userData.email = user.value?.email;
  } catch (e) {
    validationError(e);
  }
};

const toggleEdit = () => {
  if (isEditing.value) {
    userData.username = user.value?.username;
    userData.email = user.value?.email;
    isEditing.value = false;
  } else {
    isEditing.value = true;
  }
};

const onUpdate = async () => {
  try {
    await updateUser();
    isEditing.value = false;
  } catch (e) {
    validationError(e);
  }
};

const closeCreateDialog = () => {
  createDialog.value = false;
  showPassword.value = false;
  resetCreateUserForm();
};

const onCreateUser = async () => {
  try {
    await createUser();
    closeCreateDialog();
  } catch (e) {
    validationError(e);
  }
};
</script>

<style scoped>
/* =====================================================
   PAGE & SURFACE (NEUTRAL CHARCOAL DARK MODE)
===================================================== */
.user-page {
  min-height: 100vh;
  background-color: #f8fafc;
  color: #0f172a;
  transition: background-color 0.25s ease, color 0.25s ease;
}

.user-page.is-dark {
  background-color: #121214;
  color: #f4f4f5;
}

.page-title {
  color: #0f172a;
  letter-spacing: -0.4px;
}

.is-dark .page-title {
  color: #fafafa;
}

.page-subtitle,
.muted-text {
  color: #64748b;
}

.is-dark .page-subtitle,
.is-dark .muted-text {
  color: #a1a1aa;
}

.surface-card {
  background-color: #ffffff !important;
  color: #0f172a !important;
  border: 1px solid #e2e8f0;
  box-shadow: 0 10px 28px -10px rgba(15, 23, 42, 0.08) !important;
}

.is-dark .surface-card,
.surface-card.is-dark {
  background-color: #1e1e24 !important;
  color: #f4f4f5 !important;
  border-color: rgba(255, 255, 255, 0.08);
  box-shadow: 0 12px 32px -10px rgba(0, 0, 0, 0.65) !important;
}

.card-heading {
  color: #0f172a;
}

.is-dark .card-heading {
  color: #fafafa;
}

/* =====================================================
   IDENTITY CARD (LEFT)
===================================================== */
.cover-banner {
  height: 92px;
  position: relative;
  background: linear-gradient(135deg, #0f766e 0%, #0284c7 100%);
}

.is-dark .cover-banner {
  background: linear-gradient(135deg, #18181d 0%, #26262e 100%);
  border-bottom: 1px solid rgba(255, 255, 255, 0.07);
}

.cover-pattern {
  position: absolute;
  inset: 0;
  opacity: 0.2;
  background-image: radial-gradient(rgba(255, 255, 255, 0.6) 1px, transparent 1px);
  background-size: 14px 14px;
}

.avatar-wrapper {
  position: relative;
  width: 84px;
  height: 84px;
  margin-top: -42px;
}

.profile-avatar {
  background: linear-gradient(145deg, #10b981, #059669);
  border: 4px solid #ffffff;
  box-shadow: 0 8px 20px rgba(16, 185, 129, 0.28);
}

.is-dark .profile-avatar {
  border-color: #1e1e24;
}

.status-dot {
  position: absolute;
  bottom: 4px;
  right: 4px;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background-color: #22c55e;
  border: 3px solid #ffffff;
}

.is-dark .status-dot {
  border-color: #1e1e24;
}

.id-chip {
  border-color: #cbd5e1;
  color: #475569;
}

.is-dark .id-chip {
  border-color: rgba(255, 255, 255, 0.16);
  color: #d4d4d8;
}

.permissions-box {
  background-color: #f8fafc;
  border: 1px solid #e2e8f0;
}

.is-dark .permissions-box {
  background-color: #16161b;
  border-color: rgba(255, 255, 255, 0.07);
}

.permission-item {
  color: #334155;
}

.is-dark .permission-item {
  color: #d4d4d8;
}

/* =====================================================
   FORM & DIALOG
===================================================== */
.field-label {
  font-size: 0.82rem;
  font-weight: 600;
  color: #334155;
}

.is-dark .field-label {
  color: #d4d4d8;
}

.border-top {
  border-top: 1px solid #e2e8f0;
}

.is-dark .border-top {
  border-top-color: rgba(255, 255, 255, 0.08);
}

.dialog-header {
  background: linear-gradient(135deg, #0284c7 0%, #2563eb 100%);
}

.is-dark .dialog-header {
  background: linear-gradient(135deg, #0f766e 0%, #059669 100%);
  border-bottom: 1px solid rgba(255, 255, 255, 0.12);
}

.is-dark :deep(.modern-field .v-field) {
  background-color: #141418;
}

.is-dark :deep(.modern-field .v-field__outline) {
  color: rgba(255, 255, 255, 0.16);
}

.is-dark :deep(.modern-field .v-field__input),
.is-dark :deep(.modern-field .v-icon) {
  color: #f4f4f5 !important;
}
</style>