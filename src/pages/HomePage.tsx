import { useEffect, useMemo, useState } from "react";
import {
  Anchor,
  BadgeCheck,
  BookOpen,
  Compass,
  Headphones,
  MessageSquare,
  Package,
  Shirt,
  ShoppingBag,
  Star,
  Ticket,
  Zap,
} from "lucide-react";
import { m } from "motion/react";
import { Link } from "react-router-dom";
import { ProductCard } from "@/components/ProductCard";
import BemStorefrontHero, { type HeroFeaturedProduct } from "@/components/ui/bem-storefront-hero";
import { useStore } from "@/lib/store";

const CAT_ICONS: Record<string, React.ReactNode> = {
  shirt: <Shirt size={20} aria-hidden="true" />,
  badge: <BadgeCheck size={20} aria-hidden="true" />,
  bag: <ShoppingBag size={20} aria-hidden="true" />,
  laptop: <Headphones size={20} aria-hidden="true" />,
  book: <BookOpen size={20} aria-hidden="true" />,
  ticket: <Ticket size={20} aria-hidden="true" />,
};

export function HomePage() {
  const { db } = useStore();
  const activeProducts = useMemo(() => db.products.filter((p) => p.is_active), [db.products]);

  const flashProducts = useMemo(
    () => activeProducts.filter((p) => p.is_flash_sale).slice(0, 4),
    [activeProducts],
  );
  const featuredProducts = useMemo(
    () =>
      [...activeProducts]
        .sort((a, b) => Number(b.is_featured) - Number(a.is_featured) || b.sold_count - a.sold_count)
        .slice(0, 8),
    [activeProducts],
  );
  const newestProducts = useMemo(
    () => [...activeProducts].sort((a, b) => b.id - a.id).slice(0, 4),
    [activeProducts],
  );

  const heroProducts: HeroFeaturedProduct[] = useMemo(
    () =>
      featuredProducts.slice(0, 4).map((p) => ({
        id: p.id,
        name: p.name,
        slug: p.slug,
        category_name: p.category_name,
        price: p.price,
        compare_at_price: p.compare_at_price,
        stock: p.stock,
        sold_count: p.sold_count,
        image_url: p.image_url,
        is_flash_sale: p.is_flash_sale,
      })),
    [featuredProducts],
  );

  const latestReviews = useMemo(() => {
    const out: {
      id: string;
      reviewer_name: string;
      rating: number;
      comment: string;
      product_name: string;
      product_slug: string;
    }[] = [];
    for (const p of activeProducts) {
      for (const r of p.reviews) {
        if (!r.is_visible) continue;
        out.push({
          id: `${p.id}-${r.id}`,
          reviewer_name: r.reviewer_name,
          rating: r.rating,
          comment: r.comment,
          product_name: p.name,
          product_slug: p.slug,
        });
      }
    }
    return out.slice(0, 4);
  }, [activeProducts]);

  const [countdownText, setCountdownText] = useState("12 : 45 : 30");

  useEffect(() => {
    const updateClock = () => {
      const targetStr = db.settings.flash_sale_end || "";
      const targetMs = targetStr
        ? new Date(targetStr.replace(" ", "T")).getTime()
        : Date.now() + 36 * 3600000;
      const diff = Math.max(0, Math.floor((targetMs - Date.now()) / 1000));
      const h = Math.floor(diff / 3600);
      const m = Math.floor((diff % 3600) / 60);
      const s = diff % 60;
      setCountdownText(
        `${String(h).padStart(2, "0")} : ${String(m).padStart(2, "0")} : ${String(s).padStart(2, "0")}`,
      );
    };
    updateClock();
    const t = window.setInterval(updateClock, 1000);
    return () => window.clearInterval(t);
  }, [db.settings.flash_sale_end]);

  return (
    <>
      <BemStorefrontHero
        storeName={db.settings.store_name || "BEM SSMI Official Store"}
        products={heroProducts}
        promoCode=""
      />

      <m.section
        className="section"
        id="kategori"
        initial={{ opacity: 0, y: 14 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.08 }}
        transition={{ duration: 0.34, ease: [0.16, 1, 0.3, 1] }}
      >
        <div className="container">
          <div className="section-head">
            <h2 className="section-title">
              <Anchor size={20} aria-hidden="true" /> Kategori Pilihan
            </h2>
            <Link to="/katalog" className="section-more-link">
              Lihat Semua
            </Link>
          </div>
          <div className="cat-grid">
            {db.categories.map((cat) => {
              const count = activeProducts.filter((p) => p.category_id === cat.id).length;
              return (
                <Link key={cat.id} to={`/katalog?kategori=${cat.slug}`} className="cat-card">
                  <div className="cat-icon-circle">
                    {CAT_ICONS[cat.icon] || <Package size={20} aria-hidden="true" />}
                  </div>
                  <div className="cat-card-title">{cat.name}</div>
                  <div className="mini-note">{count} Produk</div>
                </Link>
              );
            })}
          </div>
        </div>
      </m.section>

      {flashProducts.length > 0 && (
        <m.section
          className="section"
          id="flash-sale"
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.08 }}
          transition={{ duration: 0.34, ease: [0.16, 1, 0.3, 1] }}
        >
          <div className="container">
            <div className="section-head">
              <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
                <h2 className="section-title">
                  <Zap size={20} aria-hidden="true" /> Flash Sale
                </h2>
                <span className="countdown-box" id="flash-countdown">
                  {countdownText}
                </span>
              </div>
              <Link to="/katalog?flash=1" className="section-more-link">
                Semua Promo
              </Link>
            </div>
            <div className="product-grid">
              {flashProducts.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </div>
        </m.section>
      )}

      <m.section
        className="section"
        id="terlaris"
        initial={{ opacity: 0, y: 14 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.08 }}
        transition={{ duration: 0.34, ease: [0.16, 1, 0.3, 1] }}
      >
        <div className="container">
          <div className="section-head">
            <h2 className="section-title">
              <Compass size={20} aria-hidden="true" /> Produk Terlaris &amp; Unggulan
            </h2>
            <Link to="/katalog?urut=terlaris" className="section-more-link">
              Selengkapnya
            </Link>
          </div>
          <div className="product-grid">
            {featuredProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </div>
      </m.section>

      <m.section
        className="section"
        id="terbaru"
        initial={{ opacity: 0, y: 14 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.08 }}
        transition={{ duration: 0.34, ease: [0.16, 1, 0.3, 1] }}
      >
        <div className="container">
          <div className="section-head">
            <h2 className="section-title">
              <Package size={20} aria-hidden="true" /> Koleksi Terbaru
            </h2>
            <Link to="/katalog?urut=terbaru" className="section-more-link">
              Lihat Semua
            </Link>
          </div>
          <div className="product-grid">
            {newestProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </div>
      </m.section>

      {latestReviews.length > 0 && (
        <m.section
          className="section"
          id="ulasan"
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.08 }}
          transition={{ duration: 0.34, ease: [0.16, 1, 0.3, 1] }}
        >
          <div className="container">
            <div className="section-head">
              <h2 className="section-title">
                <MessageSquare size={20} aria-hidden="true" /> Kata Pembeli BEM SSMI Store
              </h2>
            </div>
            <div className="grid-2">
              {latestReviews.map((r) => (
                <div key={r.id} className="card">
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      gap: 8,
                      marginBottom: 8,
                    }}
                  >
                    <strong style={{ fontFamily: "var(--font-heading)", fontSize: 15, color: "var(--navy-title)" }}>
                      {r.reviewer_name}
                    </strong>
                    <span className="inline-flex items-center gap-0.5 text-[#d97706]">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          size={14}
                          fill={i < r.rating ? "currentColor" : "none"}
                          aria-hidden="true"
                        />
                      ))}
                    </span>
                  </div>
                  <p className="review-comment">"{r.comment}"</p>
                  <Link to={`/produk/${r.product_slug}`} className="review-product-link">
                    Produk: {r.product_name}
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </m.section>
      )}
    </>
  );
}
