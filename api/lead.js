import { put, list } from "@vercel/blob";

const PHONES_PATH = "clients/phones.json";

function getBlobConfig() {
  return {
    storeId: process.env.DISCUSSION_STORE_ID,
    token: process.env.DISCUSSION_READ_WRITE_TOKEN,
  };
}

export async function readPhonesJson(config = getBlobConfig()) {
  const { blobs } = await list({
    prefix: PHONES_PATH,
    limit: 20,
    ...config,
  });

  if (!blobs || blobs.length === 0) return [];

  const target =
    blobs.find((b) => b.pathname === PHONES_PATH) ||
    [...blobs].sort(
      (a, b) => new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime()
    )[0];

  const res = await fetch(target.url, {
    headers: config.token ? { Authorization: `Bearer ${config.token}` } : {},
    cache: "no-store",
  });

  if (!res.ok) {
    throw new Error(`Failed to read ${PHONES_PATH} (${res.status})`);
  }

  const data = await res.json();
  return Array.isArray(data) ? data : [];
}

export async function writePhonesJson(records, config = getBlobConfig()) {
  return put(PHONES_PATH, JSON.stringify(records, null, 2), {
    access: "private",
    addRandomSuffix: false,
    allowOverwrite: true,
    contentType: "application/json",
    ...config,
  });
}

export default async function handler(req, res) {
  if (req.method === "OPTIONS") return res.status(200).end();
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST, OPTIONS");
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { name, phone } = req.body || {};
  const cleanName = String(name || "").trim();
  const cleanPhone = String(phone || "").trim();

  if (!cleanName || !cleanPhone) {
    return res.status(400).json({ error: "Name and phone number are required." });
  }

  const config = getBlobConfig();
  if (!config.storeId || !config.token) {
    return res.status(500).json({
      error: "Missing DISCUSSION_STORE_ID or DISCUSSION_READ_WRITE_TOKEN",
    });
  }

  try {
    const existing = await readPhonesJson(config);
    const entry = {
      id: Date.now(),
      phone: cleanPhone,
      name: cleanName,
      created_at: new Date().toISOString(),
    };

    const updated = [...existing, entry];
    const blob = await writePhonesJson(updated, config);

    return res.status(201).json({
      success: true,
      total: updated.length,
      lead: entry,
      blob: { pathname: blob.pathname, url: blob.url },
    });
  } catch (err) {
    console.error("Lead.js error:", err);
    return res.status(500).json({
      error: "Failed to append lead to clients/phones.json",
      details: err.message,
    });
  }
}