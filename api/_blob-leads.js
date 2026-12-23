import { put, list } from '@vercel/blob';

const LEADS_PATH = 'leads/leads.json';

function blobOptions(extra = {}) {
  return {
    token: process.env.DISCUSSION_READ_WRITE_TOKEN,
    ...extra
  };
}

export async function readLeadsFromBlob() {
  const { blobs } = await list(blobOptions({ prefix: LEADS_PATH, limit: 10 }));
  if (!blobs || blobs.length === 0) return [];

  // Pick the most recently uploaded snapshot
  const latest = [...blobs].sort(
    (a, b) => new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime()
  )[0];

  const token = process.env.DISCUSSION_READ_WRITE_TOKEN;
  const res = await fetch(latest.url, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    cache: 'no-store'
  });

  if (!res.ok) {
    throw new Error(`Failed to read private blob (${res.status})`);
  }

  const data = await res.json();
  return Array.isArray(data) ? data : [];
}

export async function appendLeadToBlob({ name, phone }) {
  const existing = await readLeadsFromBlob();
  const entry = {
    id: Date.now(),
    name: String(name).trim(),
    phone: String(phone).trim(),
    created_at: new Date().toISOString()
  };

  const updated = [...existing, entry];

  await put(LEADS_PATH, JSON.stringify(updated, null, 2), {
    access: 'private',
    addRandomSuffix: true,
    contentType: 'application/json',
    token: process.env.DISCUSSION_READ_WRITE_TOKEN
  });

  return entry;
}