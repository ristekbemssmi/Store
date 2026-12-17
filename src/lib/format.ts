export function formatRupiah(amount: number | null | undefined): string {
  const num = Math.round(Number(amount) || 0);
  return `Rp ${num.toLocaleString("id-ID")}`;
}

export function discountPercent(price: number, compareAt: number | null | undefined): number {
  if (!compareAt || compareAt <= price || price <= 0) return 0;
  return Math.round(((compareAt - price) / compareAt) * 100);
}

export function normalizeImageUrl(url: string | null | undefined): string {
  if (!url) return "/images/products/kaos-ssmi.png";
  return url.replace(/^\/static\/images\//, "/images/");
}

export function formatShortDateTime(isoOrSql: string | null | undefined): string {
  if (!isoOrSql) return "-";
  const normalized = isoOrSql.includes("T") ? isoOrSql : isoOrSql.replace(" ", "T");
  const dt = new Date(normalized);
  if (Number.isNaN(dt.getTime())) return isoOrSql.slice(0, 16);
  return dt.toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export const ORDER_STATUS_META: Record<
  string,
  { label: string; tone: "amber" | "teal" | "blue" | "green" | "slate" | "red" }
> = {
  pending_payment: { label: "Menunggu Pembayaran", tone: "amber" },
  paid: { label: "Sudah Dibayar", tone: "teal" },
  processing: { label: "Sedang Dikemas", tone: "blue" },
  shipped: { label: "Dalam Pengiriman", tone: "blue" },
  completed: { label: "Pesanan Selesai", tone: "green" },
  cancelled: { label: "Dibatalkan", tone: "red" },
  expired: { label: "Kedaluwarsa", tone: "slate" },
};
