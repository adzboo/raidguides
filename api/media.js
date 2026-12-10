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
  if (!process.env.BLOB_READ_WRITE_TOKEN) return sendJson(res, 503, { error: 'Blob storage is not connected.' });
  if (!isAuthorized(req)) return sendJson(res, 401, { error: 'Editor access required.' });

  try {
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
