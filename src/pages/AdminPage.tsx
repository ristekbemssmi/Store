import { useMemo } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import BemAdminDashboard, {
  type BemDashboardPayload,
  type BemOrder,
  type BemOrderStatus,
  type BemProductDraft,
  type BemScope,
  type BemScopeKpi,
  type BemVoucherDraft,
} from "@/components/ui/bem-admin-dashboard";
import { useStore } from "@/lib/store";

function slugifyProduct(name: string): string {
  const base = name
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
  return `${base || "produk-bem-ssmi"}-${Date.now().toString(36).slice(-4)}`;
}

export function AdminPage() {
  const {
    db,
    currentUser,
    updateOrderStatus,
    toggleProductField,
    upsertProduct,
    saveVoucher,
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
      const bars = scoped
        .slice(0, 8)
        .map((o) => Math.max(15, Math.min(100, Math.round(o.total_amount / 4000))));
      while (bars.length < 8) bars.push(35 + bars.length * 6);

      const activeTotal = scoped.reduce((acc, o) => acc + o.total_amount, 0);
      return {
        active_sales: activeTotal,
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
              ? "Ekspedisi (Segera)"
              : "Performa Toko BEM SSMI",
        note_body:
          "Pembayaran QRIS DOKU dan pengambilan langsung di Sekretariat BEM SSMI Lt. 2.",
        eq_bars: bars,
      };
    };

    const labels = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"];
    const baseRevAll = [185000, 290000, 145000, 320000, 240000, 410000, 536600];
    const paidOrdersAll = orders.filter((o) => paidStatuses.has(o.status));
    const currentTotal = paidOrdersAll.reduce((acc, o) => acc + o.total_amount, 0);
    baseRevAll[6] = Math.max(195000, currentTotal);

    const revOnline = baseRevAll.map((v, idx) =>
      idx === 6
        ? paidOrdersAll
            .filter((o) => o.channel === "online")
            .reduce((acc, o) => acc + o.total_amount, 0)
        : Math.round(v * 0.2),
    );
    const revPickup = baseRevAll.map((v, idx) =>
      idx === 6
        ? paidOrdersAll
            .filter((o) => o.channel === "pickup")
            .reduce((acc, o) => acc + o.total_amount, 0)
        : Math.round(v * 0.8),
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
        email: currentUser?.email || "admin@bemssmi.com",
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
        orders_online: [0, 1, 0, 1, 1, 1, onlineCount],
        orders_pickup: [2, 2, 2, 3, 2, 4, Math.max(1, pickupCount)],
      },
      heatmap: {
        all: heatAll,
        online: heatAll.map((r) => r.map((n) => Math.max(0, Math.floor(n / 3)))),
        pickup: heatAll.map((r) => r.map((n) => Math.max(0, n))),
      },
      channel_split: {
        all: {
          total: orders.length,
          delta: 0.12,
          label: "Distribusi Kanal",
          parts: [
            { label: "Ambil Sekretariat", value: pickupCount },
            { label: "Ekspedisi (Segera)", value: onlineCount },
          ],
        },
        online: {
          total: onlineCount,
          delta: 0,
          label: "Ekspedisi",
          parts: [{ label: "Belum Tersedia", value: onlineCount }],
        },
        pickup: {
          total: pickupCount,
          delta: 0.15,
          label: "Sekretariat BEM",
          parts: [
            { label: "Diambil / Siap", value: pickupCount },
            { label: "Menunggu", value: 0 },
          ],
        },
      },
      orders,
      categories: db.categories.map((c) => ({ id: c.id, name: c.name })),
      products: db.products.map((p) => ({
        id: p.id,
        category_id: p.category_id,
        sku: p.sku,
        name: p.name,
        slug: p.slug,
        category_name: p.category_name,
        short_desc: p.short_desc,
        description: p.description,
        weight_grams: p.weight_grams,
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

  const handleSaveProduct = (draft: BemProductDraft) => {
    const category =
      db.categories.find((c) => c.id === draft.category_id) || db.categories[0];

    if (draft.id) {
      const existing = db.products.find((p) => p.id === draft.id);
      if (!existing) return;
      upsertProduct({
        ...existing,
        id: existing.id,
        category_id: category.id,
        category_name: category.name,
        category_slug: category.slug,
        name: draft.name,
        sku: draft.sku,
        price: draft.price,
        compare_at_price: draft.compare_at_price,
        stock: draft.stock,
        weight_grams: draft.weight_grams,
        image_url: draft.image_url,
        short_desc: draft.short_desc,
        description: draft.description,
        is_active: draft.is_active,
        is_flash_sale: draft.is_flash_sale,
        images: existing.images.length
          ? existing.images.map((im, idx) =>
              idx === 0 ? { ...im, image_url: draft.image_url, alt_text: draft.name } : im,
            )
          : [
              {
                id: 1,
                product_id: existing.id,
                image_url: draft.image_url,
                alt_text: draft.name,
                sort_order: 0,
                is_primary: true,
              },
            ],
      });
      return;
    }

    const optionList = draft.variant_values
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const perVarStock = optionList.length
      ? Math.max(1, Math.floor(draft.stock / optionList.length))
      : draft.stock;

    upsertProduct({
      category_id: category.id,
      category_name: category.name,
      category_slug: category.slug,
      sku: draft.sku,
      name: draft.name,
      slug: slugifyProduct(draft.name),
      short_desc: draft.short_desc,
      description: draft.description,
      specs: { Kategori: category.name, Status: "Produk Resmi BEM SSMI" },
      price: draft.price,
      compare_at_price: draft.compare_at_price,
      cost_price: Math.round(draft.price * 0.65),
      weight_grams: draft.weight_grams,
      stock: optionList.length ? perVarStock * optionList.length : draft.stock,
      sold_count: 0,
      rating_avg: 5.0,
      review_count: 0,
      image_url: draft.image_url,
      is_featured: true,
      is_flash_sale: draft.is_flash_sale,
      is_active: draft.is_active,
      images: [
        {
          id: 1,
          product_id: 0,
          image_url: draft.image_url,
          alt_text: draft.name,
          sort_order: 0,
          is_primary: true,
        },
      ],
      variants:
        draft.variant_name && optionList.length
          ? optionList.map((val, idx) => ({
              id: Date.now() + idx,
              product_id: 0,
              variant_name: draft.variant_name,
              variant_value: val,
              sku: `${draft.sku}-${idx + 1}`,
              price_diff: 0,
              stock: perVarStock,
              is_active: true,
            }))
          : [],
      reviews: [],
    });
  };

  const handleSaveVoucher = (draft: BemVoucherDraft) => {
    saveVoucher({
      code: draft.code,
      title: draft.title,
      discount_type: draft.discount_type,
      discount_value: draft.discount_value,
      min_purchase: draft.min_purchase,
      max_discount: draft.discount_type === "percent" ? 50000 : null,
      usage_limit: 100,
      used_count: 0,
      is_active: true,
    });
  };

  return (
    <BemAdminDashboard
      initialData={payload}
      onSaveOrder={(invoice, data) =>
        updateOrderStatus(invoice, data.status, data.tracking_number, data.notes)
      }
      onToggleProduct={(id, field) => toggleProductField(id, field)}
      onSaveProduct={handleSaveProduct}
      onSaveVoucher={handleSaveVoucher}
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
