import { timingSafeEqual } from 'node:crypto';

export function sendJson(res, status, value) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  return res.status(status).json(value);
}

export function equalSecret(left, right) {
  const a = Buffer.from(String(left));
  const b = Buffer.from(String(right));
  return a.length === b.length && timingSafeEqual(a, b);
}

export function isAuthorized(req) {
  const expected = process.env.RAIDBRIEF_ADMIN_KEY;
  if (!expected) return false;
  const supplied = String(req.headers.authorization || '').replace(/^Bearer\s+/i, '');
  return equalSecret(supplied, expected);
}

export function validGuide(guide) {
  return guide && typeof guide === 'object' && !Array.isArray(guide)
    && (Array.isArray(guide.raids) || Array.isArray(guide.bosses));
}
