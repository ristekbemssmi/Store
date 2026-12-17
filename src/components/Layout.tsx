import React, { useEffect, useMemo, useState } from "react";
import {
  Home,
  LayoutGrid,
  Menu,
  Search,
  ShoppingCart,
  Store,
  Truck,
  User as UserIcon,
  X,
  Zap,
} from "lucide-react";
import { AnimatePresence, m } from "motion/react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import bemLogo from "@/assets/logo-bem-ssmi.svg";
import { formatRupiah } from "@/lib/format";
import { useStore } from "@/lib/store";

export function Layout({ children }: { children: React.ReactNode }) {
  const {
    db,
    currentUser,
    cartSummary,
    cartOpen,
    setCartOpen,
    updateCartQty,
    removeFromCart,
    toasts,
    dismissToast,
  } = useStore();
  const location = useLocation();
  const navigate = useNavigate();

  const [searchQuery, setSearchQuery] = useState("");
  const [searchFocused, setSearchFocused] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);

  const searchParams = new URLSearchParams(location.search);
  const isFlashActive = location.pathname === "/katalog" && searchParams.get("flash") === "1";

  useEffect(() => {
    setMobileMenuOpen(false);
    setMobileSearchOpen(false);
    setSearchFocused(false);
    setCartOpen(false);
  }, [location.pathname, location.search, setCartOpen]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setCartOpen(false);
        setMobileMenuOpen(false);
        setMobileSearchOpen(false);
        setSearchFocused(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [setCartOpen]);

  const searchMatches = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (q.length < 2) return [];
    return db.products
      .filter(
        (p) =>
          p.is_active &&
          `${p.name} ${p.category_name} ${p.sku} ${p.short_desc}`.toLowerCase().includes(q),
      )
      .slice(0, 6);
  }, [db.products, searchQuery]);

  const submitSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    setSearchFocused(false);
    setMobileSearchOpen(false);
    navigate(q ? `/katalog?q=${encodeURIComponent(q)}` : "/katalog");
  };

  return (
    <>
      <header className="pill-header-shell no-print" id="site-header">
        <div className="pill-navbar">
          <Link to="/" className="pill-brand">
            <span className="pill-brand-logo-wrap">
              <img src={bemLogo} alt="Logo BEM SSMI" className="pill-brand-logo" />
            </span>
            <span className="pill-brand-text">
              <span className="pill-brand-name">BEM SSMI</span>
              <span className="pill-brand-sub">Official Store</span>
            </span>
          </Link>

          <nav className="pill-nav-links" aria-label="Menu Utama">
            <Link to="/" className={`pill-link ${location.pathname === "/" ? "active" : ""}`}>
              Beranda
            </Link>
            <Link
              to="/katalog"
              className={`pill-link ${location.pathname === "/katalog" && !isFlashActive ? "active" : ""}`}
            >
              Katalog
            </Link>
            <Link to="/katalog?flash=1" className={`pill-link ${isFlashActive ? "active" : ""}`}>
              Flash Sale
            </Link>
            <Link
              to="/lacak-pesanan"
              className={`pill-link ${location.pathname === "/lacak-pesanan" ? "active" : ""}`}
            >
              Lacak
            </Link>
            <Link
              to="/tentang"
              className={`pill-link ${location.pathname === "/tentang" ? "active" : ""}`}
            >
              Tentang
            </Link>
          </nav>

          <div className="pill-actions">
            <div className="pill-search-wrap" id="pill-search-wrap">
              <form className="pill-search-form" onSubmit={submitSearch}>
                <Search size={15} aria-hidden="true" />
                <input
                  id="header-search-input"
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onFocus={() => setSearchFocused(true)}
                  onBlur={() => window.setTimeout(() => setSearchFocused(false), 180)}
                  placeholder="Cari produk"
                  autoComplete="off"
                  aria-label="Cari produk"
                />
              </form>
              <AnimatePresence>
                {searchFocused && searchQuery.trim().length >= 2 && (
                  <m.div
                    key="desktop-search-dd"
                    initial={{ opacity: 0, y: -6, scale: 0.985 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -4, scale: 0.985 }}
                    transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                    className="search-dropdown open"
                    id="search-dropdown"
                  >
                    {searchMatches.length > 0 ? (
                      searchMatches.map((p) => (
                        <Link
                          key={p.id}
                          to={`/produk/${p.slug}`}
                          className="suggest-item"
                          onClick={() => setSearchFocused(false)}
                        >
                          <img src={p.image_url} alt={p.name} />
                          <div>
                            <div style={{ fontWeight: 700, fontSize: 13.5, color: "var(--ink)" }}>{p.name}</div>
                            <div style={{ fontSize: 12, color: "var(--muted)" }}>
                              {p.category_name} · {formatRupiah(p.price)}
                            </div>
                          </div>
                        </Link>
                      ))
                    ) : (
                      <div style={{ padding: "12px 14px", fontSize: 13, color: "var(--muted)" }}>
                        Tidak ada produk cocok untuk "{searchQuery.trim()}"
                      </div>
                    )}
                  </m.div>
                )}
              </AnimatePresence>
            </div>

            <button
              type="button"
              className="pill-action-btn mobile-only-btn"
              onClick={() => setMobileSearchOpen((v) => !v)}
              aria-label="Cari produk"
              aria-expanded={mobileSearchOpen}
            >
              <Search size={16} aria-hidden="true" />
            </button>

            <button
              type="button"
              className="pill-action-btn"
              onClick={() => setCartOpen(true)}
              id="header-cart-btn"
              aria-label="Keranjang"
            >
              <ShoppingCart size={16} aria-hidden="true" />
              <m.span
                key={cartSummary.total_qty}
                initial={{ scale: 0.72 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", stiffness: 520, damping: 22 }}
                className="cart-badge"
                id="header-cart-count"
              >
                {cartSummary.total_qty}
              </m.span>
            </button>

            {currentUser ? (
              <>
                <Link
                  to="/akun"
                  className="pill-action-btn desktop-only-action"
                  title={currentUser.name}
                >
                  <UserIcon size={16} aria-hidden="true" />
                  <span className="pill-user-label">
                    {currentUser.role === "admin" ? "Akun" : currentUser.name.split(" ")[0]}
                  </span>
                </Link>
                {currentUser.role === "admin" && (
                  <Link to="/admin" className="pill-cta-btn desktop-only-action">
                    Admin
                  </Link>
                )}
              </>
            ) : (
              <Link to="/login" className="pill-cta-btn desktop-only-action">
                Masuk
              </Link>
            )}

            <button
              type="button"
              className="pill-action-btn mobile-only-btn"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Buka menu navigasi"
              aria-expanded={mobileMenuOpen}
            >
              <Menu size={16} aria-hidden="true" />
            </button>
          </div>
        </div>

        <AnimatePresence>
          {mobileSearchOpen && (
            <m.div
              key="mobile-search-panel"
              initial={{ opacity: 0, y: -8, scale: 0.985 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -6, scale: 0.985 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              style={{ marginTop: 8, pointerEvents: "auto" }}
            >
              <form
                onSubmit={submitSearch}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  background: "var(--parchment)",
                  padding: 8,
                  borderRadius: 14,
                  border: "2px solid var(--ink)",
                  boxShadow: "0 4px 0 var(--ocean-shadow)",
                }}
              >
                <input
                  type="search"
                  className="form-control"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Cari hoodie, lanyard, tiket seminar..."
                  autoFocus
                />
                <button type="submit" className="btn btn-primary btn-sm" style={{ flexShrink: 0 }}>
                  Cari
                </button>
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() => setMobileSearchOpen(false)}
                  aria-label="Tutup pencarian"
                  style={{ minWidth: 38, minHeight: 38, padding: "6px 8px", flexShrink: 0 }}
                >
                  <X size={16} aria-hidden="true" />
                </button>
              </form>
            </m.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {mobileMenuOpen && (
            <m.div
              key="mobile-drawer-panel"
              initial={{ opacity: 0, y: -10, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.98 }}
              transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
              className="pill-mobile-drawer"
            >
              <nav aria-label="Menu Mobile" className="mobile-drawer-links">
                <Link
                  to="/"
                  className={`mobile-drawer-link ${location.pathname === "/" ? "active" : ""}`}
                >
                  <Home size={16} aria-hidden="true" /> Beranda
                </Link>
                <Link
                  to="/katalog"
                  className={`mobile-drawer-link ${location.pathname === "/katalog" && !isFlashActive ? "active" : ""}`}
                >
                  <LayoutGrid size={16} aria-hidden="true" /> Katalog Produk
                </Link>
                <Link to="/katalog?flash=1" className={`mobile-drawer-link ${isFlashActive ? "active" : ""}`}>
                  <Zap size={16} aria-hidden="true" /> Flash Sale
                </Link>
                <Link
                  to="/lacak-pesanan"
                  className={`mobile-drawer-link ${location.pathname === "/lacak-pesanan" ? "active" : ""}`}
                >
                  <Truck size={16} aria-hidden="true" /> Lacak Pesanan
                </Link>
                <Link
                  to="/tentang"
                  className={`mobile-drawer-link ${location.pathname === "/tentang" ? "active" : ""}`}
                >
                  <Store size={16} aria-hidden="true" /> Tentang &amp; Bantuan
                </Link>
              </nav>
              <div className="mobile-drawer-footer">
                {currentUser ? (
                  <>
                    <Link to="/akun" className="btn btn-outline btn-sm" style={{ flex: 1 }}>
                      <UserIcon size={15} aria-hidden="true" /> {currentUser.name.split(" ")[0]}
                    </Link>
                    {currentUser.role === "admin" && (
                      <Link to="/admin" className="btn btn-primary btn-sm" style={{ flex: 1 }}>
                        Panel Admin
                      </Link>
                    )}
                  </>
                ) : (
                  <>
                    <Link to="/login" className="btn btn-primary btn-sm" style={{ flex: 1 }}>
                      Masuk Akun
                    </Link>
                    <Link to="/daftar" className="btn btn-outline btn-sm" style={{ flex: 1 }}>
                      Daftar
                    </Link>
                  </>
                )}
              </div>
            </m.div>
          )}
        </AnimatePresence>
      </header>

      <main>{children}</main>

      {/* Slide-over Cart Drawer */}
      <div
        id="drawer-backdrop"
        className={`drawer-backdrop no-print ${cartOpen ? "open" : ""}`}
        onClick={() => setCartOpen(false)}
      />
      <aside
        id="cart-drawer"
        className={`cart-drawer no-print ${cartOpen ? "open" : ""}`}
        aria-label="Keranjang Belanja"
      >
        <div className="drawer-header">
          <strong
            style={{
              fontFamily: "var(--font-heading)",
              fontSize: 18,
              color: "var(--navy-title)",
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
            }}
          >
            <ShoppingCart size={18} aria-hidden="true" /> Keranjang (<span id="drawer-qty">{cartSummary.total_qty}</span>)
          </strong>
          <button
            type="button"
            onClick={() => setCartOpen(false)}
            className="btn btn-outline btn-sm"
            aria-label="Tutup keranjang"
          >
            <X size={16} aria-hidden="true" />
          </button>
        </div>

        <div className="drawer-body" id="drawer-body">
          {cartSummary.items.length > 0 ? (
            <AnimatePresence initial={false}>
              {cartSummary.items.map((item) => (
                <m.div
                  key={item.key}
                  initial={{ opacity: 0, x: 16 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 24, transition: { duration: 0.18 } }}
                  transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                  className="drawer-item-row"
                >
                  <img src={item.product.image_url} alt={item.product.name} className="drawer-item-thumb" />
                  <div style={{ minWidth: 0 }}>
                    <Link
                      to={`/produk/${item.product.slug}`}
                      onClick={() => setCartOpen(false)}
                      style={{ fontWeight: 800, fontSize: 14, display: "block", color: "var(--ink)" }}
                    >
                      {item.product.name}
                    </Link>
                    {item.variant_label && (
                      <div className="mini-note">{item.variant_label}</div>
                    )}
                    <div style={{ fontWeight: 800, color: "var(--navy-title)", margin: "4px 0" }}>
                      {formatRupiah(item.unit_price)}
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <div className="qty-stepper">
                        <button
                          type="button"
                          onClick={() => updateCartQty(item.key, item.quantity - 1)}
                          style={{ height: 28, width: 28 }}
                          aria-label="Kurangi jumlah"
                        >
                          -
                        </button>
                        <input type="text" readOnly value={item.quantity} style={{ height: 28, width: 34 }} />
                        <button
                          type="button"
                          onClick={() => updateCartQty(item.key, Math.min(item.available_stock, item.quantity + 1))}
                          style={{ height: 28, width: 28 }}
                          aria-label="Tambah jumlah"
                        >
                          +
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.key)}
                        style={{
                          background: "none",
                          border: "none",
                          color: "var(--danger)",
                          fontSize: 12.5,
                          fontWeight: 700,
                          cursor: "pointer",
                        }}
                      >
                        Hapus
                      </button>
                    </div>
                  </div>
                </m.div>
              ))}
            </AnimatePresence>
          ) : (
            <div style={{ textAlign: "center", padding: "40px 16px", color: "var(--muted)" }}>
              <div style={{ display: "grid", placeItems: "center", marginBottom: 12, color: "var(--ink)" }}>
                <ShoppingCart size={36} aria-hidden="true" />
              </div>
              <p style={{ margin: "0 0 16px", fontWeight: 600, color: "var(--ink)" }}>
                Keranjang belanja masih kosong
              </p>
              <Link
                to="/katalog"
                onClick={() => setCartOpen(false)}
                className="btn btn-primary btn-sm"
              >
                Jelajahi Produk
              </Link>
            </div>
          )}
        </div>

        <div className="drawer-footer">
          <div className="summary-row" style={{ marginBottom: 12 }}>
            <span style={{ color: "var(--ink)", fontWeight: 700 }}>Subtotal Produk</span>
            <strong
              id="drawer-subtotal"
              style={{ fontSize: 18, color: "var(--ink)", fontVariantNumeric: "tabular-nums" }}
            >
              {formatRupiah(cartSummary.subtotal)}
            </strong>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1.3fr", gap: 8 }}>
            <Link to="/keranjang" onClick={() => setCartOpen(false)} className="btn btn-outline">
              Lihat Keranjang
            </Link>
            <Link to="/checkout" onClick={() => setCartOpen(false)} className="btn btn-primary">
              Checkout DOKU
            </Link>
          </div>
        </div>
      </aside>

      {/* Toasts */}
      <div id="toast-container" className="toast-container no-print">
        <AnimatePresence initial={false}>
          {toasts.map((t) => (
            <m.div
              key={t.id}
              initial={{ opacity: 0, y: 16, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, x: -24, scale: 0.94, transition: { duration: 0.16 } }}
              transition={{ type: "spring", stiffness: 420, damping: 28 }}
              className={`toast ${t.tone === "error" ? "error" : t.tone === "success" ? "success" : ""}`}
              onClick={() => dismissToast(t.id)}
              style={{ cursor: "pointer", pointerEvents: "auto" }}
            >
              <span>{t.message}</span>
            </m.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Fixed Mobile Bottom Parchment Dock */}
      <nav className="mobile-bottom-nav no-print" aria-label="Navigasi Bawah Ponsel">
        <Link
          to="/"
          className={`mobile-bottom-item ${location.pathname === "/" ? "active" : ""}`}
        >
          <Home size={18} aria-hidden="true" />
          <span>Beranda</span>
        </Link>
        <Link
          to="/katalog"
          className={`mobile-bottom-item ${location.pathname === "/katalog" ? "active" : ""}`}
        >
          <LayoutGrid size={18} aria-hidden="true" />
          <span>Katalog</span>
        </Link>
        <button
          type="button"
          className="mobile-bottom-item"
          onClick={() => setMobileSearchOpen(true)}
        >
          <Search size={18} aria-hidden="true" />
          <span>Cari</span>
        </button>
        <button
          type="button"
          className="mobile-bottom-item"
          onClick={() => setCartOpen(true)}
          style={{ position: "relative" }}
        >
          <ShoppingCart size={18} aria-hidden="true" />
          <m.span
            key={cartSummary.total_qty}
            initial={{ scale: 0.72 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 520, damping: 22 }}
            className="mobile-cart-badge"
          >
            {cartSummary.total_qty}
          </m.span>
          <span>Keranjang</span>
        </button>
        <Link
          to={currentUser ? "/akun" : "/login"}
          className={`mobile-bottom-item ${["/login", "/daftar", "/akun"].includes(location.pathname) ? "active" : ""}`}
        >
          <UserIcon size={18} aria-hidden="true" />
          <span>{currentUser ? "Akun" : "Masuk"}</span>
        </Link>
      </nav>

      <footer className="site-footer no-print">
        <div className="container">
          <div className="footer-grid">
            <div>
              <div className="footer-brand">
                <span className="footer-brand-mark-wrap">
                  <img src={bemLogo} alt="Logo BEM SSMI" className="footer-brand-mark" />
                </span>
                <h4 className="footer-brand-name">{db.settings.store_name}</h4>
              </div>
              <p className="footer-intro">
                Merchandise resmi, perlengkapan kuliah, dan tiket acara BEM SSMI terintegrasi DOKU Checkout.
              </p>
              <span className="badge badge-brand">Terverifikasi DOKU Checkout v1</span>
            </div>
            <div>
              <h4>Belanja</h4>
              <ul>
                <li>
                  <Link to="/katalog">Semua Katalog</Link>
                </li>
                <li>
                  <Link to="/katalog?flash=1">Promo Flash Sale</Link>
                </li>
                {db.categories.slice(0, 4).map((cat) => (
                  <li key={cat.id}>
                    <Link to={`/katalog?kategori=${cat.slug}`}>{cat.name}</Link>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h4>Layanan Pelanggan</h4>
              <ul>
                <li>
                  <Link to="/lacak-pesanan">Lacak Status Pesanan</Link>
                </li>
                <li>
                  <Link to="/keranjang">Keranjang Belanja</Link>
                </li>
                <li>
                  <Link to="/akun">Akun &amp; Riwayat Transaksi</Link>
                </li>
                <li>
                  <Link to="/tentang">Syarat, Ketentuan &amp; FAQ</Link>
                </li>
              </ul>
            </div>
            <div>
              <h4>Sekretariat &amp; Kontak</h4>
              <p style={{ fontSize: 13.5, margin: "0 0 8px" }}>{db.settings.store_address}</p>
              <p style={{ fontSize: 13.5, margin: "0 0 6px" }}>
                Email: <strong>{db.settings.store_email}</strong>
              </p>
              <p style={{ fontSize: 13.5, margin: 0 }}>
                WhatsApp: <strong>{db.settings.store_phone}</strong>
              </p>
            </div>
          </div>
          <div className="footer-bottom">
            <span>&copy; 2026 {db.settings.store_name} • SSMI Melesat</span>
            <span>Pembayaran tersedia: QRIS DOKU (Bank VA &amp; Ekspedisi belum tersedia)</span>
          </div>
        </div>
      </footer>
    </>
  );
}
