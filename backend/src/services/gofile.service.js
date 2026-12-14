import { PrismaClient } from '@prisma/client';
import fs from 'fs';
import path from 'path';
import FormData from 'form-data';

const prisma = new PrismaClient();

const TOKEN = process.env.GOFILE_API_TOKEN;
const UPLOAD_URL = process.env.GOFILE_UPLOAD_URL || 'https://upload.gofile.io/uploadfile';
const API_URL = process.env.GOFILE_API_URL || 'https://api.gofile.io';
const ROOT_FOLDER_ID = process.env.GOFILE_ROOT_FOLDER_ID;

// Folder hierarchy to create
const FOLDER_STRUCTURE = {
  'RESOURCES/LEARNING_MATERIALS': null,
  'RESOURCES/TRAINING_GUIDES': null,
  'RESOURCES/EDUCATIONAL_DOCUMENTS': null,
  'RESOURCES/PRESENTATIONS': null,
  'RESOURCES/VIDEOS': null,
  'RESOURCES/AUDIO': null,
  'RESOURCES/OTHER_RESOURCES': null,
  'NEWS_AND_EVENTS/NEWS_IMAGES': null,
  'NEWS_AND_EVENTS/EVENT_IMAGES': null,
  'NEWS_AND_EVENTS/VIDEOS': null,
  'NEWS_AND_EVENTS/DOCUMENTS': null,
  'NEWS_AND_EVENTS/OTHER_MEDIA': null,
  'CO_FOUNDERS/PROFILE_PHOTOS': null,
  'CO_FOUNDERS/GALLERIES': null,
  'CO_FOUNDERS/DOCUMENTS': null,
  'HERO_BACKGROUNDS': null,
  'PROGRAMS': null,
  'PROJECTS': null,
  'ORGANIZATIONAL_PUBLICATIONS': null,
};

function getErrorCode(response) {
  return response?.status || response?.error?.code || 'unknown_error';
}

async function ensureFolder(pathString, parentFolderId) {
  // Check DB cache first
  const cached = await prisma.storage_folders.findUnique({ where: { path: pathString } });
  if (cached) return cached.gofile_folder_id;

  // Create folder in Gofile
  const res = await fetch(`${API_URL}/contents/createFolder`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${TOKEN}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      parentFolderId: parentFolderId || ROOT_FOLDER_ID,
      folderName: pathString.split('/').pop(),
    }),
  });

  const data = await res.json();

  if (data.status !== 'ok') {
    throw new Error(`Gofile folder creation failed: ${getErrorCode(data)}`);
  }

  // Save to DB
  await prisma.storage_folders.upsert({
    where: { path: pathString },
    update: { gofile_folder_id: data.data.id },
    create: {
      path: pathString,
      gofile_folder_id: data.data.id,
      parent_path: pathString.includes('/') ? pathString.split('/').slice(0, -1).join('/') : null,
    },
  });

  return data.data.id;
}

async function bootstrapFolders() {
  if (!TOKEN || !ROOT_FOLDER_ID) {
    throw new Error('Gofile credentials missing in .env');
  }

  // Create top-level folders first
  const topLevel = ['RESOURCES', 'NEWS_AND_EVENTS', 'CO_FOUNDERS', 'HERO_BACKGROUNDS', 'PROGRAMS', 'PROJECTS', 'ORGANIZATIONAL_PUBLICATIONS'];
  const ids = {};

  for (const tl of topLevel) {
    try {
      ids[tl] = await ensureFolder(tl, ROOT_FOLDER_ID);
    } catch (err) {
      console.error('folder_create_error', { tl, msg: err.message });
    }
  }

  // Create subfolders
  for (const folderPath of Object.keys(FOLDER_STRUCTURE)) {
    const parts = folderPath.split('/');
    const parentPath = parts.slice(0, -1).join('/');
    const parentId = parts.length > 1 ? ids[parentPath] : ROOT_FOLDER_ID;
    try {
      await ensureFolder(folderPath, parentId);
    } catch (err) {
      console.error('subfolder_create_error', { folderPath, msg: err.message });
    }
  }
}

async function uploadFile({ filePath, originalName, mimeType, folderCategory, retries = 0 }) {
  if (!TOKEN) throw new Error('GOFILE_API_TOKEN not configured');

  const folderPath = FOLDER_STRUCTURE[folderCategory] !== undefined ? folderCategory : 'RESOURCES/OTHER_RESOURCES';
  let folderId;
  try {
    folderId = await ensureFolder(folderPath, null);
  } catch {
    folderId = ROOT_FOLDER_ID;
  }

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

  if (data.status !== 'ok') {
    const code = getErrorCode(data);
    if (code === 'error-rateLimit' && retries < 3) {
      await new Promise((r) => setTimeout(r, 2000 * (retries + 1)));
      return uploadFile({ filePath, originalName, mimeType, folderCategory, retries: retries + 1 });
    }
    throw new Error(`Gofile upload failed: ${code}`);
  }

  return {
    fileId: data.data.id,
    fileName: data.data.name,
    downloadPage: data.data.downloadPage,
    shareCode: data.data.code,
    folderId: data.data.parentFolder,
    size: data.data.size,
    mimeType: data.data.mimetype,
  };
}

async function uploadAndSaveMetadata({
  file,
  category,
  userId,
  visibility = 'PUBLIC',
  relatedEntityType = null,
  relatedEntityId = null,
}) {
  // Validate
  const maxSize = 20 * 1024 * 1024;
  if (file.size > maxSize) throw new Error('File exceeds 20MB limit');

  const ext = path.extname(file.originalname).toLowerCase();
  const allowedExts = ['.pdf', '.doc', '.docx', '.xls', '.xlsx', '.ppt', '.pptx',
    '.jpg', '.jpeg', '.png', '.webp', '.gif', '.mp4', '.webm', '.mp3', '.wav'];
  if (!allowedExts.includes(ext)) throw new Error(`File type ${ext} not allowed`);

  let result;
  try {
    result = await uploadFile({
      filePath: file.path,
      originalName: file.originalname,
      mimeType: file.mimetype,
      folderCategory: category,
    });
  } finally {
    try { fs.unlinkSync(file.path); } catch {}
  }

  // Save metadata
  const uploaded = await prisma.uploaded_files.create({
    data: {
      original_name: file.originalname,
      mime_type: file.mimetype,
      file_extension: ext,
      file_size: BigInt(file.size),
      gofile_file_id: result.fileId,
      gofile_folder_id: result.folderId,
      download_page: result.downloadPage,
      share_code: result.shareCode,
      category,
      visibility,
      related_entity_type: relatedEntityType,
      related_entity_id: relatedEntityId,
      uploaded_by: userId,
    },
  });

  return uploaded;
}

async function checkStatus() {
  if (!TOKEN) return { ok: false, reason: 'No token configured' };
  try {
    const res = await fetch(`${API_URL}/getContent?contentId=${ROOT_FOLDER_ID}`, {
      headers: { Authorization: `Bearer ${TOKEN}` },
    });
    const data = await res.json();
    return { ok: data.status === 'ok', data: data.data };
  } catch (err) {
    return { ok: false, reason: err.message };
  }
}

export const gofile = {
  bootstrapFolders,
  uploadFile,
  uploadAndSaveMetadata,
  checkStatus,
};

export default gofile;