import FormData from 'form-data';
import fs from 'fs';

const TOKEN = process.env.GOFILE_API_TOKEN;
const UPLOAD_URL = process.env.GOFILE_UPLOAD_URL || 'https://upload.gofile.io/uploadfile';
const API_URL = process.env.GOFILE_API_URL || 'https://api.gofile.io';

async function uploadFile(filePath, originalName, mimeType, folderId = null) {
  if (!TOKEN) throw new Error('GOFILE_API_TOKEN is not configured');

  const form = new FormData();
  form.append('file', fs.createReadStream(filePath), {
    filename: originalName,
    contentType: mimeType,
  });
  if (folderId) form.append('folderId', folderId);

  const res = await fetch(UPLOAD_URL, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${TOKEN}`,
      ...form.getHeaders(),
    },
    body: form,
  });

  const data = await res.json();

  // Gofile returns { status: "ok", data: {...} } — check both HTTP and status
  if (!res.ok || data.status !== 'ok') {
    throw new Error(`Gofile upload failed: ${data.status || res.status} ${JSON.stringify(data).slice(0, 200)}`);
  }

  return data.data;
}

async function createFolder(parentFolderId, folderName) {
  if (!TOKEN) throw new Error('GOFILE_API_TOKEN is not configured');

  const res = await fetch(`${API_URL}/contents/createFolder`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${TOKEN}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      parentFolderId: parentFolderId || process.env.GOFILE_ROOT_FOLDER_ID,
      folderName,
    }),
  });

  const data = await res.json();
  if (!res.ok || data.status !== 'ok') {
    throw new Error(`Gofile folder creation failed: ${data.status || res.status}`);
  }

  return data.data;
}

// Resolve a direct, embeddable image URL for a Gofile upload when the upload
// response itself did not include `directLink`.
async function getDirectLink(fileId) {
  if (!TOKEN || !fileId) return null;
  try {
    const res = await fetch(`${API_URL}/contents/${encodeURIComponent(fileId)}`, {
      headers: { Authorization: `Bearer ${TOKEN}` },
    });
    if (!res.ok) return null;
    const data = await res.json();
    return data?.status === 'ok' ? data?.data?.directLink || null : null;
  } catch {
    return null;
  }
}

export const gofile = { uploadFile, createFolder, getDirectLink };
export default gofile;