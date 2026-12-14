import * as service from './resources.service.js';

export async function listPublic(req, res, next) {
  try {
    const data = await service.listPublicResources(req.query);
    res.json(data);
  } catch (err) { next(err); }
}

export async function getPublicBySlug(req, res, next) {
  try {
    const data = await service.getPublicResourceBySlug(req.params.slug);
    if (!data) return res.status(404).json({ error: 'Resource not found' });
    res.json(data);
  } catch (err) { next(err); }
}

export async function listAdmin(req, res, next) {
  try {
    const data = await service.listAllResources();
    res.json(data);
  } catch (err) { next(err); }
}

export async function create(req, res, next) {
  try {
    const data = await service.createResource(req.body, req.user.id);
    res.status(201).json(data);
  } catch (err) { next(err); }
}

export async function update(req, res, next) {
  try {
    const data = await service.updateResource(req.params.id, req.body);
    res.json(data);
  } catch (err) { next(err); }
}

export async function remove(req, res, next) {
  try {
    await service.deleteResource(req.params.id);
    res.status(204).send();
  } catch (err) { next(err); }
}

export async function addSubtitle(req, res, next) {
  try {
    const data = await service.addSubtitle(req.params.id, req.body);
    res.status(201).json(data);
  } catch (err) { next(err); }
}

export async function updateSubtitle(req, res, next) {
  try {
    const data = await service.updateSubtitle(req.params.subtitleId, req.body);
    res.json(data);
  } catch (err) { next(err); }
}

export async function deleteSubtitle(req, res, next) {
  try {
    await service.deleteSubtitle(req.params.subtitleId);
    res.status(204).send();
  } catch (err) { next(err); }
}