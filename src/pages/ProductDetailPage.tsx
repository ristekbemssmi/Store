import { useEffect, useMemo, useState } from "react";
import { Heart, MessageSquare, ShieldCheck, ShoppingCart, Star, Truck, Zap } from "lucide-react";
import { AnimatePresence, m } from "motion/react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ProductCard } from "@/components/ProductCard";
import { discountPercent, formatRupiah, formatShortDateTime } from "@/lib/format";
import { useStore } from "@/lib/store";

export function ProductDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { db, addToCart, toggleWishlist, isWishlisted, submitReview, pushToast, currentUser } = useStore();

  const product = useMemo(
    () => db.products.find((p) => p.slug === slug && p.is_active) || null,
    [db.products, slug],
  );

  const [activeImage, setActiveImage] = useState("");
  const [selectedVariantId, setSelectedVariantId] = useState<number | null>(null);
  const [qty, setQty] = useState(1);
  const [revName, setRevName] = useState(currentUser?.name || "");
  const [revRating, setRevRating] = useState(5);
  const [revComment, setRevComment] = useState("");

  useEffect(() => {
    if (!product) return;
    setActiveImage(product.images[0]?.image_url || product.image_url);
    const firstAvail =
      product.variants.find((v) => v.is_active && v.stock > 0) || product.variants[0] || null;
    setSelectedVariantId(firstAvail ? firstAvail.id : null);
    setQty(1);
  }, [product?.id]);

  useEffect(() => {
    if (currentUser?.name && !revName) setRevName(currentUser.name);
  }, [currentUser, revName]);

  if (!product) {
    return (
      <div className="container page-shell">
        <div className="card empty-state" style={{ padding: "56px 24px", textAlign: "center" }}>
          <h1 className="page-title">Produk Tidak Ditemukan</h1>
          <p className="muted" style={{ margin: "12px 0 22px" }}>
            Produk yang Anda cari tidak tersedia atau sudah diarsipkan.
          </p>
          <Link to="/katalog" className="btn btn-primary">
            Kembali ke Katalog
          </Link>
        </div>
      </div>
    );
  }

  const activeVariant =
    product.variants.find((v) => v.id === selectedVariantId) || product.variants[0] || null;
  const activePrice = product.price + (activeVariant ? activeVariant.price_diff : 0);
  const activeCompare =
    product.compare_at_price && product.compare_at_price > product.price
      ? product.compare_at_price + (activeVariant ? activeVariant.price_diff : 0)
      : null;
  const activeStock = activeVariant ? activeVariant.stock : product.stock;
  const activeSku = activeVariant ? activeVariant.sku : product.sku;
  const disc = discountPercent(activePrice, activeCompare);
  const wishlisted = isWishlisted(product.id);

  const related = db.products
    .filter((p) => p.is_active && p.id !== product.id && p.category_id === product.category_id)
    .slice(0, 4);

  const handleAdd = (openDrawer: boolean) => {
    if (activeStock <= 0) {
      pushToast("Stok varian ini sedang habis.", "warning");
      return;
    }
    const ok = addToCart(product.id, activeVariant?.id ?? null, qty);
    if (ok && !openDrawer) {
      navigate("/checkout");
    }
  };

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = submitReview(product.id, revRating, revComment, revName);
    if (res.ok) setRevComment("");
    else pushToast(res.message, "warning");
  };

  return (
    <div className="container page-shell">
      <div className="breadcrumb-bar">
        <Link to="/">Beranda</Link> /{" "}
        <Link to={`/katalog?kategori=${product.category_slug}`}>{product.category_name}</Link> /{" "}
        <strong>{product.name}</strong>
      </div>

      <div className="detail-grid">
        <div className="detail-left-col">
          <div className="card gallery-card">
            <div className="gallery-main">
              <AnimatePresence mode="wait" initial={false}>
                <m.img
                  key={activeImage || product.image_url}
                  src={activeImage || product.image_url}
                  alt={product.name}
                  initial={{ opacity: 0, scale: 0.975 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.985 }}
                  transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                />
              </AnimatePresence>
            </div>
            {product.images.length > 1 && (
              <div className="gallery-thumbs">
                {product.images.map((img) => (
                  <button
                    key={img.id}
                    type="button"
                    className={`thumb-btn ${activeImage === img.image_url ? "active" : ""}`}
                    onClick={() => setActiveImage(img.image_url)}
                  >
                    <img src={img.image_url} alt={img.alt_text} />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="card" style={{ padding: "16px 18px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 10 }}>
              <Truck size={15} aria-hidden="true" />
              <strong style={{ fontSize: 13.5, color: "var(--ink)" }}>
                Pengambilan &amp; Pengiriman
              </strong>
            </div>
            <div style={{ display: "grid", gap: 8 }}>
              <div className="estimate-row" style={{ gap: 12 }}>
                <span style={{ fontSize: 13 }}>
                  <strong>Sekretariat BEM SSMI</strong> (Gedung PKM Lt. 2)
                </span>
                <span className="badge badge-green" style={{ flexShrink: 0 }}>
                  Gratis · Tersedia
                </span>
              </div>
              <div className="estimate-row" style={{ gap: 12, opacity: 0.72 }}>
                <span style={{ fontSize: 13 }}>Ekspedisi Kurir (JNE, J&amp;T, SiCepat, GoSend)</span>
                <span className="badge badge-slate">Belum Tersedia</span>
              </div>
            </div>
          </div>
        </div>

        <div className="card">
          <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", marginBottom: 8 }}>
            <span className="badge badge-brand">{product.category_name}</span>
            {product.is_flash_sale && (
              <span className="badge badge-red">
                <Zap size={12} aria-hidden="true" /> Flash Sale
              </span>
            )}
            <span className="badge badge-slate">SKU: {activeSku}</span>
          </div>

          <h1 className="page-title" style={{ marginBottom: 8 }}>
            {product.name}
          </h1>
          <div className="detail-meta">
            <span className="inline-flex items-center gap-1">
              <strong className="star-accent inline-flex items-center gap-1">
                <Star size={14} fill="currentColor" aria-hidden="true" />{" "}
                {product.rating_avg.toFixed(1)}
              </strong>{" "}
              ({product.review_count} ulasan)
            </span>
            <span>•</span>
            <span>
              Terjual <strong>{product.sold_count}</strong>
            </span>
            <span>•</span>
            <span>Berat {product.weight_grams}g</span>
          </div>

          <div className="price-panel" style={{ marginBottom: 18 }}>
            <div style={{ display: "flex", alignItems: "baseline", gap: 12, flexWrap: "wrap" }}>
              <span style={{ fontSize: 28, fontWeight: 800, color: "var(--ink)" }}>
                {formatRupiah(activePrice)}
              </span>
              {activeCompare && (
                <>
                  <span style={{ fontSize: 15, color: "var(--muted)", textDecoration: "line-through" }}>
                    {formatRupiah(activeCompare)}
                  </span>
                  <span className="badge badge-red">Hemat {disc}%</span>
                </>
              )}
            </div>
          </div>

          <p className="detail-summary">{product.short_desc}</p>

          {product.variants.length > 0 && (
            <div className="form-group">
              <label className="form-label">Pilih {product.variants[0].variant_name}:</label>
              <div className="variant-chips">
                {product.variants.map((v) => (
                  <button
                    key={v.id}
                    type="button"
                    className={`variant-chip ${activeVariant?.id === v.id ? "active" : ""}`}
                    onClick={() => {
                      setSelectedVariantId(v.id);
                      setQty(1);
                    }}
                    disabled={v.stock <= 0}
                  >
                    {v.variant_value}
                    {v.price_diff > 0 ? ` (+${formatRupiah(v.price_diff)})` : ""}
                    {v.stock <= 0 ? " [Habis]" : ""}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="form-group qty-row">
            <div>
              <label className="form-label">Jumlah:</label>
              <div className="qty-stepper">
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  aria-label="Kurangi"
                >
                  -
                </button>
                <input
                  type="number"
                  value={qty}
                  min={1}
                  max={Math.max(1, activeStock)}
                  onChange={(e) =>
                    setQty(Math.max(1, Math.min(activeStock || 1, Number(e.target.value) || 1)))
                  }
                />
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.min(Math.max(1, activeStock), q + 1))}
                  aria-label="Tambah"
                >
                  +
                </button>
              </div>
            </div>
            <div className="muted stock-note">
              Stok tersisa: <strong style={{ color: "var(--ink)" }}>{activeStock}</strong> unit
            </div>
          </div>

          <div className="detail-actions">
            <button
              type="button"
              className="btn btn-primary btn-lg"
              style={{ flex: 1 }}
              onClick={() => handleAdd(true)}
              disabled={activeStock <= 0}
            >
              <ShoppingCart size={17} aria-hidden="true" /> Tambah ke Keranjang
            </button>
            <button
              type="button"
              className="btn btn-outline btn-lg"
              onClick={() => handleAdd(false)}
              disabled={activeStock <= 0}
            >
              Beli Langsung (QRIS DOKU)
            </button>
            <button
              type="button"
              className="btn btn-outline btn-lg"
              onClick={() => toggleWishlist(product.id)}
              aria-label="Simpan favorit"
            >
              <Heart size={16} fill={wishlisted ? "currentColor" : "none"} aria-hidden="true" />
            </button>
          </div>

          <div
            className="soft-panel"
            style={{
              marginTop: 4,
              padding: "12px 14px",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 12,
              flexWrap: "wrap",
            }}
          >
            <span style={{ display: "inline-flex", alignItems: "center", gap: 8, fontSize: 13 }}>
              <ShieldCheck size={16} aria-hidden="true" />
              <span>Pembayaran khusus via <strong>QRIS DOKU</strong></span>
            </span>
            <span className="mini-note">Tukar ukuran maks. 3 hari</span>
          </div>
        </div>
      </div>

      {/* Description & Specs + Reviews */}
      <div className="grid-2" style={{ marginTop: 8, alignItems: "start" }}>
        <div className="card">
          <h2 className="card-heading">Deskripsi &amp; Spesifikasi Produk</h2>
          <p className="detail-description" style={{ whiteSpace: "pre-line" }}>
            {product.description}
          </p>
          {Object.keys(product.specs || {}).length > 0 && (
            <div className="table-wrap" style={{ marginTop: 16 }}>
              <table className="data-table">
                <tbody>
                  {Object.entries(product.specs).map(([k, v]) => (
                    <tr key={k}>
                      <td style={{ fontWeight: 700, width: "42%" }}>{k}</td>
                      <td>{v}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="card">
          <h2 className="card-heading">
            <MessageSquare size={18} aria-hidden="true" /> Ulasan Pembeli ({product.reviews.length})
          </h2>
          {product.reviews.length > 0 ? (
            <div style={{ display: "grid", gap: 12, marginBottom: 18 }}>
              {product.reviews.map((r) => (
                <div key={r.id} className="review-item">
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 4 }}>
                    <strong>{r.reviewer_name}</strong>
                    <span className="inline-flex items-center gap-0.5 text-[#d97706]">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          size={13}
                          fill={i < r.rating ? "currentColor" : "none"}
                          aria-hidden="true"
                        />
                      ))}
                    </span>
                  </div>
                  <p className="review-comment" style={{ margin: "4px 0" }}>
                    {r.comment}
                  </p>
                  <div className="mini-note">{formatShortDateTime(r.created_at)}</div>
                </div>
              ))}
            </div>
          ) : (
            <p className="mini-note" style={{ marginBottom: 16 }}>
              Belum ada ulasan. Jadilah yang pertama mengulas produk ini!
            </p>
          )}

          <form
            onSubmit={handleReviewSubmit}
            style={{ borderTop: "1.5px dashed rgba(35,48,61,.2)", paddingTop: 14, display: "grid", gap: 10 }}
          >
            <strong style={{ fontSize: 14 }}>Tulis Ulasan</strong>
            <div className="grid-2" style={{ gap: 10 }}>
              <input
                type="text"
                className="form-control"
                placeholder="Nama Anda"
                value={revName}
                onChange={(e) => setRevName(e.target.value)}
              />
              <select
                className="form-control"
                value={revRating}
                onChange={(e) => setRevRating(Number(e.target.value))}
              >
                <option value={5}>5 Bintang — Sangat Puas</option>
                <option value={4}>4 Bintang — Bagus</option>
                <option value={3}>3 Bintang — Cukup</option>
                <option value={2}>2 Bintang — Kurang</option>
                <option value={1}>1 Bintang — Buruk</option>
              </select>
            </div>
            <textarea
              rows={2}
              className="form-control"
              placeholder="Ceritakan kualitas bahan, ukuran, dan pengiriman..."
              value={revComment}
              onChange={(e) => setRevComment(e.target.value)}
            />
            <button type="submit" className="btn btn-primary btn-sm" style={{ width: "fit-content" }}>
              Kirim Ulasan
            </button>
          </form>
        </div>
      </div>

      {related.length > 0 && (
        <section className="section" style={{ paddingBottom: 0 }}>
          <div className="section-head">
            <h2 className="section-title">Produk Serupa di Kategori Ini</h2>
            <Link to={`/katalog?kategori=${product.category_slug}`} className="section-more-link">
              Lihat Semua
            </Link>
          </div>
          <div className="product-grid">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
