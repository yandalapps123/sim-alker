# SIM-ALKER PLN ES SBU — PWA (GitHub Pages)

Versi Progressive Web App dari SIM-ALKER V.5. Bisa di-*install* di HP (Android/iOS) dan laptop seperti aplikasi biasa, dengan backend tetap di Google Apps Script + Google Sheets/Supabase.

```
GitHub Pages (index.html + PWA)  ──POST JSON──►  Apps Script Web App (doPost → API_Router.gs → Code.gs)
        │                                                   │
        └──── baca cepat langsung ──► Supabase ◄────────────┘
```

## Isi Repo

| File | Fungsi |
|---|---|
| `index.html` | Tampilan aplikasi (sama dengan Index.html V.5 + tag PWA) |
| `config.js` | **Isi URL Web App GAS di sini** |
| `gas-bridge.js` | Pengganti `google.script.run` → `fetch` ke GAS |
| `pwa.js` | Registrasi service worker, tombol Install, banner offline |
| `sw.js` | Service worker (cache tampilan & library agar cepat/offline) |
| `manifest.webmanifest`, `icons/` | Identitas aplikasi (nama, ikon, warna) |
| `API_Router.gs` | **Ditambahkan ke project Apps Script** (bukan untuk GitHub) |

---

## Langkah 1 — Update Apps Script (backend)

1. Buka Spreadsheet → **Extensions → Apps Script**.
2. Klik **+ → Script**, beri nama `API_Router`, lalu tempel isi file `API_Router.gs`. Simpan.
   (Code.gs tidak perlu diubah.)
3. **Deploy → Manage deployments → ✏️ Edit** deployment yang ada → Version: **New version**.
   - Execute as: **Me**
   - Who has access: **Anyone**
4. Salin **Web app URL** (berakhiran `/exec`).

> Mengedit deployment yang lama membuat URL tetap sama. Jika membuat deployment baru, URL berubah dan `config.js` harus disesuaikan.

## Langkah 2 — Isi `config.js`

```js
GAS_API_URL: 'https://script.google.com/macros/s/AKfycb.../exec',
```

## Langkah 3 — Upload ke GitHub & aktifkan Pages

1. Buat repo baru di GitHub, misal `sim-alker` (Public, atau Private jika akun GitHub Pro/Team).
2. Upload semua file di folder ini **kecuali `API_Router.gs`** (boleh ikut, tidak berbahaya). Pastikan file `.nojekyll` ikut ter-upload.
   - Lewat web: **Add file → Upload files**, seret seluruh isi folder.
   - Lewat terminal:
     ```bash
     git init && git add . && git commit -m "SIM-ALKER PWA"
     git branch -M main
     git remote add origin https://github.com/USERNAME/sim-alker.git
     git push -u origin main
     ```
3. Repo → **Settings → Pages** → Source: **Deploy from a branch** → Branch `main` / `(root)` → Save.
4. Tunggu ±1 menit, aplikasi aktif di `https://USERNAME.github.io/sim-alker/`.

## Langkah 4 — Install di perangkat

- **Android (Chrome):** buka link → tombol **Install Aplikasi** di pojok kanan bawah, atau menu ⋮ → *Install app*.
- **iPhone (Safari):** buka link → tombol Share → **Add to Home Screen**.
- **Laptop (Chrome/Edge):** ikon install di address bar.

---

## Update aplikasi

- Ubah file di repo → commit → naikkan `CACHE_VERSION` di `sw.js` (misal `v1.0.1`). Pengguna akan melihat notifikasi "Versi baru tersedia".
- Jika mengubah Code.gs: **Deploy → Manage deployments → Edit → New version** (URL tetap).

## Mode Offline

Tampilan dan data terakhir yang sudah dimuat tetap bisa dibuka tanpa internet (dari cache browser). Simpan/ubah/hapus data tetap butuh koneksi.

## Troubleshooting

| Gejala | Solusi |
|---|---|
| "URL Web App GAS belum diisi" | Isi `GAS_API_URL` di `config.js` |
| "Respons server tidak valid" | Web App belum *Anyone*, atau `API_Router.gs` belum ditambah / belum Deploy New Version |
| "Fungsi 'x' tidak diizinkan" | Tambahkan nama fungsi ke whitelist di `API_Router.gs` |
| Tampilan lama terus muncul | Naikkan `CACHE_VERSION` di `sw.js`, atau hard-refresh (Ctrl+Shift+R) |
| Login gagal "Failed to fetch" | Cek URL `/exec` benar & bisa dibuka di browser |
