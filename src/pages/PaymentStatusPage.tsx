import { useMemo } from "react";
import { CheckCircle2, Clock, CreditCard, Receipt, RefreshCw, Truck, X } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { formatRupiah, formatShortDateTime } from "@/lib/format";
import { useStore } from "@/lib/store";

export function PaymentStatusPage() {
  const { invoiceNumber } = useParams<{ invoiceNumber: string }>();
  const { db, pushToast } = useStore();

  const order = useMemo(
    () => db.orders.find((o) => o.invoice_number === invoiceNumber) || null,
    [db.orders, invoiceNumber],
  );
  const dokuTx = useMemo(
    () => db.doku_txs.find((t) => t.invoice_number === invoiceNumber) || null,
    [db.doku_txs, invoiceNumber],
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

  const isPaid = ["paid", "processing", "shipped", "completed"].includes(order.status);

  return (
    <div className="container page-shell page-narrow">
      <div className="card">
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-start",
            flexWrap: "wrap",
            gap: 14,
            paddingBottom: 18,
            borderBottom: "1px solid var(--border)",
          }}
        >
          <div>
            <div className="info-label">Invoice pesanan</div>
            <h1 className="page-title" style={{ margin: "4px 0 6px" }}>
              {order.invoice_number}
            </h1>
            <div className="mini-note">
              Dibuat pada {formatShortDateTime(order.created_at)} • Penerima:{" "}
              <strong>{order.customer_name}</strong>
            </div>
          </div>

          <div style={{ textAlign: "right" }}>
            {order.status === "pending_payment" ? (
              <span className="badge badge-amber" style={{ fontSize: 13, padding: "6px 14px" }}>
                <Clock size={14} aria-hidden="true" /> Menunggu Pembayaran DOKU
              </span>
            ) : isPaid ? (
              <span className="badge badge-green" style={{ fontSize: 13, padding: "6px 14px" }}>
                <CheckCircle2 size={14} aria-hidden="true" /> Pembayaran Terverifikasi (
                {order.status.toUpperCase()})
              </span>
            ) : (
              <span className="badge badge-red" style={{ fontSize: 13, padding: "6px 14px" }}>
                <X size={14} aria-hidden="true" /> {order.status.toUpperCase()}
              </span>
            )}
            <div className="price-strong" style={{ fontSize: 22, marginTop: 8 }}>
              {formatRupiah(order.total_amount)}
            </div>
          </div>
        </div>

        {order.status === "pending_payment" && dokuTx ? (
          <div className="soft-panel" style={{ margin: "22px 0" }}>
            <h3 className="card-heading">
              Selesaikan Pembayaran via DOKU ({(dokuTx.mode || "simulator").toUpperCase()})
            </h3>
            <p className="panel-copy" style={{ marginBottom: 16 }}>
              Klik tombol di bawah untuk membuka halaman pembayaran DOKU (Virtual Account, QRIS,
              E-Wallet, Retail, Kartu Kredit). Batas waktu pembayaran:{" "}
              <strong>{dokuTx.expired_at}</strong>.
            </p>
            <div className="action-row">
              <Link to={`/doku-simulator/${order.invoice_number}`} className="btn btn-primary btn-lg">
                <CreditCard size={17} aria-hidden="true" /> Lanjutkan ke Halaman Bayar DOKU
              </Link>
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => pushToast(`Status pesanan ${order.invoice_number}: ${order.status}`, "info")}
              >
                <RefreshCw size={15} aria-hidden="true" /> Cek Status Pembayaran
              </button>
            </div>
          </div>
        ) : isPaid ? (
          <div className="success-panel" style={{ margin: "22px 0" }}>
            <h3 className="card-heading">Pembayaran Berhasil Dikonfirmasi</h3>
            <p className="panel-copy" style={{ marginBottom: 14 }}>
              Channel: <strong>{order.payment_channel || "DOKU Checkout"}</strong> • Dibayar pada:{" "}
              <strong>{formatShortDateTime(order.paid_at)}</strong>
              {order.tracking_number && (
                <>
                  {" "}
                  • Nomor Resi: <strong>{order.tracking_number}</strong>
                </>
              )}
            </p>
            <div className="action-row">
              <Link to={`/invoice/${order.invoice_number}`} className="btn btn-primary">
                <Receipt size={16} aria-hidden="true" /> Lihat &amp; Cetak Invoice
              </Link>
              <Link to={`/lacak-pesanan?invoice=${order.invoice_number}`} className="btn btn-outline">
                <Truck size={16} aria-hidden="true" /> Lacak Pengiriman
              </Link>
            </div>
          </div>
        ) : null}

        <h3 className="card-heading" style={{ marginTop: 22 }}>
          Rincian Item Pesanan
        </h3>
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Produk</th>
                <th>Harga</th>
                <th>Qty</th>
                <th>Subtotal</th>
              </tr>
            </thead>
            <tbody>
              {order.items.map((it, idx) => (
                <tr key={idx}>
                  <td>
                    <strong>{it.product_name}</strong>
                    {it.variant_label && <div className="mini-note">Varian: {it.variant_label}</div>}
                  </td>
                  <td>{formatRupiah(it.unit_price)}</td>
                  <td>{it.quantity}</td>
                  <td>
                    <strong>{formatRupiah(it.subtotal)}</strong>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div style={{ marginTop: 18, maxWidth: 360, marginLeft: "auto" }}>
          <div className="summary-row">
            <span>Subtotal</span>
            <strong>{formatRupiah(order.subtotal)}</strong>
          </div>
          <div className="summary-row">
            <span>
              Ongkir ({order.courier_code} {order.courier_service})
            </span>
            <strong>{order.shipping_cost ? formatRupiah(order.shipping_cost) : "Gratis"}</strong>
          </div>
          {order.discount_amount > 0 && (
            <div className="summary-row" style={{ color: "var(--forest-ok)" }}>
              <span>Diskon ({order.voucher_code})</span>
              <strong>−{formatRupiah(order.discount_amount)}</strong>
            </div>
          )}
          <div className="summary-row summary-total">
            <span>Total Tagihan</span>
            <span>{formatRupiah(order.total_amount)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
