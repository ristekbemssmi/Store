import { Heart, Star, Zap } from "lucide-react";
import { m } from "motion/react";
import { Link } from "react-router-dom";
import { discountPercent, formatRupiah } from "@/lib/format";
import { useStore } from "@/lib/store";
import type { Product } from "@/types";

export function ProductCard({ product }: { product: Product }) {
  const { addToCart, toggleWishlist, isWishlisted } = useStore();
  const wishlisted = isWishlisted(product.id);
  const disc = discountPercent(product.price, product.compare_at_price);

  return (
    <article className="product-card">
      <div className="product-thumb">
        <Link to={`/produk/${product.slug}`}>
          <img src={product.image_url} alt={product.name} loading="lazy" />
        </Link>
        <div className="product-badges">
          {product.is_flash_sale && (
            <span className="badge badge-red">
              <Zap size={12} aria-hidden="true" /> Flash Sale
            </span>
          )}
          {disc > 0 && <span className="badge badge-amber">Hemat {disc}%</span>}
        </div>
        <button
          type="button"
          className={`wishlist-float ${wishlisted ? "active" : ""}`}
          onClick={() => toggleWishlist(product.id)}
          title="Simpan ke wishlist"
          aria-label="Simpan ke wishlist"
        >
          <m.span
            key={String(wishlisted)}
            initial={{ scale: wishlisted ? 0.65 : 0.85 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 540, damping: 18 }}
            style={{ display: "inline-flex" }}
          >
            <Heart
              size={16}
              fill={wishlisted ? "currentColor" : "none"}
              aria-hidden="true"
            />
          </m.span>
        </button>
      </div>

      <div className="product-body">
        <span className="product-cat-label">{product.category_name}</span>
        <Link to={`/produk/${product.slug}`} className="product-title">
          {product.name}
        </Link>

        <div className="product-price-row">
          <span className="price-now">{formatRupiah(product.price)}</span>
          {product.compare_at_price && product.compare_at_price > product.price && (
            <span className="price-old">{formatRupiah(product.compare_at_price)}</span>
          )}
        </div>

        <div className="product-meta">
          <span className="inline-flex items-center gap-1">
            <span className="star-accent inline-flex">
              <Star size={14} fill="currentColor" aria-hidden="true" />
            </span>
            {product.rating_avg.toFixed(1)} • {product.sold_count} terjual
          </span>
          <span>
            {product.stock > 0 ? `Stok ${product.stock}` : <strong className="text-danger">Habis</strong>}
          </span>
        </div>

        <div className="product-actions">
          <button
            type="button"
            className="btn btn-primary btn-sm card-add-btn"
            onClick={() => addToCart(product.id, null, 1)}
            disabled={product.stock <= 0}
          >
            + Keranjang
          </button>
          <Link to={`/produk/${product.slug}`} className="btn btn-outline btn-sm">
            Detail
          </Link>
        </div>
      </div>
    </article>
  );
}
