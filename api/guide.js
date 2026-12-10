import { neon } from '@neondatabase/serverless';
import { isAuthorized, sendJson, validGuide } from '../lib/api.js';

const emptyGuide = { raids: [] };
const databaseUrl = () => process.env.DATABASE_URL || process.env.POSTGRES_URL || process.env.NEON_DATABASE_URL;

export default async function handler(req, res) {
  if (req.method === 'GET') {
    if (!databaseUrl()) return sendJson(res, 503, { error: 'Connect a Postgres database and set DATABASE_URL.' });
    try {
      const sql = neon(databaseUrl());
      const rows = await sql`SELECT guide FROM raidbrief_guides WHERE guide_id = 'default' LIMIT 1`;
      const guide = rows[0]?.guide ?? emptyGuide;
      return sendJson(res, 200, {
        guide,
        protected: true,
        loginConfigured: Boolean(process.env.RAIDBRIEF_ADMIN_KEY),
        blobClientUploads: Boolean(process.env.BLOB_READ_WRITE_TOKEN),
        storage: 'blob',
        initialized: Boolean(rows[0])
      });
    } catch (error) {
      console.error('Could not read Raidbrief guide:', error);
      return sendJson(res, 500, { error: 'Could not load the shared guide. Check the database setup.' });
    }
  }

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'GET, POST');
    return sendJson(res, 405, { error: 'Method not allowed.' });
  }
  if (!isAuthorized(req)) return sendJson(res, 401, { error: 'Editor access required.' });
  if (!databaseUrl()) return sendJson(res, 503, { error: 'Connect a Postgres database and set DATABASE_URL.' });
  const guide = req.body?.guide;
  if (!validGuide(guide)) return sendJson(res, 400, { error: 'Invalid guide structure.' });

  try {
    const sql = neon(databaseUrl());
    await sql`
      INSERT INTO raidbrief_guides (guide_id, guide, updated_at)
      VALUES ('default', ${JSON.stringify(guide)}::jsonb, NOW())
      ON CONFLICT (guide_id) DO UPDATE
      SET guide = EXCLUDED.guide, updated_at = NOW()
    `;
    return sendJson(res, 200, { ok: true });
  } catch (error) {
    console.error('Could not save Raidbrief guide:', error);
    return sendJson(res, 500, { error: 'Could not save the shared guide. Check the database setup.' });
  }
}
