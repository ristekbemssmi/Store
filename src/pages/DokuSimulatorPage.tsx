import { useEffect, useMemo, useState } from "react";
import { CheckCircle2, Clock, FlaskConical, KeyRound, X } from "lucide-react";
import QRCode from "qrcode";
import { Link, useNavigate, useParams } from "react-router-dom";
import { generateVaNumber } from "@/lib/doku";
import { formatRupiah } from "@/lib/format";
import { useStore } from "@/lib/store";

const VA_CHANNELS = [
  "VIRTUAL_ACCOUNT_BCA",
  "VIRTUAL_ACCOUNT_BANK_MANDIRI",
  "VIRTUAL_ACCOUNT_BNI",
  "VIRTUAL_ACCOUNT_BRI",
  "ONLINE_TO_OFFLINE_ALFA",
];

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

  const [channel, setChannel] = useState(
    order?.payment_method_pref && order.payment_method_pref !== "ALL"
      ? order.payment_method_pref
      : "QRIS",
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

  const handleSimulate = (outcome: "SUCCESS" | "FAILED" | "EXPIRED") => {
    const res = settleDokuPayment(order.invoice_number, channel, outcome);
    if (res.ok) {
      navigate(`/pembayaran/status/${order.invoice_number}`);
    }
  };

  return (
    <div className="container" style={{ padding: "28px 20px 54px", maxWidth: 960 }}>
      <div className="alert alert-warning" style={{ marginBottom: 18 }}>
        <span style={{ display: "inline-flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
          <FlaskConical size={16} aria-hidden="true" />{" "}
          <strong>DOKU Checkout Simulator Mode</strong> — simulasi pembayaran dengan verifikasi
          signature <code>HMACSHA256</code>.
        </span>
      </div>

      <div className="checkout-grid" style={{ paddingTop: 0 }}>
        <div className="card">
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              paddingBottom: 16,
              borderBottom: "2px dashed rgba(35,48,61,0.22)",
              marginBottom: 16,
              gap: 12,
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
                }}
              >
                DOKU
              </div>
              <div>
                <div style={{ fontFamily: "var(--font-heading)", fontWeight: 700, fontSize: 16, color: "var(--ink)" }}>
                  {db.settings.store_name}
                </div>
                <div style={{ fontSize: 12, color: "var(--muted)" }}>
                  Client-Id: <code>{db.settings.doku_client_id || "BRN-BEM-SSMI-SIM"}</code>
                </div>
              </div>
            </div>
            <div style={{ textAlign: "right", flexShrink: 0 }}>
              <div className="info-label">Total bayar</div>
              <div style={{ fontSize: 22, fontWeight: 800, color: "var(--ink)", whiteSpace: "nowrap" }}>
                {formatRupiah(order.total_amount)}
              </div>
            </div>
          </div>

          <h3 className="card-heading" style={{ margin: "0 0 12px" }}>
            Pilih Kanal Pembayaran
          </h3>

          <div style={{ display: "grid", gap: 10, marginBottom: 20 }}>
            <label className={`radio-card ${channel === "QRIS" ? "selected" : ""}`}>
              <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                <input
                  type="radio"
                  name="payment_method"
                  checked={channel === "QRIS"}
                  onChange={() => setChannel("QRIS")}
                />
                <div>
                  <strong>QRIS (Instan Semua E-Wallet &amp; Mobile Banking)</strong>
                  <div style={{ fontSize: 12, color: "var(--muted)" }}>
                    GoPay, OVO, DANA, ShopeePay, BCA Mobile, Livin', BRImo
                  </div>
                </div>
              </div>
              <span className="badge badge-brand">Instan</span>
            </label>

            {VA_CHANNELS.map((code) => {
              const va = generateVaNumber(order.invoice_number, code);
              const label = code
                .replace("VIRTUAL_ACCOUNT_BANK_", "Virtual Account ")
                .replace("VIRTUAL_ACCOUNT_", "Virtual Account ")
                .replace("ONLINE_TO_OFFLINE_ALFA", "Alfamart / Gerai Retail");
              return (
                <label key={code} className={`radio-card ${channel === code ? "selected" : ""}`}>
                  <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                    <input
                      type="radio"
                      name="payment_method"
                      checked={channel === code}
                      onChange={() => setChannel(code)}
                    />
                    <div>
                      <strong>{label}</strong>
                      <div style={{ fontSize: 12.5, color: "var(--muted)" }}>
                        Nomor Bayar: <code>{va}</code>
                      </div>
                    </div>
                  </div>
                  <span className="badge badge-slate">VA / Kode</span>
                </label>
              );
            })}

            <label className={`radio-card ${channel === "EMONEY_OVO" ? "selected" : ""}`}>
              <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                <input
                  type="radio"
                  name="payment_method"
                  checked={channel === "EMONEY_OVO"}
                  onChange={() => setChannel("EMONEY_OVO")}
                />
                <div>
                  <strong>OVO / DANA / ShopeePay E-Wallet</strong>
                  <div style={{ fontSize: 12, color: "var(--muted)" }}>
                    Notifikasi langsung ke aplikasi dompet digital
                  </div>
                </div>
              </div>
            </label>

            <label className={`radio-card ${channel === "CREDIT_CARD" ? "selected" : ""}`}>
              <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                <input
                  type="radio"
                  name="payment_method"
                  checked={channel === "CREDIT_CARD"}
                  onChange={() => setChannel("CREDIT_CARD")}
                />
                <div>
                  <strong>Kartu Kredit / Debit (Visa / Mastercard)</strong>
                  <div style={{ fontSize: 12, color: "var(--muted)" }}>
                    3D Secure Sandbox Verification
                  </div>
                </div>
              </div>
            </label>
          </div>

          {channel === "QRIS" && (
            <div className="soft-panel" style={{ textAlign: "center", marginBottom: 16 }}>
              <div style={{ fontFamily: "var(--font-heading)", fontWeight: 700, marginBottom: 8, color: "var(--ink)" }}>
                Scan QRIS Pembayaran DOKU
              </div>
              {qrisDataUrl && (
                <img
                  src={qrisDataUrl}
                  alt={`QRIS ${order.invoice_number}`}
                  style={{
                    width: 190,
                    height: 190,
                    margin: "0 auto 10px",
                    borderRadius: 10,
                    border: "2px solid var(--border-ink)",
                    background: "#ffffff",
                    padding: 6,
                  }}
                />
              )}
              <div style={{ fontSize: 12, color: "var(--muted)" }}>
                NMID: ID102003004050 • {db.settings.store_name}
              </div>
            </div>
          )}

          {order.status === "pending_payment" ? (
            <div style={{ display: "grid", gap: 10 }}>
              <button
                type="button"
                className="btn btn-primary btn-lg btn-block"
                onClick={() => handleSimulate("SUCCESS")}
              >
                <CheckCircle2 size={18} aria-hidden="true" /> Simulasikan Pembayaran Berhasil
              </button>
              <div className="grid-2">
                <button
                  type="button"
                  className="btn btn-outline btn-block"
                  style={{ color: "var(--danger)" }}
                  onClick={() => handleSimulate("FAILED")}
                >
                  <X size={16} aria-hidden="true" /> Simulasikan Gagal
                </button>
                <button
                  type="button"
                  className="btn btn-outline btn-block"
                  onClick={() => handleSimulate("EXPIRED")}
                >
                  <Clock size={16} aria-hidden="true" /> Simulasikan Kedaluwarsa
                </button>
              </div>
            </div>
          ) : (
            <Link to={`/pembayaran/status/${order.invoice_number}`} className="btn btn-primary btn-block">
              Lihat Status Pembayaran ({order.status.toUpperCase()})
            </Link>
          )}
        </div>

        <aside style={{ display: "grid", gap: 16 }}>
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
              <span>Batas Waktu</span>
              <strong>{dokuTx?.expired_at || "-"}</strong>
            </div>
            <div className="summary-row summary-total">
              <span>Total</span>
              <span style={{ color: "var(--ink)" }}>{formatRupiah(order.total_amount)}</span>
            </div>
          </div>

          <div className="card">
            <h4 className="card-heading" style={{ fontSize: 15 }}>
              <KeyRound size={16} aria-hidden="true" /> DOKU Checkout v1 Payload
            </h4>
            <p style={{ fontSize: 12.5, color: "var(--muted)", marginTop: 0 }}>
              Payload &amp; metadata Request-Id yang dibuat saat menginisiasi pembayaran:
            </p>
            <pre className="code-pre-box">
              {JSON.stringify(
                {
                  "Request-Id": dokuTx?.request_id,
                  Mode: (dokuTx?.mode || "simulator").toUpperCase(),
                  Channel: channel,
                  Amount: order.total_amount,
                },
                null,
                2,
              )}
            </pre>
          </div>
        </aside>
      </div>
    </div>
  );
}
