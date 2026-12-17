import { useMemo } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import BemAdminDashboard, {
  type BemDashboardPayload,
  type BemOrder,
  type BemOrderStatus,
  type BemScope,
  type BemScopeKpi,
} from "@/components/ui/bem-admin-dashboard";
import { useStore } from "@/lib/store";

export function AdminPage() {
  const {
    db,
    currentUser,
    updateOrderStatus,
    toggleProductField,
    updateSettings,
    resetDemoData,
    logout,
  } = useStore();
  const navigate = useNavigate();

  const payload: BemDashboardPayload = useMemo(() => {
    const orders: BemOrder[] = db.orders.map((o) => ({
      ...o,
      channel: o.courier_code === "PICKUP" ? "pickup" : "online",
    }));

    const paidStatuses = new Set<BemOrderStatus>(["paid", "processing", "shipped", "completed"]);
    const calcScopeKpi = (scope: BemScope): BemScopeKpi => {
      const scoped =
        scope === "all" ? orders : orders.filter((o) => o.channel === scope);
      const paid = scoped.filter((o) => paidStatuses.has(o.status));
      const revenue = paid.reduce((acc, o) => acc + o.total_amount, 0);
      const units = paid.reduce(
        (acc, o) => acc + o.items.reduce((s, it) => s + it.quantity, 0),
        0,
      );
      const paidRate = scoped.length > 0 ? paid.length / scoped.length : 1;
      const bars = scoped.slice(0, 8).map((o) => Math.max(15, Math.min(100, Math.round(o.total_amount / 4000))));
      while (bars.length < 8) bars.push(35 + bars.length * 6);

      return {
        active_sales: scoped.length,
        active_delta: 0.14,
        revenue,
        revenue_delta: 0.18,
        units_sold: units,
        units_delta: 0.12,
        unit_target: Math.max(units + 5, 25),
        paid_rate: paidRate,
        paid_rate_delta: 0.05,
        score: Math.min(98, Math.round(68 + paidRate * 26)),
        score_delta: 4,
        note_title:
          scope === "pickup"
            ? "Ambil di Sekretariat"
            : scope === "online"
              ? "Ekspedisi Indonesia"
              : "Performa Toko BEM SSMI",
        note_body:
          "Checkout QRIS dan Virtual Account DOKU aktif 24 jam dengan pembaruan stok otomatis.",
        eq_bars: bars,
      };
    };

    const labels = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"];
    const baseRevAll = [185000, 290000, 145000, 320000, 240000, 410000, 564600];
    const paidOrdersAll = orders.filter((o) => paidStatuses.has(o.status));
    const currentTotal = paidOrdersAll.reduce((acc, o) => acc + o.total_amount, 0);
    baseRevAll[6] = Math.max(195000, currentTotal);

    const revOnline = baseRevAll.map((v, idx) =>
      idx === 6
        ? paidOrdersAll
            .filter((o) => o.channel === "online")
            .reduce((acc, o) => acc + o.total_amount, 0)
        : Math.round(v * 0.72),
    );
    const revPickup = baseRevAll.map((v, idx) =>
      idx === 6
        ? paidOrdersAll
            .filter((o) => o.channel === "pickup")
            .reduce((acc, o) => acc + o.total_amount, 0)
        : Math.round(v * 0.28),
    );

    const heatAll = [
      [1, 3, 2, 4, 2, 5, 3],
      [2, 4, 5, 3, 6, 4, 5],
      [1, 2, 4, 5, 4, 7, 6],
      [0, 1, 2, 3, 2, 3, 4],
    ];

    const onlineCount = orders.filter((o) => o.channel === "online").length;
    const pickupCount = orders.filter((o) => o.channel === "pickup").length;

    return {
      store: {
        name: db.settings.store_name,
        tagline: db.settings.store_tagline,
        email: db.settings.store_email,
        phone: db.settings.store_phone,
        address: db.settings.store_address,
        origin_city: db.settings.store_origin_city,
        doku_mode: db.settings.doku_mode,
        doku_client_id: db.settings.doku_client_id,
        doku_callback_base_url: db.settings.doku_callback_base_url,
        doku_payment_due_minutes: db.settings.doku_payment_due_minutes,
        flash_sale_title: db.settings.flash_sale_title,
        announcement_text: db.settings.announcement_text,
      },
      owner: {
        name: currentUser?.name || "Admin BEM SSMI",
        email: currentUser?.email || "admin@bemssmi.id",
      },
      counts: {
        total_orders: orders.length,
        pending_orders: orders.filter((o) => o.status === "pending_payment").length,
        to_ship_orders: orders.filter((o) => o.status === "paid" || o.status === "processing").length,
        active_products: db.products.filter((p) => p.is_active).length,
        low_stock_products: db.products.filter((p) => p.is_active && p.stock <= 10).length,
        customers: db.users.filter((u) => u.role === "customer").length,
      },
      kpi: {
        all: calcScopeKpi("all"),
        online: calcScopeKpi("online"),
        pickup: calcScopeKpi("pickup"),
      },
      revenue_series: {
        labels,
        all: baseRevAll,
        online: revOnline,
        pickup: revPickup,
        orders_all: [2, 3, 2, 4, 3, 5, Math.max(1, orders.length)],
        orders_online: [1, 2, 2, 3, 2, 4, Math.max(1, onlineCount)],
        orders_pickup: [1, 1, 0, 1, 1, 1, Math.max(0, pickupCount)],
      },
      heatmap: {
        all: heatAll,
        online: heatAll.map((r) => r.map((n) => Math.max(0, n - 1))),
        pickup: heatAll.map((r) => r.map((n) => Math.max(0, Math.floor(n / 2)))),
      },
      channel_split: {
        all: {
          total: orders.length,
          delta: 0.12,
          label: "Distribusi Kanal",
          parts: [
            { label: "Kurir Online", value: onlineCount },
            { label: "Ambil Sekretariat", value: pickupCount },
          ],
        },
        online: {
          total: onlineCount,
          delta: 0.15,
          label: "Ekspedisi",
          parts: [
            { label: "JNE / J&T / SiCepat", value: onlineCount },
            { label: "Instan / Reguler", value: Math.max(0, onlineCount - 1) },
          ],
        },
        pickup: {
          total: pickupCount,
          delta: 0.08,
          label: "Sekretariat BEM",
          parts: [
            { label: "Sudah Diambil / Lunas", value: pickupCount },
            { label: "Menunggu", value: 0 },
          ],
        },
      },
      orders,
      products: db.products.map((p) => ({
        id: p.id,
        sku: p.sku,
        name: p.name,
        slug: p.slug,
        category_name: p.category_name,
        price: p.price,
        compare_at_price: p.compare_at_price,
        stock: p.stock,
        sold_count: p.sold_count,
        image_url: p.image_url,
        is_active: p.is_active,
        is_flash_sale: p.is_flash_sale,
        is_featured: p.is_featured,
        variant_count: p.variants.length,
      })),
      doku_txs: db.doku_txs.map((tx) => ({
        id: tx.id,
        invoice_number: tx.invoice_number,
        request_id: tx.request_id,
        doku_uuid: tx.doku_uuid,
        mode: tx.mode,
        payment_method: tx.payment_method,
        status: tx.status,
        amount: tx.amount,
        signature_verified: tx.signature_verified,
        updated_at: tx.updated_at,
      })),
      vouchers: db.vouchers.map((v) => ({ ...v })),
      notices: [
        ...orders.slice(0, 3).map((o) => ({
          id: `ord-${o.invoice_number}`,
          kind: "order" as const,
          text: `${o.invoice_number} — ${o.customer_name}`,
          meta: `${o.status.toUpperCase()} • Rp ${o.total_amount.toLocaleString("id-ID")}`,
        })),
        ...db.products
          .filter((p) => p.is_active && p.stock <= 15)
          .slice(0, 2)
          .map((p) => ({
            id: `stk-${p.id}`,
            kind: "stock" as const,
            text: `Stok ${p.name}`,
            meta: `Tersisa ${p.stock} unit`,
          })),
      ],
    };
  }, [db, currentUser]);

  if (!currentUser || currentUser.role !== "admin") {
    return <Navigate to="/login?next=/admin" replace />;
  }

  return (
    <BemAdminDashboard
      initialData={payload}
      onSaveOrder={(invoice, data) =>
        updateOrderStatus(invoice, data.status, data.tracking_number, data.notes)
      }
      onToggleProduct={(id, field) => toggleProductField(id, field)}
      onSaveStore={(patch) =>
        updateSettings({
          ...(patch.name !== undefined ? { store_name: patch.name } : {}),
          ...(patch.tagline !== undefined ? { store_tagline: patch.tagline } : {}),
          ...(patch.email !== undefined ? { store_email: patch.email } : {}),
          ...(patch.phone !== undefined ? { store_phone: patch.phone } : {}),
          ...(patch.origin_city !== undefined ? { store_origin_city: patch.origin_city } : {}),
          ...(patch.address !== undefined ? { store_address: patch.address } : {}),
        })
      }
      onResetDemo={() => resetDemoData()}
      onLogout={() => {
        logout();
        navigate("/");
      }}
    />
  );
}
