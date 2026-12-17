# BEM SSMI Official Store (React.js)

Aplikasi E-Commerce resmi **BEM SSMI Official Store** berbasis **React 19 + TypeScript + Vite + Tailwind CSS v4** dengan tema Nautical Expedition Parchment, pembayaran **QRIS DOKU**, pengambilan pesanan di **Sekretariat BEM SSMI**, dukungan kode voucher saat checkout, serta **Dashboard Admin** terintegrasi.

## Fitur Utama

- **Storefront Nautical Parchment**: Tampilan penuh layar pada desktop PC dengan peta laut interaktif (`sea-chart-bg.svg`) dan kartu bergaya ekspedisi.
- **Katalog, Pencarian & Detail Produk**: Filter kategori, rentang harga, Flash Sale, stok, pemilih varian ukuran/warna, dan ulasan pembeli.
- **Checkout QRIS DOKU & Kode Voucher**: Pembayaran menggunakan QRIS DOKU, pengambilan pesanan di Sekretariat BEM SSMI, serta kolom kode voucher opsional pada ringkasan checkout.
- **Pelacakan Pesanan & Invoice Cetak**: Timeline 5 tahap dan cetak/simpan PDF invoice.
- **Dashboard Admin (`/admin`)**: Tambah & edit produk baru, toggle Flash Sale/aktif, kelola pesanan & resi, kelola kode voucher internal, diagnostik HMAC-SHA256 DOKU, dan profil toko.

## Menjalankan Lokal

```bash
npm install
npm run build
npm start
```

Atau mode pengembangan Vite HMR:

```bash
npm run dev
```

## Deploy di Hostinger (Node.js 22.x / Static Hosting)

Konfigurasi `vite.config.ts` sudah mengarah langsung ke `outDir: "dist"` dan `public/.htaccess` disertakan agar SPA routing tidak mengalami error `403` / `404`.

- **Build command**: `npm run build`
- **Output directory**: `dist`
- **Start command (jika Node Web App)**: `npm start`
