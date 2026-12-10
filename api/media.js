import { put } from '@vercel/blob';
import { handleUpload } from '@vercel/blob/client';
import { isAuthorized, sendJson } from '../lib/api.js';

const allowedContentTypes = [
  'image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif',
  'video/mp4', 'video/webm', 'video/ogg'
];

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return sendJson(res, 405, { error: 'Method not allowed.' });
  }
  if (!isAuthorized(req)) return sendJson(res, 401, { error: 'Editor access required.' });

  try {
    if (typeof req.body?.data === 'string') {
      const match = req.body.data.match(/^data:([^;,]+);base64,([A-Za-z0-9+/=]+)$/);
      if (!match || !allowedContentTypes.includes(match[1])) {
        return sendJson(res, 400, { error: 'Choose a supported image or video file.' });
      }
      const contentType = match[1];
      const file = Buffer.from(match[2], 'base64');
      if (!file.length || file.length > 3 * 1024 * 1024) {
        return sendJson(res, 413, { error: 'This upload must be 3 MB or smaller with the current Blob connection.' });
      }
      const filename = String(req.body.filename || 'mechanic-media').split(/[\\/]/).pop().replace(/[^a-zA-Z0-9._-]/g, '-') || 'mechanic-media';
      const blob = await put(`mechanic-media/${filename}`, file, {
        access: 'public',
        contentType,
        addRandomSuffix: true
      });
      return sendJson(res, 200, { url: blob.url });
    }

    if (!process.env.BLOB_READ_WRITE_TOKEN) {
      return sendJson(res, 503, { error: 'Large direct uploads need a Blob read-write token. Small images can upload through the connected OIDC store.' });
    }
    const result = await handleUpload({
      body: req.body,
      request: req,
      onBeforeGenerateToken: async () => ({
        allowedContentTypes,
        maximumSizeInBytes: 24 * 1024 * 1024,
        addRandomSuffix: true
      }),
      onUploadCompleted: async () => {}
    });
    return sendJson(res, 200, result);
  } catch (error) {
    console.error('Blob upload authorization failed:', error);
    return sendJson(res, 400, { error: error.message || 'Could not authorize the media upload.' });
  }
}
