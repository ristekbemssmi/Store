import { useMemo } from "react";
import { ArrowLeft, Printer } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import bemLogo from "@/assets/logo-bem-ssmi.svg";
import { ORDER_STATUS_META, formatRupiah, formatShortDateTime } from "@/lib/format";
import { useStore } from "@/lib/store";

export function InvoicePage() {
  const { invoiceNumber } = useParams<{ invoiceNumber: string }>();
  const { db } = useStore();

  const order = useMemo(
    () => db.orders.find((o) => o.invoice_number === invoiceNumber) || null,
    [db.orders, invoiceNumber],
  );

  if (!order) {
    return (
      <div className="container page-shell page-narrow">
        <div className="card empty-state" style={{ textAlign: "center", padding: "52px 24px" }}>
          <h1 className="page-title">Invoice Tidak Ditemukan</h1>
          <Link to="/" className="btn btn-primary" style={{ marginTop: 14 }}>
            Kembali ke Beranda
          </Link>
        </div>
      </div>
    );
  }

  const statusMeta = ORDER_STATUS_META[order.status] || { label: order.status, tone: "slate" };

  return (
    <div className="container page-shell page-narrow">
      <div className="action-row no-print" style={{ justifyContent: "space-between", marginBottom: 16 }}>
        <Link to={`/pembayaran/status/${order.invoice_number}`} className="btn btn-outline btn-sm">
          <ArrowLeft size={15} aria-hidden="true" /> Kembali ke Status Pembayaran
        </Link>
        <button type="button" onClick={() => window.print()} className="btn btn-primary btn-sm">
          <Printer size={15} aria-hidden="true" /> Cetak / Simpan PDF
        </button>
      </div>

      <div className="card invoice-sheet">
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-start",
            flexWrap: "wrap",
            gap: 16,
            borderBottom: "2px dashed rgba(35,48,61,0.22)",
            paddingBottom: 18,
            marginBottom: 20,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <img
              src={bemLogo}
              alt="Logo BEM SSMI"
              style={{ width: 46, height: 46, objectFit: "contain" }}
            />
            <div>
              <div style={{ fontFamily: "var(--font-heading)", fontSize: 20, color: "var(--navy-title)" }}>
                {db.settings.store_name}
              </div>
              <div className="mini-note">{db.settings.store_email} • {db.settings.store_phone}</div>
            </div>
          </div>

          <div style={{ textAlign: "right" }}>
            <div className="info-label">Nomor Invoice</div>
            <strong style={{ fontSize: 18, color: "var(--ink)" }}>{order.invoice_number}</strong>
            <div style={{ marginTop: 6 }}>
              <span className={`badge badge-${statusMeta.tone}`}>{statusMeta.label}</span>
            </div>
          </div>
        </div>

        <div className="grid-2" style={{ marginBottom: 20 }}>
          <div className="soft-panel">
            <div className="info-label">Ditagihkan Kepada</div>
            <strong>{order.customer_name}</strong>
            <div className="mini-note" style={{ marginTop: 4 }}>
              {order.customer_email} • {order.customer_phone}
            </div>
            <div className="mini-note" style={{ marginTop: 4 }}>
              {order.shipping_address}, {order.shipping_district}, {order.shipping_city},{" "}
              {order.shipping_province} {order.shipping_postal_code}
            </div>
          </div>
          <div className="soft-panel">
            <div className="info-label">Detail Transaksi &amp; Pengiriman</div>
            <div className="mini-note">Tanggal Pesan: <strong>{formatShortDateTime(order.created_at)}</strong></div>
            <div className="mini-note">
              Metode Bayar: <strong>{order.payment_channel || order.payment_method_pref}</strong>
            </div>
            <div className="mini-note">
              Kurir: <strong>{order.courier_code} {order.courier_service}</strong>
            </div>
            {order.tracking_number && (
              <div className="mini-note">
                Resi: <code>{order.tracking_number}</code>
              </div>
            )}
          </div>
        </div>

        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Item Produk</th>
                <th>SKU</th>
                <th>Harga</th>
                <th>Qty</th>
                <th style={{ textAlign: "right" }}>Subtotal</th>
              </tr>
            </thead>
            <tbody>
              {order.items.map((it, idx) => (
                <tr key={idx}>
                  <td>
                    <strong>{it.product_name}</strong>
                    {it.variant_label && <div className="mini-note">{it.variant_label}</div>}
                  </td>
                  <td>
                    <code>{it.sku}</code>
                  </td>
                  <td>{formatRupiah(it.unit_price)}</td>
                  <td>{it.quantity}</td>
                  <td style={{ textAlign: "right" }}>
                    <strong>{formatRupiah(it.subtotal)}</strong>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div style={{ marginTop: 20, maxWidth: 340, marginLeft: "auto" }}>
          <div className="summary-row">
            <span>Subtotal Produk</span>
            <strong>{formatRupiah(order.subtotal)}</strong>
          </div>
          <div className="summary-row">
            <span>Ongkos Kirim</span>
            <strong>{order.shipping_cost ? formatRupiah(order.shipping_cost) : "Gratis"}</strong>
          </div>
          {order.discount_amount > 0 && (
            <div className="summary-row" style={{ color: "var(--forest-ok)" }}>
              <span>Diskon ({order.voucher_code})</span>
              <strong>−{formatRupiah(order.discount_amount)}</strong>
            </div>
          )}
          <div className="summary-row summary-total">
            <span>Total Dibayar</span>
            <span>{formatRupiah(order.total_amount)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
