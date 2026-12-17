import { useEffect, useMemo, useState } from "react";
import { CheckCircle2, Clock, QrCode, X } from "lucide-react";
import QRCode from "qrcode";
import { Link, useNavigate, useParams } from "react-router-dom";
import { formatRupiah } from "@/lib/format";
import { useStore } from "@/lib/store";

export function DokuSimulatorPage() {
  const { invoiceNumber } = useParams<{ invoiceNumber: string }>();
  const navigate = useNavigate();
  const { db, settleDokuPayment } = useStore();

  const order = useMemo(
    () => db.orders.find((o) => o.invoice_number === invoiceNumber) || null,
    [db.orders, invoiceNumber],
  );
  const dokuTx = useMemo(
    () => db.doku_txs.find((t) => t.invoice_number === invoiceNumber) || null,
    [db.doku_txs, invoiceNumber],
  );

  const [qrisDataUrl, setQrisDataUrl] = useState("");

  useEffect(() => {
    if (!dokuTx?.qris_payload) return;
    QRCode.toDataURL(dokuTx.qris_payload, {
      width: 240,
      margin: 2,
      color: { dark: "#172536", light: "#FFFFFF" },
    })
      .then((url) => setQrisDataUrl(url))
      .catch(() => {});
  }, [dokuTx?.qris_payload]);

  if (!order) {
    return (
      <div className="container page-shell">
        <div className="card empty-state" style={{ padding: "52px 24px", textAlign: "center" }}>
          <h1 className="page-title">Invoice Tidak Ditemukan</h1>
          <Link to="/" className="btn btn-primary" style={{ marginTop: 14 }}>
            Kembali ke Beranda
          </Link>
        </div>
      </div>
    );
  }

  const handleConfirmQris = (outcome: "SUCCESS" | "FAILED" | "EXPIRED") => {
    const res = settleDokuPayment(order.invoice_number, "QRIS", outcome);
    if (res.ok) {
      navigate(`/pembayaran/status/${order.invoice_number}`);
    }
  };

  return (
    <div className="container page-shell" style={{ maxWidth: 1080 }}>
      <div className="checkout-grid" style={{ paddingTop: 4 }}>
        {/* Left: QRIS Scan Card Directly on Top */}
        <div className="card">
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              paddingBottom: 16,
              borderBottom: "2px dashed rgba(35,48,61,0.22)",
              marginBottom: 18,
              gap: 12,
              flexWrap: "wrap",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <div
                style={{
                  background: "var(--ocean-shadow)",
                  color: "var(--parchment)",
                  border: "2px solid var(--border-ink)",
                  fontFamily: "var(--font-heading)",
                  fontWeight: 700,
                  fontSize: 15,
                  padding: "8px 14px",
                  borderRadius: 8,
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 6,
                }}
              >
                <QrCode size={16} aria-hidden="true" /> DOKU QRIS
              </div>
              <div>
                <div
                  style={{
                    fontFamily: "var(--font-heading)",
                    fontWeight: 700,
                    fontSize: 16,
                    color: "var(--ink)",
                  }}
                >
                  {db.settings.store_name}
                </div>
                <div style={{ fontSize: 12.5, color: "var(--muted)" }}>
                  Metode dipilih: <strong>QRIS DOKU</strong>
                </div>
              </div>
            </div>
            <div style={{ textAlign: "right", flexShrink: 0 }}>
              <div className="info-label">Total Bayar</div>
              <div
                style={{
                  fontSize: 24,
                  fontWeight: 800,
                  color: "var(--ink)",
                  whiteSpace: "nowrap",
                }}
              >
                {formatRupiah(order.total_amount)}
              </div>
            </div>
          </div>

          <div
            className="soft-panel"
            style={{
              textAlign: "center",
              padding: "24px 20px",
              marginBottom: 18,
              background: "var(--cream)",
            }}
          >
            <span className="badge badge-green" style={{ marginBottom: 10 }}>
              Siap Dipindai · Semua E-Wallet &amp; Mobile Banking
            </span>
            <h2
              style={{
                fontFamily: "var(--font-heading)",
                fontSize: 19,
                margin: "0 0 14px",
                color: "var(--ink)",
              }}
            >
              Scan QRIS DOKU untuk Membayar
            </h2>
            {qrisDataUrl && (
              <img
                src={qrisDataUrl}
                alt={`QRIS ${order.invoice_number}`}
                style={{
                  width: "min(220px, 60vw)",
                  height: "min(220px, 60vw)",
                  margin: "0 auto 12px",
                  borderRadius: 12,
                  border: "2.5px solid var(--border-ink)",
                  background: "#ffffff",
                  padding: 8,
                  boxShadow: "0 4px 0 var(--ocean-shadow)",
                }}
              />
            )}
            <div style={{ fontSize: 13, fontWeight: 700, color: "var(--ink)" }}>
              NMID: ID102003004050 • {db.settings.store_name}
            </div>
            <div className="mini-note" style={{ marginTop: 4 }}>
              Mendukung GoPay, OVO, DANA, ShopeePay, BCA Mobile, Livin&apos;, BRImo
            </div>
          </div>

          {order.status === "pending_payment" ? (
            <div style={{ display: "grid", gap: 10 }}>
              <button
                type="button"
                className="btn btn-primary btn-lg btn-block"
                onClick={() => handleConfirmQris("SUCCESS")}
              >
                <CheckCircle2 size={18} aria-hidden="true" /> Konfirmasi Pembayaran QRIS DOKU
              </button>
              <div className="grid-2">
                <button
                  type="button"
                  className="btn btn-outline btn-block"
                  style={{ color: "var(--danger)" }}
                  onClick={() => handleConfirmQris("FAILED")}
                >
                  <X size={16} aria-hidden="true" /> Batalkan Pembayaran
                </button>
                <button
                  type="button"
                  className="btn btn-outline btn-block"
                  onClick={() => handleConfirmQris("EXPIRED")}
                >
                  <Clock size={16} aria-hidden="true" /> Tandai Kedaluwarsa
                </button>
              </div>
            </div>
          ) : (
            <Link
              to={`/pembayaran/status/${order.invoice_number}`}
              className="btn btn-primary btn-block"
            >
              Lihat Status Pembayaran ({order.status.toUpperCase()})
            </Link>
          )}
        </div>

        {/* Right: Invoice Summary & Purchased Items */}
        <aside className="summary-sticky" style={{ display: "grid", gap: 16 }}>
          <div className="card">
            <h3 className="card-heading">Rincian Tagihan</h3>
            <div className="summary-row">
              <span>Invoice</span>
              <strong>{order.invoice_number}</strong>
            </div>
            <div className="summary-row">
              <span>Pembeli</span>
              <strong>{order.customer_name}</strong>
            </div>
            <div className="summary-row">
              <span>Pengambilan</span>
              <strong>Sekretariat BEM SSMI</strong>
            </div>
            <div className="summary-row">
              <span>Metode Pembayaran</span>
              <strong>QRIS DOKU</strong>
            </div>
            <div className="summary-row">
              <span>Batas Waktu</span>
              <strong>{dokuTx?.expired_at || "-"}</strong>
            </div>
            {order.discount_amount > 0 && (
              <div className="summary-row" style={{ color: "var(--forest-ok)" }}>
                <span>Diskon ({order.voucher_code})</span>
                <strong>−{formatRupiah(order.discount_amount)}</strong>
              </div>
            )}
            <div className="summary-row summary-total">
              <span>Total</span>
              <span style={{ color: "var(--ink)" }}>{formatRupiah(order.total_amount)}</span>
            </div>
          </div>

          <div className="card">
            <h3 className="card-heading" style={{ fontSize: 15.5 }}>
              Item Pesanan ({order.items.length})
            </h3>
            <div style={{ display: "grid", gap: 10 }}>
              {order.items.map((it, idx) => (
                <div key={idx} className="order-item-row">
                  <div>
                    <strong style={{ fontSize: 13.5 }}>{it.product_name}</strong>
                    <div className="mini-note">
                      {it.variant_label ? `${it.variant_label} • ` : ""}
                      {it.quantity} × {formatRupiah(it.unit_price)}
                    </div>
                  </div>
                  <strong>{formatRupiah(it.subtotal)}</strong>
                </div>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
