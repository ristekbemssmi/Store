import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Lightweight .env loader (zero external deps)
function loadDotEnv() {
  const envPath = path.join(__dirname, ".env");
  if (!fs.existsSync(envPath)) return;
  const lines = fs.readFileSync(envPath, "utf8").split(/\r?\n/);
  for (const raw of lines) {
    const line = raw.trim();
    if (!line || line.startsWith("#")) continue;
    const eq = line.indexOf("=");
    if (eq === -1) continue;
    const key = line.slice(0, eq).trim();
    const val = line.slice(eq + 1).trim().replace(/^['"]|['"]$/g, "");
    if (!process.env[key]) process.env[key] = val;
  }
}

loadDotEnv();

const PORT = Number(process.env.PORT || 5000);
const HOST = process.env.HOST || "0.0.0.0";
const DIST_DIR = path.join(__dirname, "dist");
const DATA_DIR = path.join(__dirname, "data");
const DATA_FILE = path.join(DATA_DIR, "store.json");

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".mjs": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
  ".txt": "text/plain; charset=utf-8",
};

function readRuntimeData() {
  try {
    if (!fs.existsSync(DATA_FILE)) return { orders: [], doku_txs: [] };
    return JSON.parse(fs.readFileSync(DATA_FILE, "utf8"));
  } catch {
    return { orders: [], doku_txs: [] };
  }
}

function writeRuntimeData(payload) {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(DATA_FILE, JSON.stringify(payload, null, 2), "utf8");
}

function readRequestBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    req.on("data", (chunk) => chunks.push(chunk));
    req.on("end", () => resolve(Buffer.concat(chunks)));
    req.on("error", reject);
  });
}

function sendJson(res, statusCode, data) {
  const body = JSON.stringify(data);
  res.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff",
  });
  res.end(body);
}

function computeDokuSignature({ clientId, requestId, requestTimestamp, requestTarget, rawBody, secretKey }) {
  const digest = crypto.createHash("sha256").update(rawBody).digest("base64");
  const component = [
    `Client-Id:${clientId}`,
    `Request-Id:${requestId}`,
    `Request-Timestamp:${requestTimestamp}`,
    `Request-Target:${requestTarget}`,
    `Digest:${digest}`,
  ].join("\n");
  const hmac = crypto.createHmac("sha256", secretKey).update(component).digest("base64");
  return `HMACSHA256=${hmac}`;
}

function serveStaticFile(filePath, res) {
  const ext = path.extname(filePath).toLowerCase();
  const contentType = MIME_TYPES[ext] || "application/octet-stream";
  const cacheControl =
    ext === ".html" ? "no-cache" : filePath.includes(`${path.sep}assets${path.sep}`) ? "public, max-age=31536000, immutable" : "public, max-age=86400";

  res.writeHead(200, {
    "Content-Type": contentType,
    "Cache-Control": cacheControl,
    "X-Content-Type-Options": "nosniff",
    "X-Frame-Options": "SAMEORIGIN",
  });
  fs.createReadStream(filePath).pipe(res);
}

const server = http.createServer(async (req, res) => {
  const urlObj = new URL(req.url || "/", `http://${req.headers.host || "localhost"}`);
  const pathname = decodeURIComponent(urlObj.pathname);

  if (pathname === "/health" && req.method === "GET") {
    return sendJson(res, 200, { ok: true, service: "bem-ssmi-store-react" });
  }

  if (pathname === "/api/bootstrap" && req.method === "GET") {
    const stored = readRuntimeData();
    return sendJson(res, 200, { ok: true, orders_count: stored.orders?.length || 0 });
  }

  if (pathname === "/api/orders" && req.method === "POST") {
    try {
      const raw = await readRequestBody(req);
      const parsed = JSON.parse(raw.toString("utf8") || "{}");
      const store = readRuntimeData();
      if (parsed.order) {
        store.orders = [parsed.order, ...(store.orders || []).filter((o) => o.invoice_number !== parsed.order.invoice_number)];
      }
      if (parsed.tx) {
        store.doku_txs = [parsed.tx, ...(store.doku_txs || []).filter((t) => t.invoice_number !== parsed.tx.invoice_number)];
      }
      writeRuntimeData(store);
      return sendJson(res, 201, { ok: true });
    } catch {
      return sendJson(res, 400, { ok: false, error: "Invalid JSON payload" });
    }
  }

  if (pathname.startsWith("/api/doku/settle/") && req.method === "POST") {
    try {
      const invoice = pathname.split("/").pop();
      const raw = await readRequestBody(req);
      const parsed = JSON.parse(raw.toString("utf8") || "{}");
      const store = readRuntimeData();
      const ts = new Date().toISOString();
      store.orders = (store.orders || []).map((o) =>
        o.invoice_number === invoice
          ? {
              ...o,
              status: parsed.status === "SUCCESS" ? "paid" : parsed.status === "EXPIRED" ? "expired" : "cancelled",
              payment_channel: parsed.channel || o.payment_channel,
              paid_at: parsed.status === "SUCCESS" ? ts : o.paid_at,
            }
          : o,
      );
      store.doku_txs = (store.doku_txs || []).map((t) =>
        t.invoice_number === invoice
          ? {
              ...t,
              status: parsed.status || t.status,
              payment_method: parsed.channel || t.payment_method,
              signature_verified: true,
              updated_at: ts,
              webhook_payload: parsed.webhookPayload,
            }
          : t,
      );
      writeRuntimeData(store);
      return sendJson(res, 200, { ok: true });
    } catch {
      return sendJson(res, 400, { ok: false });
    }
  }

  if (pathname === "/api/doku/webhook" && req.method === "POST") {
    try {
      const raw = await readRequestBody(req);
      const clientId = String(req.headers["client-id"] || "");
      const requestId = String(req.headers["request-id"] || "");
      const requestTimestamp = String(req.headers["request-timestamp"] || "");
      const receivedSig = String(req.headers["signature"] || "");
      const secretKey = process.env.DOKU_SECRET_KEY || "SK-BEM-SSMI-SIMULATOR";

      if (clientId && requestId && requestTimestamp && receivedSig) {
        const expected = computeDokuSignature({
          clientId,
          requestId,
          requestTimestamp,
          requestTarget: pathname,
          rawBody: raw,
          secretKey,
        });
        const valid =
          expected.length === receivedSig.length &&
          crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(receivedSig));
        if (!valid) {
          return sendJson(res, 401, { ok: false, error: "Invalid DOKU signature" });
        }
      }

      const payload = JSON.parse(raw.toString("utf8") || "{}");
      const invoice = payload?.order?.invoice_number;
      const status = payload?.transaction?.status;
      if (invoice && status) {
        const store = readRuntimeData();
        store.orders = (store.orders || []).map((o) =>
          o.invoice_number === invoice
            ? { ...o, status: status === "SUCCESS" ? "paid" : status === "EXPIRED" ? "expired" : "cancelled" }
            : o,
        );
        writeRuntimeData(store);
      }
      return sendJson(res, 200, { ok: true });
    } catch {
      return sendJson(res, 400, { ok: false });
    }
  }

  // Static files + SPA fallback from dist/
  if (!fs.existsSync(DIST_DIR)) {
    res.writeHead(503, { "Content-Type": "text/plain; charset=utf-8" });
    return res.end("Build output ./dist belum dibuat. Jalankan npm run build terlebih dahulu.");
  }

  const safePath = path.normalize(pathname).replace(/^(\.\.[/\\])+/, "");
  let targetFile = path.join(DIST_DIR, safePath === "/" ? "index.html" : safePath);

  if (fs.existsSync(targetFile) && fs.statSync(targetFile).isFile()) {
    return serveStaticFile(targetFile, res);
  }

  // Prevent directory 403/404: serve dist/index.html for all client-side routes
  const indexFile = path.join(DIST_DIR, "index.html");
  if (fs.existsSync(indexFile)) {
    return serveStaticFile(indexFile, res);
  }

  res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
  res.end("Not Found");
});

server.listen(PORT, HOST, () => {
  console.log(`BEM SSMI Store (React.js + Node) listening on http://${HOST}:${PORT}`);
});
