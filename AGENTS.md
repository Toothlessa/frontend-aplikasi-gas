# Aturan untuk agen coding (frontend-aplikasi-gas)

Repo ini adalah frontend Vue 3 + Vuetify + Vuex yang dibangun dengan Vue CLI 5 (webpack).
Baca `docs/FRONTEND_ARCHITECTURE.md` sebelum mengubah kode. Aturan di `AGENTS.md` induk
(`/home/toothless/Projects/gas-app/AGENTS.md`) tetap berlaku dan tidak boleh ditimpa.

## Perintah verifikasi wajib

Jalankan sebelum dan sesudah mengubah kode, dari root `frontend-aplikasi-gas`:

```bash
# 1. Lint tanpa auto-fix (aman untuk memeriksa, tidak mengubah file)
npx vue-cli-service lint --no-fix

# 2. Type check baseline (tidak memeriksa isi SFC .vue secara penuh; vue-tsc tidak terpasang)
npx tsc --noEmit

# 3. Build resmi
npm run build
```

Catatan:
- `npm run lint` menjalankan ESLint dengan auto-fix. Gunakan hanya bila memang ingin merapikan file.
- Tidak ada script `type-check` atau `test` di `package.json`. Vitest tersedia untuk test, tetapi
  jalankan hanya bila diminta.
- Laporkan hasil perintah yang benar-benar dijalankan. Jangan klaim lulus bila belum dijalankan.

## Aturan wajib

1. Dilarang mengubah versi dependensi di `package.json`/`package-lock.json` tanpa izin eksplisit.
2. Dilarang menambah package baru tanpa izin eksplisit.
3. Komponen baru wajib memakai `<script setup lang="ts">`. Jangan mencampur Options API dan
   Composition API dalam satu komponen. Jangan mengonversi komponen lama kecuali diminta.
4. Gunakan komponen Vuetify (`v-*`) dan util yang sudah ada. Ikuti pola
   `View -> Composables -> Vuex Store -> Service -> Api -> AxiosInstance`.
5. Jangan memanggil Axios langsung dari komponen. Tambahkan method di `src/api/`, lalu `src/services/`,
   lalu action Vuex, lalu composable jika diperlukan.
6. Jangan menghardcode URL maupun token. Base URL HTTP client dibaca dari
   `process.env.VUE_APP_API_BASE_URL` (konvensi Vue CLI 5/webpack). Nilai default lokal:
   `http://127.0.0.1:8000/api/`. Salin `.env.example` menjadi `.env.local` bila perlu.
7. Token dikirim mentah pada header `Authorization` tanpa prefix `Bearer`, sesuai
   `ApiAuthMiddleware` di backend. Jangan menambahkan `Bearer `.
8. Jangan membaca/menampilkan isi `.env`, `.env.local`, atau kredensial lain.
9. Jangan mengubah `vue.config.js`, `tsconfig.json`, `vitest.config.ts`, `.eslintrc*`, atau
   konfigurasi build lain tanpa izin eksplisit.
10. Jangan commit, push, atau membuat PR kecuali diminta eksplisit. Hormati perubahan uncommitted
    yang sudah ada dan jangan menimpanya.
11. Setelah tahap eksplorasi, berhenti dan tunggu konfirmasi sebelum mengedit kode.
12. Dilarang perintah destruktif seperti `rm -rf`, `git reset --hard`, `git clean`, atau force push.

## Kontrak API yang perlu dijaga

- `POST /users/login` mengembalikan `token`, `token_expires_at` (ISO-8601), `expiresIn` (hari),
  dan `role` (`admin`/`operator`).
- `401` berarti token tidak valid/expired dan wajib logout. `403` berarti role tidak cukup dan
  tidak boleh logout user.
- `POST /users` (registrasi/buat user) hanya untuk `role === 'admin'`. Tab Register publik di
  `Login.vue` akan dihapus; pembuatan user dilakukan dari halaman manajemen User oleh admin.
- `POST /stockitems/{itemId}` (input kulakan) tetap valid untuk admin dan operator.
- Koreksi/edit stok manual tidak memakai `PUT /stockitems/{id}`, melainkan
  `POST /stockitems/{itemId}/adjustments` dengan body `{ quantity, reason }` dan hanya untuk admin.
- Response create/edit transaksi menyertakan `warnings` top-level (mis. `STOCK_NEGATIVE`) yang perlu
  ditampilkan ke pengguna.
