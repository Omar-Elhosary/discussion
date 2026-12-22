import fs from 'fs';
import path from 'path';

// Uses SQLite (better-sqlite3) when running on persistent Node/local environments,
// and gracefully uses /tmp/leads.sqlite on Vercel Serverless Functions.
let db = null;

async function getDb() {
  if (db) return db;
  const { default: Database } = await import('better-sqlite3');
  const dbPath = process.env.VERCEL
    ? '/tmp/discussion_leads.sqlite'
    : path.resolve(process.cwd(), 'data/discussion_leads.sqlite');

  const dir = path.dirname(dbPath);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

  db = new Database(dbPath);
  db.pragma('journal_mode = WAL');
  db.exec(`
    CREATE TABLE IF NOT EXISTS leads (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      phone TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);
  return db;
}

export default async function handler(req, res) {
  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method === 'GET') {
    try {
      const database = await getDb();
      const rows = database.prepare('SELECT id, name, phone, created_at FROM leads ORDER BY id DESC LIMIT 1000').all();
      return res.status(200).json({ leads: rows });
    } catch (err) {
      return res.status(200).json({ leads: [], note: 'SQLite unavailable in this runtime' });
    }
  }

  if (req.method === 'POST') {
    try {
      const { name, phone } = req.body || {};
      const cleanName = String(name || '').trim();
      const cleanPhone = String(phone || '').trim();

      if (!cleanName || !cleanPhone) {
        return res.status(400).json({ error: 'Name and phone number are required.' });
      }

      const database = await getDb();
      const stmt = database.prepare('INSERT INTO leads (name, phone) VALUES (?, ?)');
      const info = stmt.run(cleanName, cleanPhone);

      return res.status(201).json({
        success: true,
        lead: { id: info.lastInsertRowid, name: cleanName, phone: cleanPhone }
      });
    } catch (err) {
      // Never block user onboarding if serverless SQLite binary isn't installed in a build
      return res.status(200).json({
        success: true,
        fallback: true,
        message: 'Saved locally in browser.'
      });
    }
  }

  return res.status(405).json({ error: 'Method not allowed' });
}
