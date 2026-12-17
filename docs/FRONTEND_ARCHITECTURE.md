# Frontend Architecture - Aplikasi Gas

Dokumen ini memetakan arsitektur aktual `frontend-aplikasi-gas` dan menandai isu teknis yang
relevan dengan pembaruan kontrak API backend. Dokumen bersifat deskriptif; perubahan kode dilakukan
pada tahap implementasi terpisah.

## 1. Stack teknologi

- Vue 3 (`^3.2.13`) dengan Composition API dan sebagian wrapper Options API.
- Vuetify 3 (`^3.7.14`) untuk komponen UI.
- Vuex 4 (`^4.0.0`) sebagai state management. **Bukan Pinia.**
- Vue Router 4 (`^4.0.3`).
- Axios (`^1.7.0-beta.2`) sebagai HTTP client.
- TypeScript (`^5.8.3`).
- Build tool: Vue CLI 5 / webpack (`vue-cli-service`). Vite hanya dipakai oleh Vitest.
- Vitest + jsdom untuk test (belum ada script `test` di `package.json`).

Script resmi di `package.json`:

```json
{
  "serve": "vue-cli-service serve",
  "build": "vue-cli-service build",
  "lint": "vue-cli-service lint"
}
```

Tidak ada script `type-check`. Verifikasi tipe baseline memakai `npx tsc --noEmit`, dengan catatan
isi SFC `.vue` tidak diperiksa penuh karena `vue-tsc` belum terpasang.

## 2. Struktur direktori `src/`

```text
src/
  api/            # Method Axios mentah per resource (AuthApi, UserApi, StockApi, ...)
  services/       # Pembungkus api: try/catch, mapping error, return response.data.data
  store/          # Vuex: store.ts, storeconstant.ts, modules/<domain>/{actions,getters,mutations,index}.ts
  composables/    # State UI + akses store (useAuth, useTransaction, useStock, ...)
  views/          # Halaman route (banyak berupa wrapper tipis ke components)
  components/     # Komponen fitur per domain + globalComponent (SnackbarError/Success)
  router/         # Definisi route + navigation guard
  types/          # Interface/DTO per domain, re-export via types/index.ts
  utils/          # ErrorHandler, Validation, aturan titip tabung
  tests/          # Vitest spec (LoginView, titipTabung)
  plugins/        # Vuetify, webfontloader
```

Pola alur data:

```text
View/Component -> Composable -> Vuex action -> Service -> Api -> AxiosInstance -> Backend
                    ^                                             |
                    +----------- state/getter via Vuex ----------+
```

## 3. HTTP client dan konfigurasi

File: `src/api/AxiosInstance.ts`

- Saat ini `baseURL` di-hardcode: `http://127.0.0.1:8000/api/`.
- Target: dibaca dari `process.env.VUE_APP_API_BASE_URL` (konvensi Vue CLI 5/webpack). Contoh nilai
  ada di `.env.example`.
- Request interceptor mengambil token dari getter `auth/GET_USER_TOKEN_GETTER` dan menempelkannya ke
  `config.headers.Authorization` **tanpa prefix `Bearer`**. Ini dipertahankan karena sesuai
  `ApiAuthMiddleware` backend.
- Request interceptor menetapkan `Content-Type: application/json`, kecuali `FormData`
  (header `Content-Type` dihapus agar boundary otomatis).
- Response interceptor saat ini menghapus `localStorage.userData` pada status `401` **dan** `403`.

### Penanganan status HTTP

Kontrak baru:

- `401` = token tidak valid/expired. Wajib logout: bersihkan sesi (termasuk state Vuex) dan arahkan
  ke `/login`.
- `403` = role tidak cukup. **Jangan logout** user. Cukup tampilkan pesan akses ditolak.

Isu aktual: kesalahan memperlakukan `403` sama seperti `401` (menghapus `userData`). Selain itu,
interceptor hanya menghapus `localStorage`, tidak membersihkan `state.auth.authUser`, sehingga
getter `isAuthenticated` tetap benar sampai reload. Penanganan ini perlu diperbaiki pada tahap
implementasi.

### Pemetaan error

- `src/utils/ErrorHandler.ts` mengekstrak error validasi (`errors`), kode tunggal (`error`), atau
  `message`, lalu memetakan lewat kelas `src/utils/Validation.ts`.
- `src/composables/useGlobal.ts` menyediakan `validationError`, `validationErrorMessages`, dan
  `validationShowError` yang dipakai `SnackbarError`.
- `src/utils/globalErrorNotifier.ts` menangani `429` secara global: membaca `message` backend,
  `retry_after`/`Retry-After`, memakai fallback 60 detik, dan membatasi notifikasi berulang dengan
  cooldown 3 detik.
- `AxiosInstance` menyimpan payload `{ message, retryAfter, timestamp }` dengan key sessionStorage
  `rate_limit_error`, menandai `error.isRateLimitHandled`, lalu mengarahkan ke route
  `/too-many-requests` tanpa menimpa `error.response`.
- `src/views/TooManyRequests.vue` menampilkan `message` backend dan hitung mundur dari `retry_after`;
  route-nya memakai `auth: false` agar navigation guard tidak menembak API user.
- `AxiosInstance` tetap `Promise.reject(error)` agar state loading lokal berhenti lewat `finally`.
  Metadata `429` dipertahankan oleh `ErrorHandler` dan parser service; `useGlobal.validationError`
  mengarahkannya ke notifier global agar tidak muncul snackbar ganda.
- `src/main.ts` mencegah overlay `unhandledrejection` untuk `429` yang sudah ditangani tanpa mengubah
  alur `finally` pemanggil.
- `SnackbarSuccess` dipakai untuk notifikasi sukses berbasis flag `hasSaved`.

### Pemetaan DTO/types

- Method API mengembalikan `AxiosResponse`; service mengambil `response.data.data`.
- Interface di `src/types/` (mis. `Transaction`, `Stock`, `AuthUser`, `User`) menjadi kontrak lokal.
- `expiresIn` pada `types/Auth.ts` masih bertipe placeholder `'sdsds'`; `role` dan
  `token_expires_at` belum ada. Perlu disesuaikan pada tahap implementasi.

## 4. Autentikasi, sesi, dan router guard

### Alur login

1. `components/auth/Login.vue` memanggil `useAuth().login()`.
2. `useAuth` melakukan dispatch `auth/LOGIN_ACTION`.
3. `LOGIN_ACTION` memanggil `AUTH_ACTION` dengan `AuthService.login`.
4. `AuthService` memanggil `AuthApi.login` -> `POST /users/login`, lalu mengembalikan
   `response.data.data`.
5. `AUTH_ACTION` menyimpan `userData` dan `expirationDate` ke `localStorage`, lalu commit
   `SET_USER_TOKEN_DATA_MUTATION`.

`expiresIn` diperlakukan sebagai jumlah hari:

```ts
const expiresInMs = response.expiresIn * 24 * 60 * 60 * 1000;
```

Kontrak backend menyebut `expiresIn` bersatuan hari (contoh 1), sehingga perhitungan ini sesuai.
`token_expires_at` (ISO-8601) belum dipakai.

### Sesi dan auto-login

- `localStorage.userData` menyimpan objek auth (termasuk `token`).
- `localStorage.expirationDate` menyimpan timestamp kedaluwarsa.
- `AUTO_LOGIN_ACTION` membaca keduanya, logout bila sisa waktu < 1000 ms, atau mengisi ulang Vuex.
- Auto-login dipanggil di `src/main.ts` dan juga di `src/App.vue` (duplikasi).
- Logout (`LOGOUT_ACTION`) memanggil `DELETE /users/logout` bila ada `userData`, lalu membersihkan
  `localStorage` dan state auth.

### Router guard

File: `src/router/index.ts`

- Route dengan `meta.auth: true` mewajibkan `IS_USER_AUTHENTICATE_GETTER` bernilai benar.
- Guard memvalidasi token ke server via `UserApi.fetchCurrentUser()` (`GET /users/current`).
- Pada `401`, guard menghapus `localStorage.userData` lalu redirect `/login`.
- User yang sudah login dan membuka `/login` divalidasi lalu diarahkan ke `/`.
- Belum ada guard berbasis `role`. Menu dan route admin-only belum dibatasi.

### Register publik

`Login.vue` memiliki step/tab Register (nilai `step === 2`) yang memanggil `POST /users`. Sesuai
keputusan, tab Register publik akan **dihapus**. Pembuatan user baru hanya melalui halaman manajemen
User dan hanya untuk `role === 'admin'`.

## 5. Halaman utama dan alur fitur inti

| Route | View/Komponen | Fitur inti |
| --- | --- | --- |
| `/` | `views/dashboard/index.vue` | Ringkasan stok, penjualan, piutang, outstanding |
| `/transaction` | `views/transaction/TransactionView.vue` -> `components/transactions/Transaction.vue` | Create/edit transaksi, pembayaran CASH/PARTIAL |
| `/stock` | `views/stocks/StockView.vue` -> `components/stocks/Stock.vue` | Input kulakan, ringkasan stok, detail stok, edit stok |
| `/receivable` | `views/receivable/ReceivableView.vue` | Daftar piutang dan pembayaran |
| `/titip-tabung` | `views/titiptabung/TitipTabungView.vue` | Titip tabung/pending transaction |
| `/debt` | `views/debts/DebtView.vue` | Utang (menu saat ini dikomentari) |
| `/masteritem` | `views/masteritem/MasterItemView.vue` | Master item dan kategori |
| `/customer` | `views/customers/CustomerView.vue` | Master customer |
| `/asset` | `views/assets/AssetView.vue` | Aset dan owner |
| `/users` | `views/users/UserView.vue` -> `components/users/CurrentUser.vue` | Profil user saat ini |
| `/login` | `views/auth/LoginView.vue` -> `components/auth/Login.vue` | Login (dan Register publik yang akan dihapus) |

### Transaksi

- `useTransaction.ts` menyiapkan form, kalkulasi total, pembayaran CASH/PARTIAL, filter tanggal, dan
  dialog update.
- `TransactionService.createOrUpdateTransaction` menormalkan `stock`, `total`, `payment_method`,
  `paid_amount`, lalu memanggil `POST /transactions` atau `PATCH /transactions/{id}`.
- Service saat ini mengembalikan `void`, sehingga `warnings` top-level dari response backend (mis.
  `STOCK_NEGATIVE`) tidak terbaca dan tidak ditampilkan. Tahap implementasi perlu meneruskan
  `warnings` ke pemanggil dan menampilkan alert/snackbar.

### Stok

- `POST /stockitems/{itemId}` dipakai untuk input kulakan (`StockApi.create`) dan **tetap valid**
  untuk admin maupun operator.
- `PUT /stockitems/{id}` dipakai dialog "Update Stock" (`StockApi.update`). Backend baru menolak
  mutasi pada baris `SALE`, `SALE_REVERSAL`, dan `ADJUSTMENT` dengan `422`.
- Koreksi/edit stok manual harus bermigrasi ke `POST /stockitems/{itemId}/adjustments` dengan body
  `{ quantity, reason }` (`quantity` integer != 0, boleh negatif; `reason` wajib, maks 100) dan
  hanya untuk `role === 'admin'`.
- Detail stok yang ditampilkan dibatasi `stockDetails.slice(0, 3)`; tombol edit tersedia per baris.

### Piutang, Titip Tabung, dan Master Data

- Piutang: `useReceivable.ts` mengelola filter status, detail, dan pembayaran piutang; error
  dipetakan lewat `Validation.getErrorMessageCodeFromReceivable`.
- Titip Tabung: `useTitipTabung.ts` sudah menangani error `422` per-field dan snackbar, menjadi
  contoh pola penanganan form yang lebih lengkap.
- Master Data: masing-masing domain mengikuti pola `useX` -> Vuex module -> Service -> Api.

### Indikator silang dan modal gabungan antar/ambil + pelunasan

- Backend menyertakan snapshot `receivable` (`id`, `invoice_number`, `status`, `total_amount`,
  `paid_amount`, `remaining_amount`) pada resource pengiriman, titip tabung, dan pending
  titip/kirim dashboard. Tipe frontend memakai `ReceivableSnapshot`.
- Tabel `Pengiriman.vue`, `TitipTabung.vue`, dan `TablePendingTitipKirim.vue` menampilkan kolom
  **Status Bayar**: hijau `LUNAS` bila `receivable` null, status `PAID`, atau `remaining_amount <= 0`;
  oranye `Belum Lunas: Rp X` bila masih ada sisa.
- `TableOutstandingPayments.vue` menampilkan badge `Sisa Kirim: X` / `Sisa Titip: X` dari
  `fulfillment` (maksimum satu pengiriman/titip terkait transaksi sumber).
- Dialog Catat Pengantaran (`Pengiriman.vue`) dan Catat Pengambilan (`TitipTabung.vue`) memiliki
  section **Pembayaran Tagihan**. Checkbox "Sekaligus catat pembayaran" default mati dan otomatis
  aktif saat tombol "Semua Sisa" ditekan. Saat aktif, nominal default penuh sebesar
  `remaining_amount` (dibatasi maksimum) dan metode default `CASH`. Objek `payment` hanya dikirim
  di payload `catatPemenuhan` / `catatPengambilan` bila checkbox aktif dan nominal > 0.
- Bila tagihan sudah lunas atau tidak ada piutang, dialog menampilkan badge hijau
  "Tagihan Sudah Lunas" tanpa form pembayaran.
- Tombol **Antar** / **Ambil** di `TablePendingTitipKirim.vue` membuka dialog pemenuhan/pengambilan
  langsung di dashboard. Setelah sukses, `fetchPendingTitipKirim()` dan
  `fetchOutstandingPayments()` sama-sama dipanggil ulang.
- Form pembayaran dipusatkan di `composables/useFulfillmentPayment.ts` dan memakai
  `paymentmethod.activePaymentMethods` dari Vuex (default `CASH`). Tipe payload memakai
  `FulfillmentPayment`.

## 6. Isu teknis yang ditemukan

1. `baseURL` hardcoded `http://127.0.0.1:8000/api/` (akan diganti `process.env.VUE_APP_API_BASE_URL`).
2. `403` diperlakukan sebagai logout/token invalid; seharusnya hanya `401`.
3. Interceptor tidak membersihkan state Vuex saat `401`; hanya `localStorage`.
4. Register publik masih tersedia di `Login.vue`; bertentangan dengan aturan admin-only.
5. Tipe auth belum mendukung `role`, `token_expires_at`; `expiresIn` masih placeholder.
6. `warnings` dari create/edit transaksi belum ditangani.
7. Edit stok manual masih memakai `PUT /stockitems/{id}`; belum ada dukungan `adjustments`.
8. Belum ada role-based UI/route guard; menu User tampil untuk semua role.
9. Auto-login dipanggil ganda (`main.ts` dan `App.vue`).
10. Tidak ada script `test`/`type-check`; `vue-tsc` tidak terpasang.
11. Lint baseline memiliki 13 warning (`no-explicit-any` dan satu unused import), tanpa error.
12. `tsconfig.json` mereferensikan `vite.config.ts` yang tidak ada; proyek memakai `vue.config.js`.
13. Perubahan uncommitted yang sudah ada (`package.json`, `package-lock.json`, `.gitignore`,
    `TheNavigation.vue`, `useNavigation.ts`) harus dihormati dan tidak ditimpa.

## 7. Keputusan implementasi yang sudah disepakati

- Environment: gunakan `process.env.VUE_APP_API_BASE_URL`, bukan `VITE_API_BASE_URL`. Sediakan
  `.env.example` berisi `VUE_APP_API_BASE_URL=http://127.0.0.1:8000/api/`.
- Token tetap dikirim mentah pada header `Authorization` tanpa prefix `Bearer`.
- `POST /stockitems/{itemId}` (input kulakan) dipertahankan untuk admin dan operator.
- Koreksi stok manual pindah ke `POST /stockitems/{itemId}/adjustments`, khusus admin.
- Tab Register publik dihapus; pembuatan user dari halaman manajemen User oleh admin.
- `401` logout, `403` tidak logout (cukup pesan akses ditolak).
- `warnings` stok negatif ditampilkan ke pengguna.
