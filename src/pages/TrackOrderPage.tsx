import { useMemo, useState } from "react";
import { Receipt, Truck } from "lucide-react";
import { Link, useSearchParams } from "react-router-dom";
import { formatRupiah } from "@/lib/format";
import { useStore } from "@/lib/store";

const RANK_MAP: Record<string, number> = {
  pending_payment: 1,
  paid: 2,
  processing: 3,
  shipped: 4,
  completed: 5,
};

export function TrackOrderPage() {
  const { db } = useStore();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialInv = searchParams.get("invoice") || db.orders[0]?.invoice_number || "";
  const [invoiceInput, setInvoiceInput] = useState(initialInv);

  const queryInv = (searchParams.get("invoice") || "").trim().toUpperCase();
  const order = useMemo(() => {
    if (!queryInv) return null;
    return db.orders.find((o) => o.invoice_number.toUpperCase() === queryInv) || null;
  }, [db.orders, queryInv]);

  const rank = order ? RANK_MAP[order.status] ?? 0 : 0;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = invoiceInput.trim();
    if (!trimmed) return;
    setSearchParams({ invoice: trimmed });
  };

  return (
    <div className="container page-shell page-narrow">
      <div className="card" style={{ marginBottom: 22 }}>
        <h1
          className="page-title"
          style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}
        >
          <Truck size={24} aria-hidden="true" /> Lacak Status Pesanan &amp; Pengiriman
        </h1>
        <p className="muted" style={{ marginBottom: 16, fontSize: 14 }}>
          Masukkan nomor invoice untuk melacak status pesanan (contoh:{" "}
          <code>INV-SSMI-20261214-1001</code>).
        </p>

        <form onSubmit={handleSubmit} className="action-row" style={{ marginBottom: 12 }}>
          <input
            type="text"
            value={invoiceInput}
            onChange={(e) => setInvoiceInput(e.target.value)}
            className="form-control track-input"
            placeholder="Masukkan nomor invoice"
            required
          />
          <button type="submit" className="btn btn-primary">
            Lacak Pesanan
          </button>
        </form>

        <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
          {db.orders.slice(0, 4).map((o) => (
            <button
              key={o.invoice_number}
              type="button"
              className="voucher-chip"
              onClick={() => {
                setInvoiceInput(o.invoice_number);
                setSearchParams({ invoice: o.invoice_number });
              }}
            >
              {o.invoice_number}
            </button>
          ))}
        </div>
      </div>

      {queryInv && !order && (
        <div className="card alert alert-warning">
          Pesanan dengan nomor invoice <strong>{queryInv}</strong> tidak ditemukan.
        </div>
      )}

      {order && (
        <div className="card">
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: 10,
            }}
          >
            <div>
              <h2 style={{ margin: 0 }}>{order.invoice_number}</h2>
              <div className="mini-note">
                Penerima: <strong>{order.customer_name}</strong> • {order.shipping_city},{" "}
                {order.shipping_province}
              </div>
            </div>
            <Link to={`/invoice/${order.invoice_number}`} className="btn btn-outline btn-sm">
              <Receipt size={15} aria-hidden="true" /> Lihat Invoice
            </Link>
          </div>

          <div className="timeline">
            <div className={`step-node ${rank >= 1 ? "done" : ""}`}>1. Pesanan Dibuat</div>
            <div className={`step-node ${rank >= 2 ? "done" : ""}`}>2. Dibayar (DOKU)</div>
            <div className={`step-node ${rank >= 3 ? "done" : ""}`}>3. Dikemas</div>
            <div className={`step-node ${rank >= 4 ? "done" : ""}`}>4. Dikirim</div>
            <div className={`step-node ${rank >= 5 ? "done" : ""}`}>5. Selesai</div>
          </div>

          <div className="grid-2 soft-panel" style={{ marginBottom: 16 }}>
            <div>
              <div className="info-label">Kurir dan nomor resi</div>
              <div style={{ fontWeight: 800 }}>
                {order.courier_code} — {order.courier_service}
              </div>
              <div>
                Resi: <code>{order.tracking_number || "Belum diterbitkan"}</code>
              </div>
            </div>
            <div>
              <div className="info-label">Pembayaran DOKU</div>
              <div style={{ fontWeight: 800 }}>{formatRupiah(order.total_amount)}</div>
              <div>Metode: {order.payment_channel || order.payment_method_pref}</div>
            </div>
          </div>

          {order.status === "pending_payment" && (
            <Link to={`/pembayaran/status/${order.invoice_number}`} className="btn btn-primary">
              Bayar Sekarang via DOKU
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
