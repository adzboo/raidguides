import { equalSecret, sendJson } from '../lib/api.js';

export default function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return sendJson(res, 405, { error: 'Method not allowed.' });
  }
  const configuredKey = process.env.RAIDBRIEF_ADMIN_KEY;
  if (!configuredKey) return sendJson(res, 503, { error: 'Editor login is not configured.' });
  const supplied = String(req.body?.key || '');
  const ok = equalSecret(supplied, configuredKey);
  if (!ok) return sendJson(res, 401, { error: 'Editor key was not accepted.' });
  return sendJson(res, 200, { ok: true });
}
