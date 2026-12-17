import { CreditCard, ShieldCheck, Store, Truck } from "lucide-react";
import { Link } from "react-router-dom";
import { useStore } from "@/lib/store";

export function AboutPage() {
  const { db } = useStore();

  return (
    <div className="container page-shell page-narrow">
      <div className="card" style={{ marginBottom: 22 }}>
        <span className="badge badge-brand" style={{ marginBottom: 10 }}>
          <Store size={13} aria-hidden="true" /> Resmi BEM SSMI
        </span>
        <h1 className="page-title" style={{ marginBottom: 10 }}>
          Tentang {db.settings.store_name}
        </h1>
        <p style={{ margin: "0 0 12px", lineHeight: 1.7 }}>
          {db.settings.store_name} adalah kanal resmi merchandise mahasiswa, perlengkapan kuliah,
          buku modul Divisi Riset, serta penjualan tiket seminar dan event kampus SSMI.
        </p>
        <p className="muted" style={{ margin: 0, lineHeight: 1.7 }}>
          Setiap transaksi mendukung program kerja kemahasiswaan, riset teknologi, dan pemberdayaan
          kewirausahaan mahasiswa di lingkungan SSMI.
        </p>
      </div>

      <div className="grid-3" style={{ marginBottom: 22 }}>
        <div className="card">
          <h3 className="card-heading">
            <CreditCard size={18} aria-hidden="true" /> Pembayaran DOKU
          </h3>
          <p className="mini-note" style={{ margin: 0, lineHeight: 1.6 }}>
            Pembayaran saat ini hanya tersedia melalui <strong>QRIS DOKU</strong> (Scan instan lewat GoPay, OVO, DANA, ShopeePay, dan Mobile Banking). Transfer bank Virtual Account dan kartu belum tersedia.
          </p>
        </div>
        <div className="card">
          <h3 className="card-heading">
            <Truck size={18} aria-hidden="true" /> Pengambilan di Sekretariat
          </h3>
          <p className="mini-note" style={{ margin: 0, lineHeight: 1.6 }}>
            Pesanan diambil gratis langsung di Sekretariat BEM SSMI Lt. 2. Layanan pengiriman kurir/ekspedisi saat ini belum tersedia.
          </p>
        </div>
        <div className="card">
          <h3 className="card-heading">
            <ShieldCheck size={18} aria-hidden="true" /> Garansi Tukar Ukuran
          </h3>
          <p className="mini-note" style={{ margin: 0, lineHeight: 1.6 }}>
            Salah pilih ukuran apparel? Tukar ukuran gratis di Sekretariat maks. 3 hari setelah paket
            diterima selama hangtag utuh.
          </p>
        </div>
      </div>

      <div className="card">
        <h2 className="card-heading">Sekretariat &amp; Layanan Bantuan</h2>
        <p style={{ margin: "0 0 8px" }}>
          <strong>Alamat:</strong> {db.settings.store_address}
        </p>
        <p style={{ margin: "0 0 8px" }}>
          <strong>Email Resmi:</strong> {db.settings.store_email}
        </p>
        <p style={{ margin: "0 0 18px" }}>
          <strong>WhatsApp Admin:</strong> {db.settings.store_phone}
        </p>
        <div className="action-row">
          <Link to="/katalog" className="btn btn-primary">
            Jelajahi Katalog Produk
          </Link>
          <Link to="/lacak-pesanan" className="btn btn-outline">
            Lacak Status Pesanan
          </Link>
        </div>
      </div>
    </div>
  );
}
