import { useMemo, useState } from "react";
import { Heart, LogOut, MapPin, Plus, ShieldCheck } from "lucide-react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { ProductCard } from "@/components/ProductCard";
import { ORDER_STATUS_META, formatRupiah, formatShortDateTime } from "@/lib/format";
import { INDONESIAN_PROVINCES } from "@/lib/shipping";
import { useStore } from "@/lib/store";

export function AccountPage() {
  const { db, currentUser, wishlistIds, logout, addAddress } = useStore();
  const navigate = useNavigate();

  const [showAddrForm, setShowAddrForm] = useState(false);
  const [label, setLabel] = useState("Kos Kampus");
  const [recipient, setRecipient] = useState(currentUser?.name || "");
  const [phone, setPhone] = useState(currentUser?.phone || "");
  const [province, setProvince] = useState("Jawa Barat");
  const [city, setCity] = useState("Depok");
  const [district, setDistrict] = useState("");
  const [zip, setZip] = useState("");
  const [fullAddr, setFullAddr] = useState("");

  const myOrders = useMemo(
    () =>
      currentUser
        ? db.orders.filter(
            (o) =>
              o.user_id === currentUser.id ||
              o.customer_email.toLowerCase() === currentUser.email.toLowerCase(),
          )
        : [],
    [db.orders, currentUser],
  );

  const myAddresses = useMemo(
    () => (currentUser ? db.addresses.filter((a) => a.user_id === currentUser.id) : []),
    [db.addresses, currentUser],
  );

  const wishlistProducts = useMemo(
    () => db.products.filter((p) => p.is_active && wishlistIds.includes(p.id)),
    [db.products, wishlistIds],
  );

  if (!currentUser) {
    return <Navigate to="/login?next=/akun" replace />;
  }

  const handleSaveAddr = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullAddr.trim()) return;
    addAddress({
      label: label.trim() || "Alamat Utama",
      recipient_name: recipient.trim() || currentUser.name,
      phone: phone.trim() || currentUser.phone,
      province,
      city: city.trim(),
      district: district.trim(),
      postal_code: zip.trim(),
      full_address: fullAddr.trim(),
    });
    setFullAddr("");
    setShowAddrForm(false);
  };

  return (
    <div className="container page-shell">
      <div className="page-heading-row" style={{ marginBottom: 20 }}>
        <div>
          <h1 className="page-title">Halo, {currentUser.name}</h1>
          <div className="mini-note">
            {currentUser.email} • {currentUser.phone || "-"}
          </div>
        </div>
        <div className="action-row">
          {currentUser.role === "admin" && (
            <Link to="/admin" className="btn btn-primary btn-sm">
              <ShieldCheck size={15} aria-hidden="true" /> Buka Panel Admin
            </Link>
          )}
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={() => {
              logout();
              navigate("/");
            }}
          >
            <LogOut size={15} aria-hidden="true" /> Keluar
          </button>
        </div>
      </div>

      <div className="grid-2" style={{ alignItems: "start" }}>
        <div className="card">
          <h2 className="card-heading">Riwayat Pesanan ({myOrders.length})</h2>
          {myOrders.length > 0 ? (
            <div style={{ display: "grid", gap: 12 }}>
              {myOrders.map((o) => {
                const st = ORDER_STATUS_META[o.status] || { label: o.status, tone: "slate" };
                return (
                  <div key={o.invoice_number} className="soft-panel">
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        flexWrap: "wrap",
                        gap: 8,
                        marginBottom: 6,
                      }}
                    >
                      <strong>{o.invoice_number}</strong>
                      <span className={`badge badge-${st.tone}`}>{st.label}</span>
                    </div>
                    <div className="mini-note" style={{ marginBottom: 8 }}>
                      {formatShortDateTime(o.created_at)} • {o.items.length} item •{" "}
                      <strong>{formatRupiah(o.total_amount)}</strong>
                    </div>
                    <div className="action-row">
                      <Link to={`/pembayaran/status/${o.invoice_number}`} className="btn btn-primary btn-sm">
                        Status Bayar
                      </Link>
                      <Link to={`/invoice/${o.invoice_number}`} className="btn btn-outline btn-sm">
                        Invoice
                      </Link>
                      <Link
                        to={`/lacak-pesanan?invoice=${o.invoice_number}`}
                        className="btn btn-outline btn-sm"
                      >
                        Lacak
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="mini-note">Belum ada pesanan yang dibuat dengan akun ini.</p>
          )}
        </div>

        <div className="card">
          <div className="panel-heading">
            <h2 className="card-heading" style={{ margin: 0 }}>
              <MapPin size={18} aria-hidden="true" /> Alamat Tersimpan ({myAddresses.length})
            </h2>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => setShowAddrForm((v) => !v)}
            >
              <Plus size={14} aria-hidden="true" /> Tambah Alamat
            </button>
          </div>

          {showAddrForm && (
            <form
              onSubmit={handleSaveAddr}
              className="soft-panel"
              style={{ marginBottom: 14, display: "grid", gap: 8 }}
            >
              <div className="grid-2" style={{ gap: 8 }}>
                <input
                  type="text"
                  className="form-control"
                  placeholder="Label (Kos/Rumah)"
                  value={label}
                  onChange={(e) => setLabel(e.target.value)}
                />
                <input
                  type="text"
                  className="form-control"
                  placeholder="Nama Penerima"
                  value={recipient}
                  onChange={(e) => setRecipient(e.target.value)}
                />
              </div>
              <div className="grid-2" style={{ gap: 8 }}>
                <input
                  type="text"
                  className="form-control"
                  placeholder="No. HP"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
                <select
                  className="form-control"
                  value={province}
                  onChange={(e) => setProvince(e.target.value)}
                >
                  {INDONESIAN_PROVINCES.map((p) => (
                    <option key={p.name} value={p.name}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid-3" style={{ gap: 8 }}>
                <input
                  type="text"
                  className="form-control"
                  placeholder="Kota/Kab"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                />
                <input
                  type="text"
                  className="form-control"
                  placeholder="Kecamatan"
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                />
                <input
                  type="text"
                  className="form-control"
                  placeholder="Kode Pos"
                  value={zip}
                  onChange={(e) => setZip(e.target.value)}
                />
              </div>
              <textarea
                rows={2}
                className="form-control"
                required
                placeholder="Alamat lengkap"
                value={fullAddr}
                onChange={(e) => setFullAddr(e.target.value)}
              />
              <button type="submit" className="btn btn-primary btn-sm" style={{ width: "fit-content" }}>
                Simpan Alamat
              </button>
            </form>
          )}

          {myAddresses.length > 0 ? (
            <div style={{ display: "grid", gap: 10 }}>
              {myAddresses.map((a) => (
                <div key={a.id} className="soft-panel">
                  <strong>
                    {a.label} — {a.recipient_name}
                  </strong>{" "}
                  <span className="mini-note">({a.phone})</span>
                  <div className="mini-note" style={{ marginTop: 4 }}>
                    {a.full_address}, {a.district}, {a.city}, {a.province} {a.postal_code}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="mini-note">Belum ada alamat tersimpan.</p>
          )}
        </div>
      </div>

      <section className="section" style={{ paddingBottom: 0 }}>
        <div className="section-head">
          <h2 className="section-title">
            <Heart size={20} aria-hidden="true" /> Wishlist Produk Favorit ({wishlistProducts.length})
          </h2>
          <Link to="/katalog" className="section-more-link">
            Tambah Produk
          </Link>
        </div>
        {wishlistProducts.length > 0 ? (
          <div className="product-grid">
            {wishlistProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        ) : (
          <div className="card">
            <p className="mini-note" style={{ margin: 0 }}>
              Belum ada produk favorit. Tekan ikon hati pada kartu produk untuk menyimpannya di sini.
            </p>
          </div>
        )}
      </section>
    </div>
  );
}
