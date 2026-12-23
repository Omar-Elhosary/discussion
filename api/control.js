import { list } from "@vercel/blob";
import { readPhonesJson, writePhonesJson } from "./lead.js";

const LEADS_PREFIX = "leads/";

function getBlobConfig() {
  return {
    storeId: process.env.DISCUSSION_STORE_ID,
    token: process.env.DISCUSSION_READ_WRITE_TOKEN,
  };
}

function isAuthorized(req) {
  const secret = process.env.CONTROL_SECRET || process.env.EXPORT_SECRET;
  if (!secret) return true;
  const provided = req.query?.key || req.headers["x-control-key"];
  return provided === secret;
}

function escapeCsv(val) {
  const s = String(val ?? "");
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

async function listAllBlobs(prefix, config) {
  const all = [];
  let cursor;

  do {
    const page = await list({ prefix, limit: 200, cursor, ...config });
    if (Array.isArray(page.blobs)) all.push(...page.blobs);
    cursor = page.hasMore ? page.cursor : undefined;
  } while (cursor);

  return all;
}

export default async function handler(req, res) {
  if (req.method === "OPTIONS") return res.status(200).end();
  if (!isAuthorized(req)) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  const config = getBlobConfig();
  if (!config.storeId || !config.token) {
    return res.status(500).json({
      error: "Missing DISCUSSION_STORE_ID or DISCUSSION_READ_WRITE_TOKEN",
    });
  }

  const action = req.body?.action || req.query?.action || "migrate-leads";

  try {
    if (action === "migrate-leads") {
      const legacyBlobs = await listAllBlobs(LEADS_PREFIX, config);
      const imported = [];

      for (const blob of legacyBlobs) {
        if (!blob.pathname.endsWith(".json")) continue;
        const response = await fetch(blob.url, {
          headers: { Authorization: `Bearer ${config.token}` },
          cache: "no-store",
        });
        if (!response.ok) continue;

        const payload = await response.json();
        const items = Array.isArray(payload) ? payload : [payload];
        for (const item of items) {
          if (!item || (!item.phone && !item.name)) continue;
          imported.push({
            id: item.id ?? Date.now(),
            phone: String(item.phone ?? "").trim(),
            name: String(item.name ?? "").trim(),
            created_at: item.created_at || blob.uploadedAt || new Date().toISOString(),
          });
        }
      }

      const existing = await readPhonesJson(config);
      const seen = new Set(existing.map((r) => `${r.id}|${r.phone}`));
      const merged = [...existing];
      let added = 0;

      for (const row of imported) {
        const key = `${row.id}|${row.phone}`;
        if (!seen.has(key)) {
          seen.add(key);
          merged.push(row);
          added += 1;
        }
      }

      const blob = await writePhonesJson(merged, config);
      return res.status(200).json({
        success: true,
        action,
        legacyBlobsScanned: legacyBlobs.length,
        added,
        total: merged.length,
        blob: { pathname: blob.pathname, url: blob.url },
      });
    }

    if (action === "export-csv") {
      const rows = await readPhonesJson(config);
      const header = "id,phone,name,created_at";
      const lines = rows.map((r) =>
        [escapeCsv(r.id), escapeCsv(r.phone), escapeCsv(r.name), escapeCsv(r.created_at)].join(",")
      );
      const csv = "\uFEFF" + [header, ...lines].join("\r\n");

      res.setHeader("Content-Type", "text/csv; charset=utf-8");
      res.setHeader("Content-Disposition", 'attachment; filename="phones.csv"');
      res.setHeader("Cache-Control", "no-store, max-age=0");
      return res.status(200).send(csv);
    }

    return res.status(400).json({ error: `Unknown action: ${action}` });
  } catch (err) {
    console.error("Control.js error:", err);
    return res.status(500).json({ error: "Control action failed", details: err.message });
  }
}