import { PrismaClient } from '@prisma/client';
import fs from 'fs';
import gofile from './gofile.client.js';

const prisma = new PrismaClient();

const FOLDER_MAP = {
  'RESOURCES': process.env.GOFILE_FOLDER_RESOURCES,
  'HERO_BACKGROUNDS': process.env.GOFILE_FOLDER_HERO,
  'NEWS_AND_STORIES': process.env.GOFILE_FOLDER_NEWS,
  'PROGRAMS': process.env.GOFILE_FOLDER_PROGRAMS,
  'PROJECTS': process.env.GOFILE_FOLDER_PROJECTS,
  'CERTIFICATES': process.env.GOFILE_FOLDER_CERTIFICATES,
  // Co-founder portraits use the configured Gofile root folder (no extra env var).
  'CO_FOUNDERS': process.env.GOFILE_ROOT_FOLDER_ID,
};

// Resolve or create a Gofile folder for a given category
async function resolveFolder(category) {
  const folderId = FOLDER_MAP[category];
  if (!folderId) return null;

  const cached = await prisma.gofile_folders.findUnique({ where: { path: category } });
  if (cached) return cached.gofile_folder_id;

  // Store the folder mapping
  await prisma.gofile_folders.create({
    data: {
      path: category,
      gofile_folder_id: folderId,
    },
  });

  return folderId;
}

// Upload a single file to Gofile + save metadata
export async function uploadResourceFile({
  file,          // multer file object
  category,      // RESOURCES, NEWS_AND_STORIES, etc.
  userId,
  resourceId = null,
  subtitleId = null,
  fileTitle,
  fileDescription = null,
  visibility = 'PUBLIC',
}) {
  if (!file) throw new Error('No file provided');

  // Validate size (10MB default)
  if (file.size > 10 * 1024 * 1024) {
    throw new Error('File exceeds 10MB limit');
  }

  const folderId = await resolveFolder(category);

  try {
    const gofileData = await gofile.uploadFile(
      file.path,
      file.originalname,
      file.mimetype,
      folderId
    );

    const attachment = await prisma.resource_attachments.create({
      data: {
        resource_id: resourceId,
        subtitle_id: subtitleId,
        file_title: fileTitle || file.originalname,
        file_description: fileDescription,
        file_type: getFileType(file.mimetype, file.originalname),
        file_size: BigInt(file.size),
        mime_type: file.mimetype,
        storage_provider: 'gofile',
        gofile_file_id: gofileData.fileId,
        gofile_page_url: gofileData.downloadPage,
        visibility,
        uploaded_by: userId,
      },
    });

    // Return a directly embeddable URL for PNG/JPG/WEBP/GIF portraits when
    // Gofile provides one; otherwise fall back to the share page URL.
    const directUrl =
      gofileData.directLink || (await gofile.getDirectLink(gofileData.id)) || null;

    return { ...attachment, imageUrl: directUrl };
  } finally {
    // Clean up temp file
    try { fs.unlinkSync(file.path); } catch {}
  }
}

function getFileType(mime, name) {
  if (mime.includes('pdf') || name.toLowerCase().endsWith('.pdf')) return 'PDF';
  if (mime.includes('word') || name.endsWith('.docx') || name.endsWith('.doc')) return 'DOCX';
  if (mime.includes('presentation') || name.endsWith('.pptx')) return 'PPTX';
  if (mime.includes('sheet') || name.endsWith('.xlsx')) return 'XLSX';
  if (mime.startsWith('image/')) return 'IMAGE';
  if (mime.startsWith('video/')) return 'VIDEO';
  return 'OTHER';
}

// Delete file metadata (Gofile deletion requires API support — for now we just
// mark visibility as HIDDEN if gofile deletion unavailable)
export async function deleteAttachment(id, userId) {
  const attachment = await prisma.resource_attachments.findUnique({ where: { id } });
  if (!attachment) throw new Error('Attachment not found');

  await prisma.resource_attachments.update({
    where: { id },
    data: { visibility: 'HIDDEN' },
  });

  return { success: true };
}