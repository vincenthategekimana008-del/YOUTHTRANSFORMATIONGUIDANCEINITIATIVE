import * as service from './storage.service.js';

export async function upload(req, res, next) {
  try {
    if (!req.file) return res.status(400).json({ error: 'No file uploaded' });

    const attachment = await service.uploadResourceFile({
      file: req.file,
      category: req.body.category || 'RESOURCES',
      userId: req.user.id,
      resourceId: req.body.resourceId || null,
      subtitleId: req.body.subtitleId || null,
      fileTitle: req.body.fileTitle || req.file.originalname,
      fileDescription: req.body.fileDescription || null,
      visibility: req.body.visibility || 'PUBLIC',
    });

    res.status(201).json(attachment);
  } catch (err) { next(err); }
}

export async function remove(req, res, next) {
  try {
    await service.deleteAttachment(req.params.id, req.user.id);
    res.status(204).send();
  } catch (err) { next(err); }
}