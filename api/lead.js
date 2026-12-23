import { list, put } from '@vercel/blob';

const LEADS_PREFIX = 'leads/leads.json';

function getBlobToken() {
  return process.env.DISCUSSION_READ_WRITE_TOKEN;
}

async function readLeadsFromBlob(token) {
  const { blobs } = await list({
    prefix: LEADS_PREFIX,
    limit: 20,
    token
  });

  if (!blobs || blobs.length === 0) {
    return [];
  }

  const latest = [...blobs].sort(
    (a, b) => new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime()
  )[0];

  const response = await fetch(latest.url, {
    headers: { Authorization: `Bearer ${token}` },
    cache: 'no-store'
  });

  if (!response.ok) {
    throw new Error(`Failed to read private blob (${response.status})`);
  }

  const data = await response.json();
  return Array.isArray(data) ? data : [];
}

export default async function handler(req, res) {
  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  const token = getBlobToken();
  if (!token) {
    return res.status(500).json({
      error: 'Missing DISCUSSION_READ_WRITE_TOKEN environment variable.'
    });
  }

  if (req.method === 'GET') {
    const secret = process.env.EXPORT_SECRET;
    const providedKey = req.query?.key || req.headers['x-export-key'];
    if (secret && providedKey !== secret) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    try {
      const leads = await readLeadsFromBlob(token);
      return res.status(200).json({ count: leads.length, leads });
    } catch (err) {
      console.error('GET /api/leads error:', err);
      return res.status(500).json({
        error: 'Failed to load leads from Blob store',
        details: err.message
      });
    }
  }

  if (req.method === 'POST') {
    const { name, phone } = req.body || {};
    const cleanName = String(name || '').trim();
    const cleanPhone = String(phone || '').trim();

    if (!cleanName || !cleanPhone) {
      return res.status(400).json({ error: 'Name and phone number are required.' });
    }

    try {
      const existing = await readLeadsFromBlob(token);
      const entry = {
        id: Date.now(),
        name: cleanName,
        phone: cleanPhone,
        created_at: new Date().toISOString()
      };

      const updated = [...existing, entry];

      await put(LEADS_PREFIX, JSON.stringify(updated, null, 2), {
        access: 'private',
        addRandomSuffix: true,
        contentType: 'application/json',
        token
      });

      return res.status(201).json({ success: true, lead: entry });
    } catch (err) {
      console.error('POST /api/leads error:', err);
      return res.status(500).json({
        error: 'Failed to save lead to Blob store',
        details: err.message
      });
    }
  }

  res.setHeader('Allow', 'GET, POST, OPTIONS');
  return res.status(405).json({ error: 'Method not allowed' });
}