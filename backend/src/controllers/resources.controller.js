import * as service from '../services/resources.service.js';
import * as storage from '../modules/storage/storage.service.js';

export async function listPublic(req, res, next) {
  try {
    const data = await service.listPublic({
      category: req.query.category,
      language: req.query.lang,
      search: req.query.search,
      limit: parseInt(req.query.limit) || 20,
      offset: parseInt(req.query.offset) || 0,
    });
    res.json(data);
  } catch (err) { next(err); }
}

export async function getPublicBySlug(req, res, next) {
  try {
    const resource = await service.getPublicBySlug(req.params.slug);
    if (!resource) return res.status(404).json({ error: 'Resource not found' });
    res.json(resource);
  } catch (err) { next(err); }
}

export async function listAdmin(req, res, next) {
  try {
    const data = await service.listAdmin(req.query);
    res.json(data);
  } catch (err) { next(err); }
}

export async function getById(req, res, next) {
  try {
    const data = await service.getById(req.params.id);
    if (!data) return res.status(404).json({ error: 'Not found' });
    res.json(data);
  } catch (err) { next(err); }
}

export async function create(req, res, next) {
  try {
    const data = await service.create(req.body, req.user.id);
    res.status(201).json(data);
  } catch (err) { next(err); }
}

export async function update(req, res, next) {
  try {
    const data = await service.update(req.params.id, req.body);
    res.json(data);
  } catch (err) { next(err); }
}

export async function remove(req, res, next) {
  try {
    await service.remove(req.params.id);
    res.status(204).send();
  } catch (err) { next(err); }
}

export async function uploadAttachment(req, res, next) {
  try {
    if (!req.file) return res.status(400).json({ error: 'No file uploaded' });

    const { resourceId } = req.params;

    const attachment = await storage.uploadResourceFile({
      file: req.file,
      category: req.body.category || 'RESOURCES',
      userId: req.user.id,
      resourceId,
      fileTitle: req.body.fileTitle || req.file.originalname,
      fileDescription: req.body.fileDescription || null,
      visibility: req.body.visibility || 'PUBLIC',
    });

    res.status(201).json(attachment);
  } catch (err) { next(err); }
}

export async function removeAttachment(req, res, next) {
  try {
    await service.removeAttachment(req.params.attachmentId);
    res.status(204).send();
  } catch (err) { next(err); }
}