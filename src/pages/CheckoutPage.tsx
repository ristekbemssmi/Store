import { useMemo, useState } from "react";
import { CreditCard, ShieldCheck, Ticket } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { formatRupiah } from "@/lib/format";
import { INDONESIAN_PROVINCES, calculateShippingOptions } from "@/lib/shipping";
import { useStore } from "@/lib/store";

const DOKU_METHODS = [
  {
    value: "QRIS",
    title: "QRIS DOKU",
    sub: "Bayar instan lewat GoPay, OVO, DANA, ShopeePay, dan Mobile Banking",
    available: true,
  },
  {
    value: "VIRTUAL_ACCOUNT_BCA",
    title: "BCA Virtual Account",
    sub: "Transfer bank BCA Virtual Account",
    available: false,
  },
  {
    value: "VIRTUAL_ACCOUNT_BANK_MANDIRI",
    title: "Mandiri Virtual Account",
    sub: "Transfer bank Mandiri Livin' / ATM",
    available: false,
  },
  {
    value: "VIRTUAL_ACCOUNT_BNI_BRI",
    title: "BNI / BRI Virtual Account",
    sub: "Transfer bank BNI & BRI Mobile",
    available: false,
  },
  {
    value: "EWALLET_CARD",
    title: "E-Wallet Direct / Kartu Kredit / Gerai Retail",
    sub: "Aktivasi langsung OVO, DANA, ShopeePay, Visa & Alfamart",
    available: false,
  },
];

export function CheckoutPage() {
  const navigate = useNavigate();
  const { currentUser, cartSummary, validateVoucher, submitCheckout, pushToast } = useStore();

  const [customerName, setCustomerName] = useState(currentUser?.name || "");
  const [customerEmail, setCustomerEmail] = useState(currentUser?.email || "");
  const [customerPhone, setCustomerPhone] = useState(currentUser?.phone || "");
  const [province, setProvince] = useState("Jawa Barat");
  const [city, setCity] = useState("Depok");
  const [fullAddress, setFullAddress] = useState("Ambil langsung di Sekretariat BEM SSMI Lt. 2");

  const shippingOptions = useMemo(
    () =>
      calculateShippingOptions(
        province,
        cartSummary.total_weight_grams,
        cartSummary.subtotal,
      ),
    [province, cartSummary.total_weight_grams, cartSummary.subtotal],
  );

  const pickupOption = shippingOptions.find((o) => o.available) || shippingOptions[0];
  const [selectedShippingId, setSelectedShippingId] = useState<string>(pickupOption?.id || "");
  const activeShipping = shippingOptions.find((o) => o.id === selectedShippingId && o.available) || pickupOption;

  const [voucherInput, setVoucherInput] = useState("");
  const [appliedVoucher, setAppliedVoucher] = useState("");
  const [paymentPref] = useState("QRIS");
  const [notes, setNotes] = useState("");

  const voucherCheck = useMemo(
    () => (appliedVoucher ? validateVoucher(appliedVoucher, cartSummary.subtotal) : null),
    [appliedVoucher, cartSummary.subtotal, validateVoucher],
  );

  const discountAmount = voucherCheck?.valid ? voucherCheck.discount : 0;
  const shippingCost = activeShipping?.cost ?? 0;
  const totalAmount = Math.max(0, cartSummary.subtotal - discountAmount + shippingCost);

  if (cartSummary.items.length === 0) {
    return (
      <div className="container page-shell">
        <div className="card empty-state" style={{ textAlign: "center", padding: "52px 24px" }}>
          <h1 className="page-title">Keranjang Masih Kosong</h1>
          <p className="muted" style={{ margin: "10px 0 20px" }}>
            Tambahkan merchandise atau tiket acara BEM SSMI sebelum melanjutkan ke pembayaran QRIS DOKU.
          </p>
          <Link to="/katalog" className="btn btn-primary btn-lg">
            Jelajahi Katalog
          </Link>
        </div>
      </div>
    );
  }

  const handleApplyVoucher = () => {
    const code = voucherInput.trim().toUpperCase();
    const res = validateVoucher(code, cartSummary.subtotal);
    if (!res.valid) {
      pushToast(res.message, "warning");
      return;
    }
    setAppliedVoucher(res.voucher!.code);
    pushToast(res.message, "success");
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeShipping || !activeShipping.available) {
      pushToast("Pilih pengambilan di Sekretariat BEM SSMI.", "warning");
      return;
    }
    const result = submitCheckout({
      customer_name: customerName,
      customer_email: customerEmail,
      customer_phone: customerPhone,
      shipping_province: province,
      shipping_city: city,
      shipping_district: "Beji",
      shipping_postal_code: "16424",
      shipping_address: fullAddress || "Sekretariat BEM SSMI Lt. 2",
      courier_code: activeShipping.code,
      courier_service: activeShipping.service,
      voucher_code: voucherCheck?.valid ? appliedVoucher : "",
      payment_method_pref: paymentPref,
      notes,
    });

    if (!result.ok || !result.invoiceNumber) {
      pushToast(result.message, "error");
      return;
    }
    navigate(`/doku-simulator/${result.invoiceNumber}`);
  };

  return (
    <div className="container page-shell">
      <div className="page-heading-row">
        <h1 className="page-title">Checkout &amp; Pembayaran QRIS DOKU</h1>
      </div>

      <form onSubmit={handleSubmit} className="checkout-grid">
        <div className="stack-md">
          <div className="card">
            <h3 className="card-heading">1. Data Pembeli &amp; Informasi Pengambilan</h3>
            <div className="grid-2">
              <div className="form-group">
                <label className="form-label">Nama Lengkap Pembeli *</label>
                <input
                  type="text"
                  className="form-control"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Nama lengkap"
                />
              </div>
              <div className="form-group">
                <label className="form-label">Email (untuk Invoice) *</label>
                <input
                  type="email"
                  className="form-control"
                  required
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  placeholder="nama@bemssmi.com"
                />
              </div>
            </div>

            <div className="grid-2">
              <div className="form-group">
                <label className="form-label">Nomor WhatsApp / HP *</label>
                <input
                  type="text"
                  className="form-control"
                  required
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="0812xxxxxxxx"
                />
              </div>
              <div className="form-group">
                <label className="form-label">Wilayah Kampus / Kota</label>
                <select
                  className="form-control"
                  value={province}
                  onChange={(e) => {
                    const p = INDONESIAN_PROVINCES.find((x) => x.name === e.target.value);
                    setProvince(e.target.value);
                    if (p?.cities[0]) setCity(p.cities[0]);
                  }}
                >
                  {INDONESIAN_PROVINCES.map((prov) => (
                    <option key={prov.name} value={prov.name}>
                      {prov.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Lokasi Pengambilan / Keterangan</label>
              <input
                type="text"
                className="form-control"
                value={fullAddress}
                onChange={(e) => setFullAddress(e.target.value)}
                placeholder="Sekretariat BEM SSMI Lt. 2"
              />
            </div>
          </div>

          <div className="card">
            <div className="panel-heading">
              <h3 className="card-heading" style={{ margin: 0 }}>
                2. Pengiriman / Pengambilan Pesanan
              </h3>
              <span className="mini-note">Ekspedisi kurir belum tersedia</span>
            </div>
            <div style={{ display: "grid", gap: 10 }}>
              {shippingOptions.map((opt) => (
                <label
                  key={opt.id}
                  className={`radio-card ${
                    opt.available && selectedShippingId === opt.id ? "selected" : ""
                  }`}
                  style={
                    opt.available
                      ? undefined
                      : { opacity: 0.65, cursor: "not-allowed", background: "var(--parchment)" }
                  }
                >
                  <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                    <input
                      type="radio"
                      name="shipping_opt"
                      disabled={!opt.available}
                      checked={opt.available && selectedShippingId === opt.id}
                      onChange={() => {
                        if (opt.available) setSelectedShippingId(opt.id);
                      }}
                    />
                    <div>
                      <strong>
                        {opt.code === "PICKUP" ? "Ambil di Sekretariat BEM SSMI" : `${opt.code} — ${opt.service}`}
                      </strong>
                      <div className="mini-note">{opt.desc}</div>
                    </div>
                  </div>
                  {opt.available ? (
                    <span className="badge badge-green">Gratis · Tersedia</span>
                  ) : (
                    <span className="badge badge-slate">Belum Tersedia</span>
                  )}
                </label>
              ))}
            </div>
          </div>

          <div className="card">
            <h3 className="card-heading">
              <CreditCard size={18} aria-hidden="true" /> 3. Metode Pembayaran
            </h3>
            <div style={{ display: "grid", gap: 10 }}>
              {DOKU_METHODS.map((m) => (
                <label
                  key={m.value}
                  className={`radio-card ${m.available && paymentPref === m.value ? "selected" : ""}`}
                  style={
                    m.available
                      ? undefined
                      : { opacity: 0.65, cursor: "not-allowed", background: "var(--parchment)" }
                  }
                >
                  <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                    <input
                      type="radio"
                      name="payment_pref"
                      disabled={!m.available}
                      checked={m.available && paymentPref === m.value}
                      onChange={() => {}}
                    />
                    <div>
                      <strong>{m.title}</strong>
                      <div className="mini-note">
                        {m.available ? m.sub : `${m.sub} — Belum tersedia, hanya bisa QRIS DOKU`}
                      </div>
                    </div>
                  </div>
                  {m.available ? (
                    <span className="badge badge-green">Aktif</span>
                  ) : (
                    <span className="badge badge-slate">Belum Tersedia</span>
                  )}
                </label>
              ))}
            </div>

            <div className="form-group" style={{ marginTop: 14, marginBottom: 0 }}>
              <label className="form-label">Catatan Pesanan (Opsional)</label>
              <input
                type="text"
                className="form-control"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Misal: waktu pengambilan di sekretariat atau keterangan ukuran"
              />
            </div>
          </div>
        </div>

        <div className="card summary-sticky">
          <h3 className="card-heading">Ringkasan Pesanan</h3>
          <div className="order-items-scroll">
            {cartSummary.items.map((item) => (
              <div key={item.key} className="order-item-row">
                <div>
                  <strong>{item.product.name}</strong>
                  <div className="mini-note">
                    {item.variant_label ? `${item.variant_label} • ` : ""}
                    {item.quantity} × {formatRupiah(item.unit_price)}
                  </div>
                </div>
                <strong>{formatRupiah(item.line_total)}</strong>
              </div>
            ))}
          </div>

          <div style={{ borderTop: "1.5px dashed rgba(35,48,61,.2)", paddingTop: 12, marginTop: 10 }}>
            <label className="form-label" style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <Ticket size={14} aria-hidden="true" /> Punya Kode Voucher? (Opsional)
            </label>
            <div style={{ display: "flex", gap: 8 }}>
              <input
                type="text"
                className="form-control"
                placeholder="Masukkan kode voucher"
                value={voucherInput}
                onChange={(e) => setVoucherInput(e.target.value)}
              />
              <button type="button" onClick={handleApplyVoucher} className="btn btn-outline btn-sm">
                Pakai
              </button>
            </div>
          </div>

          <div style={{ marginTop: 14 }}>
            <div className="summary-row">
              <span>Subtotal Produk</span>
              <strong>{formatRupiah(cartSummary.subtotal)}</strong>
            </div>
            <div className="summary-row">
              <span>Pengambilan ({activeShipping?.code || "PICKUP"})</span>
              <strong>Gratis</strong>
            </div>
            {discountAmount > 0 && (
              <div className="summary-row" style={{ color: "var(--forest-ok)" }}>
                <span>Diskon ({appliedVoucher})</span>
                <strong>−{formatRupiah(discountAmount)}</strong>
              </div>
            )}
            <div className="summary-row summary-total">
              <span>Total Bayar</span>
              <span className="navy">{formatRupiah(totalAmount)}</span>
            </div>
          </div>

          <button type="submit" className="btn btn-primary btn-lg btn-block">
            <ShieldCheck size={18} aria-hidden="true" /> Lanjut Bayar QRIS DOKU
          </button>
          <p className="summary-note" style={{ marginTop: 10 }}>
            Pembayaran hanya tersedia via QRIS DOKU.
          </p>
        </div>
      </form>
    </div>
  );
}
