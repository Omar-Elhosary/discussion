import { list } from '@vercel/blob';

const LEADS_PREFIX = 'leads/leads.json';

function escapeCsv(value) {
  const str = String(value ?? '');
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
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

  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET, OPTIONS');
    return res.status(405).send('Method not allowed');
  }

  const secret = process.env.EXPORT_SECRET;
  const providedKey = req.query?.key || req.headers['x-export-key'];
  if (secret && providedKey !== secret) {
    return res.status(401).send('Unauthorized');
  }

  const token = process.env.DISCUSSION_READ_WRITE_TOKEN;
  if (!token) {
    return res.status(500).send('Missing DISCUSSION_READ_WRITE_TOKEN environment variable.');
  }

  try {
    const rows = await readLeadsFromBlob(token);
    const header = 'id,name,phone,created_at';
    const lines = rows.map((row) =>
      [
        escapeCsv(row.id),
        escapeCsv(row.name),
        escapeCsv(row.phone),
        escapeCsv(row.created_at)
      ].join(',')
    );
    const csv = '\uFEFF' + [header, ...lines].join('\r\n');

    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="discussion-leads.csv"');
    res.setHeader('Cache-Control', 'no-store, max-age=0');
    res.setHeader('X-Leads-Count', String(rows.length));
    res.setHeader('X-Leads-Source', 'vercel-blob');
    return res.status(200).send(csv);
  } catch (err) {
    console.error('GET /api/leads.csv error:', err);
    return res.status(500).send(`Failed to export leads: ${err.message}`);
  }
}