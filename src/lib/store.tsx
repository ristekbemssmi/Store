import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { createSeedDatabase } from "@/data/seedData";
import {
  buildCheckoutRequestPreview,
  generateQrisPayload,
  generateVaNumber,
  utcTimestampIso,
} from "@/lib/doku";
import { normalizeImageUrl } from "@/lib/format";
import { findShippingRate } from "@/lib/shipping";
import type {
  CartEntry,
  CartLineItem,
  CartSummary,
  DokuTransaction,
  Order,
  OrderStatus,
  PersistedDatabase,
  Product,
  StoreSettings,
  User,
  UserAddress,
  Voucher,
} from "@/types";

const DB_KEY = "bem_ssmi_store_db_v3";
const CART_KEY = "bem_ssmi_cart_v3";
const WISH_KEY = "bem_ssmi_wishlist_v3";
const AUTH_KEY = "bem_ssmi_auth_user_id_v3";

function nowSql(offsetMinutes = 0): string {
  const d = new Date(Date.now() + offsetMinutes * 60000);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

function loadJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function saveJson(key: string, val: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(val));
  } catch {
    // Ignore storage quota errors in private browsing
  }
}

function normalizeDb(db: PersistedDatabase): PersistedDatabase {
  return {
    ...db,
    products: (db.products || []).map((p) => ({
      ...p,
      image_url: normalizeImageUrl(p.image_url),
      images: (p.images || []).map((im) => ({ ...im, image_url: normalizeImageUrl(im.image_url) })),
    })),
    orders: (db.orders || []).map((o) => ({
      ...o,
      items: (o.items || []).map((it) => ({ ...it, image_url: normalizeImageUrl(it.image_url) })),
    })),
  };
}

export interface ToastItem {
  id: string;
  message: string;
  tone: "info" | "success" | "warning" | "error";
}

export interface CheckoutInput {
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  shipping_province: string;
  shipping_city: string;
  shipping_district: string;
  shipping_postal_code: string;
  shipping_address: string;
  courier_code: string;
  courier_service: string;
  voucher_code: string;
  payment_method_pref: string;
  notes: string;
}

interface StoreContextValue {
  db: PersistedDatabase;
  currentUser: User | null;
  cart: CartEntry[];
  cartSummary: CartSummary;
  wishlistIds: number[];
  toasts: ToastItem[];
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  pushToast: (message: string, tone?: ToastItem["tone"]) => void;
  dismissToast: (id: string) => void;
  addToCart: (productId: number, variantId?: number | null, quantity?: number) => boolean;
  updateCartQty: (key: string, quantity: number) => void;
  removeFromCart: (key: string) => void;
  clearCart: () => void;
  toggleWishlist: (productId: number) => void;
  isWishlisted: (productId: number) => boolean;
  validateVoucher: (
    code: string,
    subtotal: number,
  ) => { valid: boolean; discount: number; voucher?: Voucher; message: string };
  login: (email: string, password: string) => { ok: boolean; user?: User; message: string };
  register: (payload: {
    name: string;
    email: string;
    phone: string;
    password: string;
  }) => { ok: boolean; user?: User; message: string };
  logout: () => void;
  addAddress: (addr: Omit<UserAddress, "id" | "user_id" | "is_default">) => void;
  submitReview: (
    productId: number,
    rating: number,
    comment: string,
    reviewerName?: string,
  ) => { ok: boolean; message: string };
  submitCheckout: (input: CheckoutInput) => { ok: boolean; invoiceNumber?: string; message: string };
  settleDokuPayment: (
    invoiceNumber: string,
    channel: string,
    outcome: "SUCCESS" | "FAILED" | "EXPIRED",
  ) => { ok: boolean; message: string; tx?: DokuTransaction };
  updateOrderStatus: (
    invoiceNumber: string,
    status: OrderStatus,
    trackingNumber: string,
    notes: string,
  ) => void;
  toggleProductField: (productId: number, field: "is_active" | "is_flash_sale") => void;
  upsertProduct: (product: Omit<Product, "id"> & { id?: number }) => Product;
  saveVoucher: (voucher: Omit<Voucher, "id"> & { id?: number }) => void;
  updateSettings: (partial: Partial<StoreSettings>) => void;
  resetDemoData: () => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [db, setDb] = useState<PersistedDatabase>(() => {
    const seeded = createSeedDatabase();
    const stored = loadJson<PersistedDatabase | null>(DB_KEY, null);
    return normalizeDb(stored && stored.products?.length ? stored : seeded);
  });

  const [cart, setCart] = useState<CartEntry[]>(() => loadJson<CartEntry[]>(CART_KEY, []));
  const [wishlistIds, setWishlistIds] = useState<number[]>(() => loadJson<number[]>(WISH_KEY, []));
  const [authUserId, setAuthUserId] = useState<number | null>(() => loadJson<number | null>(AUTH_KEY, null));
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);

  // Sync with Node API backend if running on VPS / Node server (silent no-op on static Hostinger hosting)
  useEffect(() => {
    let active = true;
    fetch("/api/bootstrap")
      .then(async (res) => {
        if (!res.ok) return null;
        const ct = res.headers.get("content-type") || "";
        if (!ct.includes("application/json")) return null;
        return res.json();
      })
      .then((remote) => {
        if (!active || !remote?.products?.length) return;
        setDb((prev) => {
          // Only adopt server state if local storage had never customized beyond seed
          const hasLocal = localStorage.getItem(DB_KEY);
          if (hasLocal) return prev;
          return normalizeDb(remote as PersistedDatabase);
        });
      })
      .catch(() => {
        // Static deploy without Node server: localStorage handles everything seamlessly
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    saveJson(DB_KEY, db);
  }, [db]);

  useEffect(() => {
    saveJson(CART_KEY, cart);
  }, [cart]);

  useEffect(() => {
    saveJson(WISH_KEY, wishlistIds);
  }, [wishlistIds]);

  useEffect(() => {
    saveJson(AUTH_KEY, authUserId);
  }, [authUserId]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback(
    (message: string, tone: ToastItem["tone"] = "info") => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-3), { id, message, tone }]);
      window.setTimeout(() => dismissToast(id), 3600);
    },
    [dismissToast],
  );

  const currentUser = useMemo(
    () => db.users.find((u) => u.id === authUserId) || null,
    [db.users, authUserId],
  );

  const cartSummary: CartSummary = useMemo(() => {
    const items: CartLineItem[] = [];
    let total_qty = 0;
    let subtotal = 0;
    let total_weight_grams = 0;

    for (const entry of cart) {
      const product = db.products.find((p) => p.id === entry.product_id && p.is_active);
      if (!product) continue;

      let variant = null;
      if (entry.variant_id != null) {
        variant = product.variants.find((v) => v.id === entry.variant_id && v.is_active) || null;
      } else if (product.variants.length > 0) {
        variant = product.variants.find((v) => v.is_active) || null;
      }

      const unit_price = product.price + (variant ? variant.price_diff : 0);
      const compare_unit_price =
        product.compare_at_price && product.compare_at_price > product.price
          ? product.compare_at_price + (variant ? variant.price_diff : 0)
          : null;
      const available_stock = variant ? variant.stock : product.stock;
      const qty = Math.max(1, Math.min(entry.quantity, Math.max(1, available_stock)));
      const line_total = unit_price * qty;
      const line_weight_grams = (product.weight_grams || 250) * qty;

      items.push({
        key: entry.key,
        product,
        variant,
        quantity: qty,
        unit_price,
        compare_unit_price,
        available_stock,
        line_total,
        line_weight_grams,
        variant_label: variant ? variant.variant_value : "",
      });

      total_qty += qty;
      subtotal += line_total;
      total_weight_grams += line_weight_grams;
    }

    return {
      items,
      total_qty,
      subtotal,
      total_weight_grams,
      total_weight_kg: Number((total_weight_grams / 1000).toFixed(2)),
    };
  }, [cart, db.products]);

  const addToCart = useCallback(
    (productId: number, variantId?: number | null, quantity = 1) => {
      const product = db.products.find((p) => p.id === productId && p.is_active);
      if (!product) {
        pushToast("Produk tidak tersedia.", "error");
        return false;
      }

      const chosenVariant =
        variantId != null
          ? product.variants.find((v) => v.id === variantId && v.is_active) || null
          : product.variants.find((v) => v.is_active && v.stock > 0) || product.variants[0] || null;

      const available = chosenVariant ? chosenVariant.stock : product.stock;
      if (available <= 0) {
        pushToast("Maaf, stok varian ini sedang habis.", "warning");
        return false;
      }

      const key = `${productId}:${chosenVariant ? chosenVariant.id : "base"}`;
      setCart((prev) => {
        const idx = prev.findIndex((i) => i.key === key);
        if (idx >= 0) {
          const updated = [...prev];
          const nextQty = Math.min(available, updated[idx].quantity + Math.max(1, quantity));
          updated[idx] = { ...updated[idx], quantity: nextQty };
          return updated;
        }
        return [
          ...prev,
          {
            key,
            product_id: productId,
            variant_id: chosenVariant ? chosenVariant.id : null,
            quantity: Math.min(available, Math.max(1, quantity)),
          },
        ];
      });

      pushToast(`${product.name} ditambahkan ke keranjang.`, "success");
      setCartOpen(true);
      return true;
    },
    [db.products, pushToast],
  );

  const updateCartQty = useCallback((key: string, quantity: number) => {
    setCart((prev) => {
      if (quantity <= 0) return prev.filter((item) => item.key !== key);
      return prev.map((item) => (item.key === key ? { ...item, quantity } : item));
    });
  }, []);

  const removeFromCart = useCallback((key: string) => {
    setCart((prev) => prev.filter((item) => item.key !== key));
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const toggleWishlist = useCallback(
    (productId: number) => {
      setWishlistIds((prev) => {
        if (prev.includes(productId)) {
          pushToast("Produk dihapus dari daftar favorit.", "info");
          return prev.filter((id) => id !== productId);
        }
        pushToast("Produk disimpan ke favorit.", "success");
        return [...prev, productId];
      });
    },
    [pushToast],
  );

  const isWishlisted = useCallback(
    (productId: number) => wishlistIds.includes(productId),
    [wishlistIds],
  );

  const validateVoucher = useCallback(
    (code: string, subtotal: number) => {
      const clean = (code || "").trim().toUpperCase();
      if (!clean) {
        return { valid: false, discount: 0, message: "Masukkan kode voucher." };
      }
      const v = db.vouchers.find((item) => item.code.toUpperCase() === clean && item.is_active);
      if (!v) {
        return { valid: false, discount: 0, message: "Kode voucher tidak ditemukan atau tidak aktif." };
      }
      if (v.used_count >= v.usage_limit) {
        return { valid: false, discount: 0, message: "Kuota voucher ini sudah habis." };
      }
      if (subtotal < v.min_purchase) {
        return {
          valid: false,
          discount: 0,
          message: `Minimal belanja Rp ${v.min_purchase.toLocaleString("id-ID")} untuk voucher ini.`,
        };
      }
      let discount = 0;
      if (v.discount_type === "percent") {
        discount = Math.round((subtotal * v.discount_value) / 100);
        if (v.max_discount && discount > v.max_discount) {
          discount = v.max_discount;
        }
      } else {
        discount = v.discount_value;
      }
      discount = Math.min(discount, subtotal);
      return {
        valid: true,
        discount,
        voucher: v,
        message: `Voucher ${v.code} berhasil diterapkan (-Rp ${discount.toLocaleString("id-ID")}).`,
      };
    },
    [db.vouchers],
  );

  const login = useCallback(
    (email: string, password: string) => {
      const cleanEmail = (email || "").trim().toLowerCase();
      const user = db.users.find(
        (u) => u.email.toLowerCase() === cleanEmail && u.password === password,
      );
      if (!user) {
        return { ok: false, message: "Email atau kata sandi tidak cocok." };
      }
      setAuthUserId(user.id);
      pushToast(`Selamat datang kembali, ${user.name}.`, "success");
      return { ok: true, user, message: "Berhasil masuk." };
    },
    [db.users, pushToast],
  );

  const register = useCallback(
    (payload: { name: string; email: string; phone: string; password: string }) => {
      const cleanEmail = payload.email.trim().toLowerCase();
      if (!payload.name.trim() || !cleanEmail || payload.password.length < 6) {
        return { ok: false, message: "Lengkapi nama, email, dan kata sandi min. 6 karakter." };
      }
      if (db.users.some((u) => u.email.toLowerCase() === cleanEmail)) {
        return { ok: false, message: "Email ini sudah terdaftar. Silakan masuk." };
      }
      const nextId = Math.max(0, ...db.users.map((u) => u.id)) + 1;
      const newUser: User = {
        id: nextId,
        name: payload.name.trim(),
        email: cleanEmail,
        password: payload.password,
        phone: payload.phone.trim(),
        role: "customer",
      };
      setDb((prev) => ({ ...prev, users: [...prev.users, newUser] }));
      setAuthUserId(newUser.id);
      pushToast("Akun berhasil dibuat. Selamat berbelanja di BEM SSMI Store.", "success");
      return { ok: true, user: newUser, message: "Registrasi berhasil." };
    },
    [db.users, pushToast],
  );

  const logout = useCallback(() => {
    setAuthUserId(null);
    pushToast("Anda telah keluar dari akun.", "info");
  }, [pushToast]);

  const addAddress = useCallback(
    (addr: Omit<UserAddress, "id" | "user_id" | "is_default">) => {
      if (!authUserId) return;
      setDb((prev) => {
        const nextId = Math.max(0, ...prev.addresses.map((a) => a.id)) + 1;
        return {
          ...prev,
          addresses: [
            ...prev.addresses,
            {
              ...addr,
              id: nextId,
              user_id: authUserId,
              is_default: prev.addresses.filter((a) => a.user_id === authUserId).length === 0,
            },
          ],
        };
      });
      pushToast("Alamat tersimpan.", "success");
    },
    [authUserId, pushToast],
  );

  const submitReview = useCallback(
    (productId: number, rating: number, comment: string, reviewerName?: string) => {
      const cleanComment = comment.trim();
      if (!cleanComment) {
        return { ok: false, message: "Ulasan tidak boleh kosong." };
      }
      const clampedRating = Math.max(1, Math.min(5, Math.round(rating)));
      const author = reviewerName?.trim() || currentUser?.name || "Mahasiswa SSMI";

      setDb((prev) => ({
        ...prev,
        products: prev.products.map((p) => {
          if (p.id !== productId) return p;
          const nextId = Math.max(0, ...p.reviews.map((r) => r.id)) + 1;
          const nextReviews = [
            {
              id: nextId,
              product_id: productId,
              user_id: currentUser?.id ?? null,
              reviewer_name: author,
              rating: clampedRating,
              comment: cleanComment,
              is_verified: Boolean(currentUser),
              is_visible: true,
              created_at: nowSql(),
            },
            ...p.reviews,
          ];
          const avg =
            nextReviews.reduce((acc, r) => acc + r.rating, 0) / Math.max(1, nextReviews.length);
          return {
            ...p,
            reviews: nextReviews,
            review_count: nextReviews.length,
            rating_avg: Number(avg.toFixed(1)),
          };
        }),
      }));
      pushToast("Terima kasih atas ulasan Anda.", "success");
      return { ok: true, message: "Ulasan berhasil ditambahkan." };
    },
    [currentUser, pushToast],
  );

  const submitCheckout = useCallback(
    (input: CheckoutInput) => {
      if (cartSummary.items.length === 0) {
        return { ok: false, message: "Keranjang belanja Anda masih kosong." };
      }

      for (const item of cartSummary.items) {
        if (item.quantity > item.available_stock) {
          return {
            ok: false,
            message: `Stok ${item.product.name} tidak mencukupi (tersedia ${item.available_stock}).`,
          };
        }
      }

      const rate = findShippingRate(
        input.shipping_province,
        cartSummary.total_weight_grams,
        input.courier_code,
        input.courier_service,
        cartSummary.subtotal,
      );
      if (!rate || !rate.available) {
        return {
          ok: false,
          message: "Layanan pengiriman ekspedisi belum tersedia. Pilih Ambil di Sekretariat BEM SSMI.",
        };
      }
      if (input.payment_method_pref && input.payment_method_pref !== "QRIS") {
        return {
          ok: false,
          message: "Metode pembayaran tersebut belum tersedia. Gunakan QRIS DOKU.",
        };
      }

      let discount = 0;
      let appliedVoucherCode = "";
      if (input.voucher_code.trim()) {
        const res = validateVoucher(input.voucher_code, cartSummary.subtotal);
        if (!res.valid) {
          return { ok: false, message: res.message };
        }
        discount = res.discount;
        appliedVoucherCode = res.voucher!.code;
      }

      const totalAmount = Math.max(0, cartSummary.subtotal - discount + rate.cost);
      const now = new Date();
      const ymd = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, "0")}${String(now.getDate()).padStart(2, "0")}`;
      const suffix = String(1000 + Math.floor(Math.random() * 8999));
      const invoiceNumber = `INV-SSMI-${ymd}-${suffix}`;
      const timestampStr = nowSql();
      const dueMinutes = Number(db.settings.doku_payment_due_minutes || "60");

      const orderId = Math.max(0, ...db.orders.map((o) => o.id)) + 1;
      const newOrder: Order = {
        id: orderId,
        invoice_number: invoiceNumber,
        user_id: currentUser?.id ?? null,
        customer_name: input.customer_name.trim(),
        customer_email: input.customer_email.trim(),
        customer_phone: input.customer_phone.trim(),
        shipping_province: input.shipping_province,
        shipping_city: input.shipping_city,
        shipping_district: input.shipping_district.trim(),
        shipping_postal_code: input.shipping_postal_code.trim(),
        shipping_address: input.shipping_address.trim(),
        courier_code: rate.code,
        courier_service: rate.service,
        shipping_cost: rate.cost,
        tracking_number: "",
        subtotal: cartSummary.subtotal,
        discount_amount: discount,
        voucher_code: appliedVoucherCode,
        total_amount: totalAmount,
        payment_method_pref: "QRIS",
        payment_channel: "QRIS",
        status: "pending_payment",
        notes: input.notes.trim(),
        created_at: timestampStr,
        paid_at: null,
        shipped_at: null,
        completed_at: null,
        items: cartSummary.items.map((item) => ({
          product_id: item.product.id,
          product_name: item.product.name,
          variant_label: item.variant_label,
          sku: item.variant ? item.variant.sku : item.product.sku,
          image_url: item.product.image_url,
          unit_price: item.unit_price,
          quantity: item.quantity,
          subtotal: item.line_total,
        })),
      };

      const txId = Math.max(0, ...db.doku_txs.map((t) => t.id)) + 1;
      const prefChannel = "QRIS";
      const dokuUuid = `SIM-${crypto?.randomUUID ? crypto.randomUUID().slice(0, 12) : Date.now()}`;
      const newTx: DokuTransaction = {
        id: txId,
        order_id: orderId,
        invoice_number: invoiceNumber,
        request_id: `REQ-${invoiceNumber}`,
        doku_uuid: dokuUuid,
        mode: db.settings.doku_mode || "simulator",
        payment_url: `/doku-simulator/${invoiceNumber}`,
        payment_method: prefChannel,
        va_number: generateVaNumber(invoiceNumber, prefChannel),
        qris_payload: generateQrisPayload(invoiceNumber, totalAmount, db.settings.store_name),
        status: "PENDING",
        amount: totalAmount,
        signature_verified: false,
        expired_at: nowSql(dueMinutes),
        paid_at: null,
        created_at: timestampStr,
        updated_at: timestampStr,
        request_body: buildCheckoutRequestPreview(newOrder, db.settings),
      };

      setDb((prev) => ({
        ...prev,
        products: prev.products.map((p) => {
          const orderedLines = cartSummary.items.filter((li) => li.product.id === p.id);
          if (orderedLines.length === 0) return p;
          const totalOrdered = orderedLines.reduce((acc, li) => acc + li.quantity, 0);
          const nextVariants = p.variants.map((v) => {
            const match = orderedLines.find((li) => li.variant?.id === v.id);
            return match ? { ...v, stock: Math.max(0, v.stock - match.quantity) } : v;
          });
          return {
            ...p,
            stock: Math.max(0, p.stock - totalOrdered),
            sold_count: p.sold_count + totalOrdered,
            variants: nextVariants,
          };
        }),
        vouchers: prev.vouchers.map((v) =>
          v.code === appliedVoucherCode ? { ...v, used_count: v.used_count + 1 } : v,
        ),
        orders: [newOrder, ...prev.orders],
        doku_txs: [newTx, ...prev.doku_txs],
      }));

      // Optional API mirror to Node backend when running locally/VPS
      fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ order: newOrder, tx: newTx }),
      }).catch(() => {});

      setCart([]);
      pushToast(`Pesanan ${invoiceNumber} berhasil dibuat.`, "success");
      return { ok: true, invoiceNumber, message: "Checkout berhasil." };
    },
    [cartSummary, currentUser, db.orders, db.doku_txs, db.settings, pushToast, validateVoucher],
  );

  const settleDokuPayment = useCallback(
    (invoiceNumber: string, channel: string, outcome: "SUCCESS" | "FAILED" | "EXPIRED") => {
      const targetOrder = db.orders.find((o) => o.invoice_number === invoiceNumber);
      if (!targetOrder) {
        return { ok: false, message: "Invoice pesanan tidak ditemukan." };
      }

      if (["paid", "processing", "shipped", "completed"].includes(targetOrder.status)) {
        const existingTx = db.doku_txs.find((t) => t.invoice_number === invoiceNumber);
        return {
          ok: true,
          message: "Pembayaran untuk invoice ini sudah terkonfirmasi lunas.",
          tx: existingTx,
        };
      }

      const timestamp = nowSql();
      const nextOrderStatus: OrderStatus =
        outcome === "SUCCESS" ? "paid" : outcome === "EXPIRED" ? "expired" : "cancelled";
      const refCode = `DOKU-${Date.now().toString().slice(-8)}`;
      const webhookPayload = {
        service: { id: "ONLINE_PAYMENT", name: "DOKU Checkout" },
        channel: { id: channel, name: channel.replace(/_/g, " ") },
        order: {
          invoice_number: targetOrder.invoice_number,
          amount: targetOrder.total_amount,
          currency: "IDR",
        },
        transaction: {
          status: outcome,
          date: utcTimestampIso(),
          payment_method: channel,
          reference: refCode,
        },
      };

      let updatedTx: DokuTransaction | undefined;

      setDb((prev) => {
        const shouldRestoreStock = outcome !== "SUCCESS" && targetOrder.status === "pending_payment";
        const nextProducts = shouldRestoreStock
          ? prev.products.map((p) => {
              const lines = targetOrder.items.filter((it) => it.product_id === p.id);
              if (lines.length === 0) return p;
              const qtySum = lines.reduce((acc, l) => acc + l.quantity, 0);
              return {
                ...p,
                stock: p.stock + qtySum,
                sold_count: Math.max(0, p.sold_count - qtySum),
                variants: p.variants.map((v) => {
                  const vMatch = lines.find((l) => l.variant_label === v.variant_value);
                  return vMatch ? { ...v, stock: v.stock + vMatch.quantity } : v;
                }),
              };
            })
          : prev.products;

        return {
          ...prev,
          products: nextProducts,
          orders: prev.orders.map((o) =>
            o.invoice_number === invoiceNumber
              ? {
                  ...o,
                  status: nextOrderStatus,
                  payment_channel: channel,
                  paid_at: outcome === "SUCCESS" ? timestamp : o.paid_at,
                }
              : o,
          ),
          doku_txs: prev.doku_txs.map((tx) => {
            if (tx.invoice_number !== invoiceNumber) return tx;
            updatedTx = {
              ...tx,
              status: outcome,
              payment_method: channel,
              va_number: generateVaNumber(invoiceNumber, channel),
              signature_verified: true,
              paid_at: outcome === "SUCCESS" ? timestamp : tx.paid_at,
              updated_at: timestamp,
              webhook_payload: webhookPayload,
            };
            return updatedTx;
          }),
        };
      });

      fetch(`/api/doku/settle/${invoiceNumber}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ channel, status: outcome, webhookPayload }),
      }).catch(() => {});

      pushToast(
        outcome === "SUCCESS"
          ? `Pembayaran ${invoiceNumber} dikonfirmasi lunas via ${channel}.`
          : `Transaksi ${invoiceNumber} ditandai ${outcome}.`,
        outcome === "SUCCESS" ? "success" : "warning",
      );

      return { ok: true, message: `Webhook ${outcome} diproses.`, tx: updatedTx };
    },
    [db.orders, db.doku_txs, pushToast],
  );

  const updateOrderStatus = useCallback(
    (invoiceNumber: string, status: OrderStatus, trackingNumber: string, notes: string) => {
      const ts = nowSql();
      setDb((prev) => ({
        ...prev,
        orders: prev.orders.map((o) =>
          o.invoice_number === invoiceNumber
            ? {
                ...o,
                status,
                tracking_number: trackingNumber,
                notes,
                paid_at:
                  ["paid", "processing", "shipped", "completed"].includes(status) && !o.paid_at
                    ? ts
                    : o.paid_at,
                shipped_at:
                  ["shipped", "completed"].includes(status) && !o.shipped_at ? ts : o.shipped_at,
                completed_at: status === "completed" && !o.completed_at ? ts : o.completed_at,
              }
            : o,
        ),
      }));
      pushToast(`Pesanan ${invoiceNumber} diperbarui ke ${status}.`, "success");
    },
    [pushToast],
  );

  const toggleProductField = useCallback(
    (productId: number, field: "is_active" | "is_flash_sale") => {
      setDb((prev) => ({
        ...prev,
        products: prev.products.map((p) =>
          p.id === productId ? { ...p, [field]: !p[field] } : p,
        ),
      }));
      pushToast("Status produk diperbarui.", "success");
    },
    [pushToast],
  );

  const upsertProduct = useCallback(
    (product: Omit<Product, "id"> & { id?: number }) => {
      let saved!: Product;
      setDb((prev) => {
        if (product.id) {
          const updated = prev.products.map((p) =>
            p.id === product.id ? ({ ...p, ...product, id: product.id } as Product) : p,
          );
          saved = updated.find((p) => p.id === product.id)!;
          return { ...prev, products: updated };
        }
        const nextId = Math.max(0, ...prev.products.map((p) => p.id)) + 1;
        saved = { ...product, id: nextId } as Product;
        return { ...prev, products: [saved, ...prev.products] };
      });
      pushToast("Data produk berhasil disimpan.", "success");
      return saved;
    },
    [pushToast],
  );

  const saveVoucher = useCallback(
    (voucher: Omit<Voucher, "id"> & { id?: number }) => {
      setDb((prev) => {
        if (voucher.id) {
          return {
            ...prev,
            vouchers: prev.vouchers.map((v) =>
              v.id === voucher.id ? ({ ...v, ...voucher, id: voucher.id } as Voucher) : v,
            ),
          };
        }
        const nextId = Math.max(0, ...prev.vouchers.map((v) => v.id)) + 1;
        return { ...prev, vouchers: [...prev.vouchers, { ...voucher, id: nextId } as Voucher] };
      });
      pushToast("Voucher promo disimpan.", "success");
    },
    [pushToast],
  );

  const updateSettings = useCallback(
    (partial: Partial<StoreSettings>) => {
      setDb((prev) => ({ ...prev, settings: { ...prev.settings, ...partial } }));
      pushToast("Pengaturan toko berhasil disimpan.", "success");
    },
    [pushToast],
  );

  const resetDemoData = useCallback(() => {
    const fresh = normalizeDb(createSeedDatabase());
    setDb(fresh);
    setCart([]);
    setWishlistIds([]);
    pushToast("Data demo berhasil dipulihkan.", "info");
  }, [pushToast]);

  const value: StoreContextValue = {
    db,
    currentUser,
    cart,
    cartSummary,
    wishlistIds,
    toasts,
    cartOpen,
    setCartOpen,
    pushToast,
    dismissToast,
    addToCart,
    updateCartQty,
    removeFromCart,
    clearCart,
    toggleWishlist,
    isWishlisted,
    validateVoucher,
    login,
    register,
    logout,
    addAddress,
    submitReview,
    submitCheckout,
    settleDokuPayment,
    updateOrderStatus,
    toggleProductField,
    upsertProduct,
    saveVoucher,
    updateSettings,
    resetDemoData,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside <StoreProvider>");
  return ctx;
}
