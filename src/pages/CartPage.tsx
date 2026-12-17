import { ShoppingCart } from "lucide-react";
import { Link } from "react-router-dom";
import { formatRupiah } from "@/lib/format";
import { useStore } from "@/lib/store";

export function CartPage() {
  const { db, cartSummary, updateCartQty, removeFromCart } = useStore();

  return (
    <div className="container page-shell">
      <div className="page-heading-row">
        <h1 className="page-title" style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <ShoppingCart size={24} aria-hidden="true" /> Keranjang Belanja ({cartSummary.total_qty} Item)
        </h1>
      </div>

      {cartSummary.items.length > 0 ? (
        <div className="checkout-grid" style={{ paddingTop: 0 }}>
          <div className="card">
            <div className="table-wrap cart-table-wrap">
              <table className="data-table cart-table-responsive">
                <thead>
                  <tr>
                    <th>Produk</th>
                    <th>Harga</th>
                    <th>Jumlah</th>
                    <th>Subtotal</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {cartSummary.items.map((item) => (
                    <tr key={item.key}>
                      <td>
                        <div className="cart-product-cell">
                          <img src={item.product.image_url} alt={item.product.name} />
                          <div>
                            <Link to={`/produk/${item.product.slug}`} style={{ fontWeight: 700 }}>
                              {item.product.name}
                            </Link>
                            {item.variant_label && (
                              <div className="mini-note">Varian: {item.variant_label}</div>
                            )}
                            <div className="mini-note">
                              {formatRupiah(item.unit_price)} • {item.product.weight_grams}g • Stok{" "}
                              {item.available_stock}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td>
                        <strong>{formatRupiah(item.unit_price)}</strong>
                      </td>
                      <td>
                        <div className="qty-stepper">
                          <button
                            type="button"
                            onClick={() => updateCartQty(item.key, item.quantity - 1)}
                          >
                            -
                          </button>
                          <input type="text" readOnly value={item.quantity} />
                          <button
                            type="button"
                            onClick={() =>
                              updateCartQty(item.key, Math.min(item.available_stock, item.quantity + 1))
                            }
                          >
                            +
                          </button>
                        </div>
                      </td>
                      <td>
                        <strong className="navy" style={{ fontVariantNumeric: "tabular-nums" }}>
                          {formatRupiah(item.line_total)}
                        </strong>
                      </td>
                      <td>
                        <button
                          type="button"
                          className="btn btn-outline btn-sm"
                          style={{ color: "var(--danger)" }}
                          onClick={() => removeFromCart(item.key)}
                        >
                          Hapus
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="card summary-sticky">
            <h3 className="card-heading">Ringkasan Belanja</h3>
            <div className="summary-row">
              <span>Total Item</span>
              <strong>{cartSummary.total_qty} pcs</strong>
            </div>
            <div className="summary-row">
              <span>Total Berat</span>
              <strong>{cartSummary.total_weight_grams} gram</strong>
            </div>
            <div className="summary-row summary-total">
              <span>Subtotal</span>
              <span className="navy">{formatRupiah(cartSummary.subtotal)}</span>
            </div>
            <p className="summary-note">Ongkos kirim dan kode promo dihitung saat checkout.</p>
            <Link to="/checkout" className="btn btn-primary btn-lg btn-block">
              Lanjut ke Checkout DOKU
            </Link>
            <Link to="/katalog" className="btn btn-outline btn-block" style={{ marginTop: 10 }}>
              Tambah Produk Lain
            </Link>

            {db.vouchers.length > 0 && (
              <div style={{ marginTop: 18, paddingTop: 14, borderTop: "1px solid var(--border)" }}>
                <strong className="mini-note" style={{ display: "block", marginBottom: 8 }}>
                  Voucher Tersedia:
                </strong>
                {db.vouchers
                  .filter((v) => v.is_active)
                  .slice(0, 3)
                  .map((v) => (
                    <div key={v.id} className="mini-note" style={{ marginBottom: 4 }}>
                      • <strong>{v.code}</strong> — {v.title}
                    </div>
                  ))}
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="card empty-state" style={{ textAlign: "center", padding: "52px 24px" }}>
          <div style={{ display: "grid", placeItems: "center", marginBottom: 12, color: "var(--ink)" }}>
            <ShoppingCart size={44} aria-hidden="true" />
          </div>
          <h2>Keranjang Belanja Masih Kosong</h2>
          <p className="muted" style={{ marginBottom: 20 }}>
            Temukan merchandise, modul kuliah, dan tiket event resmi BEM SSMI.
          </p>
          <Link to="/katalog" className="btn btn-primary btn-lg">
            Mulai Belanja
          </Link>
        </div>
      )}
    </div>
  );
}
