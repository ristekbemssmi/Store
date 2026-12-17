import { useEffect, useMemo, useState } from "react";
import { CreditCard, MapPin, ShieldCheck, Ticket } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { formatRupiah } from "@/lib/format";
import { INDONESIAN_PROVINCES, calculateShippingOptions } from "@/lib/shipping";
import { useStore } from "@/lib/store";

const DOKU_METHODS = [
  { value: "ALL", title: "Bebas Pilih di Halaman DOKU", sub: "Tampilkan QRIS, VA Bank, OVO/DANA/ShopeePay & Kartu" },
  { value: "QRIS", title: "QRIS (GoPay, OVO, DANA, ShopeePay, M-Banking)", sub: "Pembayaran instan via scan QR" },
  { value: "VIRTUAL_ACCOUNT_BCA", title: "BCA Virtual Account", sub: "Transfer VA otomatis terverifikasi" },
  { value: "VIRTUAL_ACCOUNT_BANK_MANDIRI", title: "Mandiri Virtual Account", sub: "Livin' by Mandiri / ATM" },
  { value: "VIRTUAL_ACCOUNT_BNI", title: "BNI / BRI Virtual Account", sub: "Mobile Banking & ATM Bersama" },
];

export function CheckoutPage() {
  const navigate = useNavigate();
  const { db, currentUser, cartSummary, validateVoucher, submitCheckout, pushToast } = useStore();

  const savedAddresses = useMemo(
    () => (currentUser ? db.addresses.filter((a) => a.user_id === currentUser.id) : []),
    [db.addresses, currentUser],
  );

  const initialAddr = savedAddresses[0];
  const [customerName, setCustomerName] = useState(
    initialAddr?.recipient_name || currentUser?.name || "",
  );
  const [customerEmail, setCustomerEmail] = useState(currentUser?.email || "");
  const [customerPhone, setCustomerPhone] = useState(
    initialAddr?.phone || currentUser?.phone || "",
  );
  const [province, setProvince] = useState(initialAddr?.province || "Jawa Barat");
  const [city, setCity] = useState(initialAddr?.city || "Depok");
  const [district, setDistrict] = useState(initialAddr?.district || "Beji");
  const [postalCode, setPostalCode] = useState(initialAddr?.postal_code || "16424");
  const [fullAddress, setFullAddress] = useState(initialAddr?.full_address || "");
  const [selectedAddrId, setSelectedAddrId] = useState<number | null>(initialAddr?.id ?? null);

  const shippingOptions = useMemo(
    () =>
      calculateShippingOptions(
        province,
        cartSummary.total_weight_grams,
        cartSummary.subtotal,
      ),
    [province, cartSummary.total_weight_grams, cartSummary.subtotal],
  );

  const [selectedShippingId, setSelectedShippingId] = useState<string>(
    shippingOptions[1]?.id || shippingOptions[0]?.id || "PICKUP::Ambil di Sekretariat BEM SSMI",
  );

  useEffect(() => {
    if (!shippingOptions.some((o) => o.id === selectedShippingId)) {
      setSelectedShippingId(shippingOptions[0]?.id || "");
    }
  }, [shippingOptions, selectedShippingId]);

  const activeShipping =
    shippingOptions.find((o) => o.id === selectedShippingId) || shippingOptions[0];

  const [voucherInput, setVoucherInput] = useState("");
  const [appliedVoucher, setAppliedVoucher] = useState("");
  const [paymentPref, setPaymentPref] = useState("ALL");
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
            Tambahkan merchandise atau tiket acara BEM SSMI sebelum menuju checkout DOKU.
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
    if (!activeShipping) {
      pushToast("Pilih layanan pengiriman terlebih dahulu.", "warning");
      return;
    }
    const result = submitCheckout({
      customer_name: customerName,
      customer_email: customerEmail,
      customer_phone: customerPhone,
      shipping_province: province,
      shipping_city: city,
      shipping_district: district,
      shipping_postal_code: postalCode,
      shipping_address: fullAddress,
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
        <h1 className="page-title">Checkout &amp; Pembayaran DOKU</h1>
        <span className="badge badge-amber">
          Mode DOKU: {(db.settings.doku_mode || "simulator").toUpperCase()}
        </span>
      </div>

      <form onSubmit={handleSubmit} className="checkout-grid">
        <div className="stack-md">
          {savedAddresses.length > 0 && (
            <div className="card">
              <h3 className="card-heading">
                <MapPin size={18} aria-hidden="true" /> Pilih Alamat Tersimpan
              </h3>
              <div style={{ display: "grid", gap: 10 }}>
                {savedAddresses.map((a) => (
                  <label
                    key={a.id}
                    className={`radio-card ${selectedAddrId === a.id ? "selected" : ""}`}
                    onClick={() => {
                      setSelectedAddrId(a.id);
                      setCustomerName(a.recipient_name);
                      setCustomerPhone(a.phone);
                      setProvince(a.province);
                      setCity(a.city);
                      setDistrict(a.district);
                      setPostalCode(a.postal_code);
                      setFullAddress(a.full_address);
                    }}
                  >
                    <div>
                      <strong>
                        {a.label} — {a.recipient_name}
                      </strong>{" "}
                      ({a.phone})
                      <div className="mini-note">
                        {a.full_address}, {a.district}, {a.city}, {a.province} {a.postal_code}
                      </div>
                    </div>
                    <input
                      type="radio"
                      name="saved_addr"
                      checked={selectedAddrId === a.id}
                      onChange={() => {}}
                    />
                  </label>
                ))}
              </div>
            </div>
          )}

          <div className="card">
            <h3 className="card-heading">1. Data Penerima &amp; Alamat Pengiriman</h3>
            <div className="grid-2">
              <div className="form-group">
                <label className="form-label">Nama Lengkap Penerima *</label>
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
                  placeholder="nama@email.com"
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
                <label className="form-label">Provinsi Tujuan *</label>
                <select
                  className="form-control"
                  value={province}
                  onChange={(e) => setProvince(e.target.value)}
                >
                  {INDONESIAN_PROVINCES.map((prov) => (
                    <option key={prov.name} value={prov.name}>
                      {prov.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid-3">
              <div className="form-group">
                <label className="form-label">Kota / Kabupaten *</label>
                <input
                  type="text"
                  className="form-control"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Kecamatan</label>
                <input
                  type="text"
                  className="form-control"
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  placeholder="Contoh: Beji"
                />
              </div>
              <div className="form-group">
                <label className="form-label">Kode Pos</label>
                <input
                  type="text"
                  className="form-control"
                  value={postalCode}
                  onChange={(e) => setPostalCode(e.target.value)}
                  placeholder="16424"
                />
              </div>
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Alamat Lengkap *</label>
              <textarea
                rows={2}
                className="form-control"
                required
                value={fullAddress}
                onChange={(e) => setFullAddress(e.target.value)}
                placeholder="Jalan, nomor rumah/kos, patokan (atau 'Ambil di Sekretariat')"
              />
            </div>
          </div>

          <div className="card">
            <div className="panel-heading">
              <h3 className="card-heading" style={{ margin: 0 }}>
                2. Pilih Ekspedisi / Pengiriman
              </h3>
              <span className="mini-note">
                Berat Total: <strong>{cartSummary.total_weight_grams}g</strong>
              </span>
            </div>
            <div style={{ display: "grid", gap: 10 }}>
              {shippingOptions.map((opt) => (
                <label
                  key={opt.id}
                  className={`radio-card ${selectedShippingId === opt.id ? "selected" : ""}`}
                >
                  <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                    <input
                      type="radio"
                      name="shipping_opt"
                      checked={selectedShippingId === opt.id}
                      onChange={() => setSelectedShippingId(opt.id)}
                    />
                    <div>
                      <strong>
                        {opt.code} — {opt.service}
                      </strong>{" "}
                      <span className="mini-note">({opt.etd})</span>
                      <div className="mini-note">{opt.desc}</div>
                    </div>
                  </div>
                  <strong>{opt.cost === 0 ? "Gratis" : formatRupiah(opt.cost)}</strong>
                </label>
              ))}
            </div>
          </div>

          <div className="card">
            <h3 className="card-heading">
              <CreditCard size={18} aria-hidden="true" /> 3. Metode Pembayaran DOKU Checkout
            </h3>
            <div style={{ display: "grid", gap: 10 }}>
              {DOKU_METHODS.map((m) => (
                <label
                  key={m.value}
                  className={`radio-card ${paymentPref === m.value ? "selected" : ""}`}
                >
                  <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                    <input
                      type="radio"
                      name="payment_pref"
                      checked={paymentPref === m.value}
                      onChange={() => setPaymentPref(m.value)}
                    />
                    <div>
                      <strong>{m.title}</strong>
                      <div className="mini-note">{m.sub}</div>
                    </div>
                  </div>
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
                placeholder="Misal: ukuran cadangan atau waktu pengambilan di sekretariat"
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
              <Ticket size={14} aria-hidden="true" /> Kode Voucher Promo
            </label>
            <div style={{ display: "flex", gap: 8 }}>
              <input
                type="text"
                className="form-control"
                placeholder="Contoh: BEMSSMI10"
                value={voucherInput}
                onChange={(e) => setVoucherInput(e.target.value)}
              />
              <button type="button" onClick={handleApplyVoucher} className="btn btn-outline btn-sm">
                Pakai
              </button>
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 8 }}>
              {db.vouchers
                .filter((v) => v.is_active)
                .map((v) => (
                  <button
                    key={v.id}
                    type="button"
                    className="voucher-chip"
                    onClick={() => {
                      setVoucherInput(v.code);
                      const res = validateVoucher(v.code, cartSummary.subtotal);
                      if (res.valid) {
                        setAppliedVoucher(v.code);
                        pushToast(res.message, "success");
                      } else {
                        pushToast(res.message, "warning");
                      }
                    }}
                  >
                    {v.code}
                  </button>
                ))}
            </div>
          </div>

          <div style={{ marginTop: 14 }}>
            <div className="summary-row">
              <span>Subtotal Produk</span>
              <strong>{formatRupiah(cartSummary.subtotal)}</strong>
            </div>
            <div className="summary-row">
              <span>Ongkos Kirim ({activeShipping?.code || "-"})</span>
              <strong>{shippingCost === 0 ? "Gratis" : formatRupiah(shippingCost)}</strong>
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
            <ShieldCheck size={18} aria-hidden="true" /> Bayar Sekarang via DOKU
          </button>
          <p className="summary-note" style={{ marginTop: 10 }}>
            Tagihan VA &amp; QRIS dibuat otomatis saat melanjutkan.
          </p>
        </div>
      </form>
    </div>
  );
}
