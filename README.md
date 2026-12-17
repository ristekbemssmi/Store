# BEM SSMI Official Store (React.js)

Aplikasi E-Commerce resmi **BEM SSMI Official Store** berbasis **React 19 + TypeScript + Vite + Tailwind CSS v4**, terintegrasi simulasi & alur **DOKU Checkout v1 (QRIS, Virtual Account, E-Wallet, Kartu)**, penghitung ongkos kirim ekspedisi Indonesia, serta panel **Admin Dashboard**.

## Fitur Utama

- **Storefront Nautical Parchment**: Tampilan penuh layar pada desktop PC dengan peta laut interaktif (`sea-chart-bg.svg`) dan kartu bergaya ekspedisi.
- **Katalog, Pencarian & Detail Produk**: Filter kategori, rentang harga, Flash Sale, stok, pemilih varian ukuran/warna, estimasi ongkir 16 provinsi, dan ulasan pembeli.
- **Keranjang & Checkout DOKU**: Voucher diskon (`BEMSSMI10`, `MAHASISWA25`, `MERCHBARU`, `ONGKIRHEMAT`), ongkir otomatis + subsidi Zona 1–2, QRIS EMVCo QR generator, dan simulator webhook DOKU.
- **Pelacakan Pesanan & Invoice Cetak**: Timeline 5 tahap dan cetak/simpan PDF invoice.
- **Dashboard Admin (`/admin`)**: Ringkasan penjualan, analitik kanal, manajemen pesanan + resi, toggle Flash Sale/aktif produk, diagnostik signature HMAC-SHA256 DOKU, dan pengaturan profil toko.

## Akun Demo

- **Admin**: `admin@bemssmi.id` / `AdminBemSSMI2026!`
- **Pelanggan**: `budi@mahasiswa.id` / `Mahasiswa2026!`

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
