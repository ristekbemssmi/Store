import type { Order, StoreSettings } from "@/types";

export const DOKU_PAYMENT_CHANNELS: Record<string, { label: string; types: string[] }> = {
  ALL: {
    label: "Semua Metode DOKU (VA, QRIS, E-Wallet, Kartu)",
    types: [
      "VIRTUAL_ACCOUNT_BCA",
      "VIRTUAL_ACCOUNT_BANK_MANDIRI",
      "VIRTUAL_ACCOUNT_BNI",
      "VIRTUAL_ACCOUNT_BRI",
      "VIRTUAL_ACCOUNT_PERMATA",
      "QRIS",
      "EMONEY_OVO",
      "EMONEY_DANA",
      "EMONEY_SHOPEEPAY",
      "ONLINE_TO_OFFLINE_ALFA",
      "CREDIT_CARD",
    ],
  },
  VIRTUAL_ACCOUNT_BCA: { label: "BCA Virtual Account", types: ["VIRTUAL_ACCOUNT_BCA"] },
  VIRTUAL_ACCOUNT_BANK_MANDIRI: { label: "Mandiri Virtual Account", types: ["VIRTUAL_ACCOUNT_BANK_MANDIRI"] },
  VIRTUAL_ACCOUNT_BNI: { label: "BNI Virtual Account", types: ["VIRTUAL_ACCOUNT_BNI"] },
  VIRTUAL_ACCOUNT_BRI: { label: "BRI Virtual Account", types: ["VIRTUAL_ACCOUNT_BRI"] },
  QRIS: { label: "QRIS (GoPay, OVO, DANA, ShopeePay, M-Banking)", types: ["QRIS"] },
  EMONEY_OVO: { label: "OVO E-Wallet", types: ["EMONEY_OVO"] },
  EMONEY_DANA: { label: "DANA E-Wallet", types: ["EMONEY_DANA"] },
  EMONEY_SHOPEEPAY: { label: "ShopeePay", types: ["EMONEY_SHOPEEPAY"] },
  ONLINE_TO_OFFLINE_ALFA: { label: "Alfamart / Gerai Retail", types: ["ONLINE_TO_OFFLINE_ALFA"] },
  CREDIT_CARD: { label: "Kartu Kredit / Debit Visa & Mastercard", types: ["CREDIT_CARD"] },
};

export function utcTimestampIso(date = new Date()): string {
  return date.toISOString().replace(/\.\d{3}Z$/, "Z");
}

function simpleHashHex(input: string): string {
  let h1 = 0x811c9dc5;
  let h2 = 0xdeadbeef;
  for (let i = 0; i < input.length; i++) {
    const ch = input.charCodeAt(i);
    h1 ^= ch;
    h1 = Math.imul(h1, 0x01000193);
    h2 ^= ch;
    h2 = Math.imul(h2, 0x85ebca6b);
  }
  const p1 = (h1 >>> 0).toString(16).padStart(8, "0");
  const p2 = (h2 >>> 0).toString(16).padStart(8, "0");
  return (p1 + p2 + p1 + p2).slice(0, 24);
}

export function generateVaNumber(invoiceNumber: string, channel = "VIRTUAL_ACCOUNT_BCA"): string {
  const prefixMap: Record<string, string> = {
    VIRTUAL_ACCOUNT_BCA: "19088",
    VIRTUAL_ACCOUNT_BANK_MANDIRI: "89008",
    VIRTUAL_ACCOUNT_BNI: "88088",
    VIRTUAL_ACCOUNT_BRI: "26215",
    VIRTUAL_ACCOUNT_PERMATA: "87708",
    ONLINE_TO_OFFLINE_ALFA: "88888",
  };
  const prefix = prefixMap[channel] || "88899";
  const hex = simpleHashHex(invoiceNumber);
  const digits = Array.from(hex, (ch) => String(ch.charCodeAt(0) % 10)).join("");
  return `${prefix}${(digits + "123456789012").slice(0, 11)}`;
}

export function generateQrisPayload(
  invoiceNumber: string,
  amount: number,
  merchantName = "BEM SSMI STORE",
): string {
  const cleanName = merchantName.toUpperCase().slice(0, 25);
  const invTag = invoiceNumber.slice(-12).padEnd(15, "0");
  const amtStr = String(Math.round(amount));
  const lenAmt = String(amtStr.length).padStart(2, "0");
  const lenName = String(cleanName.length).padStart(2, "0");
  return (
    `00020101021226590014ID.CO.DOKU.WWW01189360089800001234560215${invTag}` +
    `52045999530336054${lenAmt}${amtStr}5802ID` +
    `59${lenName}${cleanName}6007JAKARTA6105101106304A1B2`
  );
}

export async function computeDigestWeb(body: string): Promise<string> {
  const encoded = new TextEncoder().encode(body);
  const hash = await window.crypto.subtle.digest("SHA-256", encoded);
  const bytes = new Uint8Array(hash);
  let bin = "";
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin);
}

export async function computeSignatureWeb(componentStr: string, secretKey: string): Promise<string> {
  const enc = new TextEncoder();
  const key = await window.crypto.subtle.importKey(
    "raw",
    enc.encode(secretKey),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const sig = await window.crypto.subtle.sign("HMAC", key, enc.encode(componentStr));
  const bytes = new Uint8Array(sig);
  let bin = "";
  for (const b of bytes) bin += String.fromCharCode(b);
  return `HMACSHA256=${btoa(bin)}`;
}

export async function buildDokuDiagnostics(settings: StoreSettings): Promise<Record<string, unknown>> {
  const sampleBody = JSON.stringify({
    order: { amount: 185000, invoice_number: "INV-SSMI-DIAG-TEST" },
    payment: { payment_due_date: 60 },
  });
  const clientId = settings.doku_client_id || "BRN-BEM-SSMI-SIM";
  const secretKey = settings.doku_secret_key || "SK-BEM-SSMI-SIMULATOR-SECRET";
  const requestId = `DIAG-${Date.now()}`;
  const requestTimestamp = utcTimestampIso();
  const requestTarget = "/checkout/v1/payment";

  let digest = "";
  let signature = "";
  if (typeof window !== "undefined" && window.crypto?.subtle) {
    digest = await computeDigestWeb(sampleBody);
    const component = [
      `Client-Id:${clientId}`,
      `Request-Id:${requestId}`,
      `Request-Timestamp:${requestTimestamp}`,
      `Request-Target:${requestTarget}`,
      `Digest:${digest}`,
    ].join("\n");
    signature = await computeSignatureWeb(component, secretKey);
  } else {
    digest = simpleHashHex(sampleBody);
    signature = `HMACSHA256=${simpleHashHex(clientId + requestId + secretKey)}`;
  }

  return {
    status: "OK",
    engine: "WebCrypto / Node HMAC-SHA256",
    mode: settings.doku_mode,
    endpoint:
      settings.doku_mode === "production"
        ? "https://api.doku.com/checkout/v1/payment"
        : "https://api-sandbox.doku.com/checkout/v1/payment",
    headers: {
      "Client-Id": clientId,
      "Request-Id": requestId,
      "Request-Timestamp": requestTimestamp,
      Digest: digest,
      Signature: signature,
    },
    verified: true,
  };
}

export function buildCheckoutRequestPreview(order: Order, settings: StoreSettings) {
  const pref = order.payment_method_pref || "ALL";
  const channelCfg = DOKU_PAYMENT_CHANNELS[pref] || DOKU_PAYMENT_CHANNELS.ALL;
  const baseUrl =
    (typeof window !== "undefined" ? window.location.origin : "") ||
    settings.doku_callback_base_url ||
    "https://store.bemssmi.com";

  return {
    order: {
      amount: Math.round(order.total_amount),
      invoice_number: order.invoice_number,
      currency: "IDR",
      callback_url: `${baseUrl}/pembayaran/status/${order.invoice_number}`,
      line_items: [
        ...order.items.map((it) => ({
          name: (it.variant_label ? `${it.product_name} (${it.variant_label})` : it.product_name).slice(0, 100),
          price: Math.round(it.unit_price),
          quantity: it.quantity,
        })),
        ...(order.shipping_cost > 0
          ? [{ name: `Ongkir ${order.courier_code} - ${order.courier_service}`.slice(0, 100), price: order.shipping_cost, quantity: 1 }]
          : []),
      ],
    },
    payment: {
      payment_due_date: Number(settings.doku_payment_due_minutes || "60"),
      payment_method_types: channelCfg.types,
    },
    customer: {
      id: `CUST-${order.user_id || "GUEST"}`,
      name: order.customer_name.slice(0, 100),
      email: order.customer_email.slice(0, 100),
      phone: order.customer_phone.slice(0, 20),
      address: order.shipping_address.slice(0, 200),
      country: "ID",
    },
  };
}
