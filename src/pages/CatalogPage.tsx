import { useMemo, useState } from "react";
import { PackageSearch, SlidersHorizontal, Zap } from "lucide-react";
import { Link, useSearchParams } from "react-router-dom";
import { ProductCard } from "@/components/ProductCard";
import { useStore } from "@/lib/store";

export function CatalogPage() {
  const { db } = useStore();
  const [searchParams, setSearchParams] = useSearchParams();
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const q = searchParams.get("q") || "";
  const kategori = searchParams.get("kategori") || "";
  const flash = searchParams.get("flash") === "1";
  const stok = searchParams.get("stok") === "1";
  const urut = searchParams.get("urut") || "relevan";
  const minHargaRaw = searchParams.get("min_harga") || "";
  const maxHargaRaw = searchParams.get("max_harga") || "";

  const [minDraft, setMinDraft] = useState(minHargaRaw);
  const [maxDraft, setMaxDraft] = useState(maxHargaRaw);

  const activeProducts = useMemo(() => db.products.filter((p) => p.is_active), [db.products]);

  const updateParams = (updates: Record<string, string | null>) => {
    const next = new URLSearchParams(searchParams);
    for (const [k, v] of Object.entries(updates)) {
      if (!v) next.delete(k);
      else next.set(k, v);
    }
    setSearchParams(next);
  };

  const filtered = useMemo(() => {
    const qLower = q.trim().toLowerCase();
    const minVal = Number(minHargaRaw) || 0;
    const maxVal = Number(maxHargaRaw) || 0;

    let list = activeProducts.filter((p) => {
      if (kategori && p.category_slug !== kategori) return false;
      if (flash && !p.is_flash_sale) return false;
      if (stok && p.stock <= 0) return false;
      if (minVal > 0 && p.price < minVal) return false;
      if (maxVal > 0 && p.price > maxVal) return false;
      if (
        qLower &&
        !`${p.name} ${p.sku} ${p.category_name} ${p.short_desc}`.toLowerCase().includes(qLower)
      ) {
        return false;
      }
      return true;
    });

    if (urut === "terlaris") {
      list = [...list].sort((a, b) => b.sold_count - a.sold_count);
    } else if (urut === "termurah") {
      list = [...list].sort((a, b) => a.price - b.price);
    } else if (urut === "termahal") {
      list = [...list].sort((a, b) => b.price - a.price);
    } else if (urut === "terbaru") {
      list = [...list].sort((a, b) => b.id - a.id);
    } else {
      list = [...list].sort(
        (a, b) => Number(b.is_featured) - Number(a.is_featured) || b.sold_count - a.sold_count,
      );
    }
    return list;
  }, [activeProducts, q, kategori, flash, stok, urut, minHargaRaw, maxHargaRaw]);

  const activeFilterCount =
    (kategori ? 1 : 0) +
    (minHargaRaw ? 1 : 0) +
    (maxHargaRaw ? 1 : 0) +
    (flash ? 1 : 0) +
    (stok ? 1 : 0);

  const applyPriceFilter = (e: React.FormEvent) => {
    e.preventDefault();
    updateParams({
      min_harga: minDraft.trim() || null,
      max_harga: maxDraft.trim() || null,
    });
  };

  const resetAll = () => {
    setMinDraft("");
    setMaxDraft("");
    setSearchParams(new URLSearchParams());
  };

  return (
    <div className="container page-shell">
      <div className="page-heading-row" style={{ marginBottom: 16 }}>
        <h1 className="page-title">Katalog Produk BEM SSMI</h1>
        <span className="catalog-count">{filtered.length} produk tersedia</span>
      </div>

      {/* Quick Category Chips */}
      <div className="cat-pills-strip" role="navigation" aria-label="Kategori Cepat">
        <button
          type="button"
          onClick={() => updateParams({ kategori: null, flash: null })}
          className={`cat-pill-chip ${!kategori && !flash ? "active" : ""}`}
        >
          Semua Produk
        </button>
        <button
          type="button"
          onClick={() => updateParams({ flash: flash ? null : "1", kategori: null })}
          className={`cat-pill-chip ${flash ? "active" : ""}`}
        >
          <Zap size={13} aria-hidden="true" /> Flash Sale
        </button>
        {db.categories.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => updateParams({ kategori: cat.slug, flash: null })}
            className={`cat-pill-chip ${kategori === cat.slug ? "active" : ""}`}
          >
            {cat.name}
          </button>
        ))}
      </div>

      {/* Mobile Filter Toggle */}
      <div className="mobile-filter-bar">
        <button
          type="button"
          className="btn btn-outline btn-sm"
          aria-expanded={mobileFiltersOpen}
          onClick={() => setMobileFiltersOpen((v) => !v)}
        >
          <SlidersHorizontal size={14} aria-hidden="true" /> Filter{" "}
          {activeFilterCount > 0 ? `(${activeFilterCount})` : ""}
        </button>
        <span className="catalog-count">{filtered.length} produk</span>
      </div>

      <div className="catalog-layout">
        <aside className={`filter-panel ${mobileFiltersOpen ? "open" : ""}`}>
          <form onSubmit={applyPriceFilter}>
            <div className="filter-group">
              <h4>Kategori</h4>
              <div style={{ display: "grid", gap: 7 }}>
                <label className="filter-option">
                  <input
                    type="radio"
                    name="kategori"
                    checked={!kategori}
                    onChange={() => updateParams({ kategori: null })}
                  />
                  <span>Semua Kategori</span>
                </label>
                {db.categories.map((cat) => {
                  const count = activeProducts.filter((p) => p.category_id === cat.id).length;
                  return (
                    <label key={cat.id} className="filter-option filter-option--between">
                      <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <input
                          type="radio"
                          name="kategori"
                          checked={kategori === cat.slug}
                          onChange={() => updateParams({ kategori: cat.slug })}
                        />
                        <span>{cat.name}</span>
                      </span>
                      <span className="mini-note">{count}</span>
                    </label>
                  );
                })}
              </div>
            </div>

            <div className="filter-group">
              <h4>Rentang Harga (Rp)</h4>
              <div className="grid-2" style={{ gap: 8 }}>
                <input
                  type="number"
                  className="form-control"
                  placeholder="Min"
                  value={minDraft}
                  onChange={(e) => setMinDraft(e.target.value)}
                />
                <input
                  type="number"
                  className="form-control"
                  placeholder="Maks"
                  value={maxDraft}
                  onChange={(e) => setMaxDraft(e.target.value)}
                />
              </div>
            </div>

            <div className="filter-group">
              <h4>Filter Tambahan</h4>
              <label className="filter-option" style={{ marginBottom: 8 }}>
                <input
                  type="checkbox"
                  checked={flash}
                  onChange={(e) => updateParams({ flash: e.target.checked ? "1" : null })}
                />
                <span className="inline-flex items-center gap-1">
                  <Zap size={14} aria-hidden="true" /> Sedang Flash Sale
                </span>
              </label>
              <label className="filter-option">
                <input
                  type="checkbox"
                  checked={stok}
                  onChange={(e) => updateParams({ stok: e.target.checked ? "1" : null })}
                />
                <span>Stok Tersedia</span>
              </label>
            </div>

            <div style={{ display: "grid", gap: 8 }}>
              <button type="submit" className="btn btn-primary btn-block">
                Terapkan Filter Harga
              </button>
              <button type="button" onClick={resetAll} className="btn btn-outline btn-block btn-sm">
                Reset Filter
              </button>
            </div>
          </form>
        </aside>

        <div>
          <div className="card catalog-toolbar">
            <div>
              <strong style={{ fontSize: 15 }}>Menampilkan {filtered.length} produk</strong>
              {q && (
                <span className="mini-note">
                  {" "}
                  untuk pencarian "<strong>{q}</strong>"
                </span>
              )}
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <label className="mini-note" style={{ fontWeight: 700, color: "var(--ink)" }}>
                Urutkan
              </label>
              <select
                className="form-control sort-control"
                value={urut}
                onChange={(e) => updateParams({ urut: e.target.value })}
              >
                <option value="relevan">Paling Relevan</option>
                <option value="terlaris">Terlaris</option>
                <option value="terbaru">Terbaru</option>
                <option value="termurah">Harga Termurah</option>
                <option value="termahal">Harga Termahal</option>
              </select>
            </div>
          </div>

          {filtered.length > 0 ? (
            <div className="product-grid product-grid-catalog">
              {filtered.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          ) : (
            <div className="card empty-state" style={{ textAlign: "center", padding: "48px 24px" }}>
              <div style={{ display: "grid", placeItems: "center", marginBottom: 12, color: "var(--navy-title)" }}>
                <PackageSearch size={42} aria-hidden="true" />
              </div>
              <h3 className="card-heading">Produk belum ditemukan</h3>
              <p className="mini-note" style={{ marginBottom: 18 }}>
                Coba ubah kata kunci pencarian atau reset filter kategori.
              </p>
              <div style={{ display: "flex", justifyContent: "center", gap: 10 }}>
                <button type="button" onClick={resetAll} className="btn btn-primary btn-sm">
                  Tampilkan Semua Produk
                </button>
                <Link to="/" className="btn btn-outline btn-sm">
                  Kembali ke Beranda
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
