import { put } from "@vercel/blob";

export default async function handler(req, res) {
  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }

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

  const entry = {
    id: Date.now(),
    name: cleanName,
    phone: cleanPhone,
    created_at: new Date().toISOString(),
  };

  try {
    const blob = await put(
      `leads/${entry.id}-${encodeURIComponent(cleanPhone)}.json`,
      JSON.stringify(entry, null, 2),
      {
        access: "private",
        storeId: process.env.DISCUSSION_STORE_ID,
        token: process.env.DISCUSSION_READ_WRITE_TOKEN,
        contentType: "application/json",
      }
    );

    return res.status(201).json({ success: true, lead: entry, blob });
  } catch (err) {
    console.error("Blob write error:", err);
    return res.status(500).json({
      error: "Failed to update blob store",
      details: err.message,
    });
  }
}