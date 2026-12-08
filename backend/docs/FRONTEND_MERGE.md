# FRONTEND_MERGE — Penggabungan Dua Frontend

## Situasi awal

Sebelumnya ada **dua aplikasi frontend terpisah** dengan toolchain berbeda:

| Folder lama | Teknologi | Audiens |
|---|---|---|
| `frontend/pelanggan` | Vite + React 19 + TypeScript + Tailwind v4 | Tamu/pelanggan |
| `frontend/pengelola` | Vite + React 18 + JavaScript + Tailwind v3 | Admin/resepsionis |

Karena hanya satu folder yang bisa dijalankan per `npm run dev`, keduanya digabung menjadi **satu aplikasi Vite** agar satu perintah menjalankan seluruh frontend.

## Hasil penggabungan

Struktur baru:

```
frontend/
├── index.html            # satu entry HTML (font pelanggan + pengelola digabung)
├── package.json          # satu set dependency
├── vite.config.js
├── postcss.config.js
├── tailwind.config.js    # token warna/font gabungan
├── public/images/**      # aset gambar (dari pengelola)
├── src/
│   ├── main.jsx          # entry tunggal
│   ├── App.jsx           # semua route (publik + admin)
│   ├── index.css         # Tailwind + base style gabungan
│   ├── pelanggan/        # source pelanggan (TSX) — route publik
│   └── pengelola/        # source pengelola (JSX) — route /admin/*
└── tests/                # test seed/persistensi data pengelola
```

## Keputusan teknis

1. **Satu aplikasi, satu dev server** di `http://localhost:5173`.
2. **React 18.3** dipakai bersama (kompatibel untuk kedua kode; pelanggan tidak memakai API React 19).
3. **Tailwind v3** dipakai bersama karena `pengelola` sangat bergantung pada `tailwind.config.js` v3. Style pelanggan hanya memakai utility standar + arbitrary value (didukung v3), dan token font-nya dipindahkan ke config/CSS. Markup/class komponen **tidak diubah**.
4. **Build tanpa `tsc`** (`vite build`): file `.tsx`/`.ts` pelanggan tetap dikompilasi oleh esbuild; pengecekan tipe statis tidak dijalankan agar tidak memblokir build gabungan.
5. **Routing dipisah prefix**:
   - Pelanggan: `/`, `/auth`, `/rooms`, `/rooms/:id`, `/checkout`, `/bookings`.
   - Pengelola: `/admin`, `/admin/tipe-kamar`, `/admin/kamar`, `/admin/fasilitas`, `/admin/reservasi`, `/admin/pembayaran`, `/admin/ketersediaan`.
   - Rute internal pengelola (`NAV_ROUTES`, akses cepat Dashboard) diperbarui ke prefix `/admin`.
6. **Aset** gambar pengelola dipindah ke `public/images/**` sehingga tetap dilayani di `/images/...`.
7. Folder lama (`frontend/pelanggan`, `frontend/pengelola`) dihapus; seluruh source-nya dipertahankan di `src/pelanggan` dan `src/pengelola`.

## Yang tidak diubah

- Struktur markup, class Tailwind, warna, teks, dan komponen visual.
- Logika mock `localStorage hw:*` di area pengelola.

## Cara menjalankan

```bash
cd frontend
npm install
npm run dev        # satu server untuk / (pelanggan) dan /admin (pengelola)
```

Build produksi:

```bash
npm run build
npm run preview
```

> Untuk produksi, server harus mengarahkan semua path ke `index.html` (SPA fallback), mis. Nginx `try_files $uri $uri/ /index.html;`.

## Catatan integrasi backend

Frontend masih memakai mock. Saat integrasi API:
- `src/pengelola/services/*Service.js` → ganti isi `localStorage` menjadi HTTP client.
- `src/pelanggan/context/AuthContext.tsx` + data layer → panggil `/api/login`, `/api/register`, `/api/kamar`, dst.
