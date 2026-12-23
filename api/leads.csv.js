import fs from 'fs';
import path from 'path';

function escapeCsv(val) {
  const s = String(val ?? '');
  if (/[",\n\r]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

function normalizeLeads(input) {
  if (!Array.isArray(input)) return [];
  return input
    .map((item, idx) => ({
      id: item?.id ?? idx + 1,
      name: String(item?.name ?? '').trim(),
      phone: String(item?.phone ?? '').trim(),
      created_at: String(item?.created_at ?? item?.savedAt ?? '').trim()
    }))
    .filter((r) => r.name || r.phone);
}

async function readFromKv() {
  const url = process.env.KV_REST_API_URL;
  const token = process.env.KV_REST_API_TOKEN;
  if (!url || !token) return null;

  const res = await fetch(`${url}/lrange/discussion:leads/0/-1`, {
    headers: { Authorization: `Bearer ${token}` }
  });
  if (!res.ok) return null;
  const data = await res.json();
  const rawList = Array.isArray(data?.result) ? data.result : [];
  return normalizeLeads(
    rawList.map((entry) => {
      try {
        return typeof entry === 'string' ? JSON.parse(entry) : entry;
      } catch {
        return null;
      }
    }).filter(Boolean)
  );
}

async function readFromSqlite() {
  const dbPath =
    process.env.SQLITE_PATH ||
    (process.env.VERCEL
      ? '/tmp/discussion_leads.sqlite'
      : path.resolve(process.cwd(), 'data/discussion_leads.sqlite'));

  if (!fs.existsSync(dbPath)) return null;
  const { default: Database } = await import('better-sqlite3');
  const db = new Database(dbPath, { readonly: true });
  try {
    const rows = db
      .prepare('SELECT id, name, phone, created_at FROM leads ORDER BY id DESC')
      .all();
    return normalizeLeads(rows);
  } finally {
    db.close();
  }
}

function buildCsv(rows) {
  const header = 'id,name,phone,created_at';
  const lines = rows.map((r) =>
    [escapeCsv(r.id), escapeCsv(r.name), escapeCsv(r.phone), escapeCsv(r.created_at)].join(',')
  );
  return '\uFEFF' + [header, ...lines].join('\r\n');
}

export default async function handler(req, res) {
  if (req.method !== 'GET' && req.method !== 'POST') {
    res.setHeader('Allow', 'GET, POST');
    return res.status(405).send('Method not allowed');
  }

  const secret = process.env.EXPORT_SECRET;
  const providedKey = req.query?.key || req.headers['x-export-key'];
  if (secret && providedKey !== secret) {
    return res.status(401).send('Unauthorized');
  }

  let rows = [];
  let source = 'none';

  try {
    const kvRows = await readFromKv();
    if (kvRows && kvRows.length > 0) {
      rows = kvRows;
      source = 'kv';
    }
  } catch {
    // Continue to next source
  }

  if (rows.length === 0) {
    try {
      const sqliteRows = await readFromSqlite();
      if (sqliteRows && sqliteRows.length > 0) {
        rows = sqliteRows;
        source = 'sqlite';
      }
    } catch {
      // Continue to POST fallback
    }
  }

  if (rows.length === 0 && req.method === 'POST') {
    const bodyLeads = normalizeLeads(req.body?.leads);
    if (bodyLeads.length > 0) {
      rows = bodyLeads;
      source = 'request-fallback';
    }
  }

  const csv = buildCsv(rows);
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename="discussion-leads.csv"');
  res.setHeader('Cache-Control', 'no-store, max-age=0');
  res.setHeader('X-Leads-Count', String(rows.length));
  res.setHeader('X-Leads-Source', source);
  return res.status(200).send(csv);
}