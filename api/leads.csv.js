import fs from 'fs';
import path from 'path';

function escapeCsv(val) {
  const s = String(val ?? '');
  if (/[",\n\r]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).send('Method not allowed');
  }

  // Optional simple protection: if EXPORT_SECRET is set in Vercel env vars, require ?key=...
  const secret = process.env.EXPORT_SECRET;
  if (secret && req.query?.key !== secret) {
    return res.status(401).send('Unauthorized: missing or invalid ?key parameter');
  }

  let rows = [];
  try {
    const { default: Database } = await import('better-sqlite3');
    const dbPath = process.env.VERCEL
      ? '/tmp/discussion_leads.sqlite'
      : path.resolve(process.cwd(), 'data/discussion_leads.sqlite');

    if (fs.existsSync(dbPath)) {
      const db = new Database(dbPath, { readonly: true });
      rows = db
        .prepare('SELECT id, name, phone, created_at FROM leads ORDER BY id DESC')
        .all();
      db.close();
    }
  } catch {
    rows = [];
  }

  const header = ['id', 'name', 'phone', 'created_at'].join(',');
  const lines = rows.map((r) =>
    [escapeCsv(r.id), escapeCsv(r.name), escapeCsv(r.phone), escapeCsv(r.created_at)].join(',')
  );
  const csv = [header, ...lines].join('\n');

  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename="discussion-leads.csv"');
  return res.status(200).send(csv);
}
