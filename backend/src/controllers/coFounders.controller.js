import * as service from '../services/coFounders.service.js';

// ─────────────────────────────────────────────────────────────
// PUBLIC
// ─────────────────────────────────────────────────────────────

export async function listPublic(req, res, next) {
  try {
    const data = await service.listPublic(req.query);
    res.json(data);
  } catch (err) { next(err); }
}

export async function getPublicBySlug(req, res, next) {
  try {
    const data = await service.getPublicBySlug(req.params.slug);
    if (!data) return res.status(404).json({ error: 'Co-founder not found' });
    res.json(data);
  } catch (err) { next(err); }
}

// ─────────────────────────────────────────────────────────────
// ADMIN
// ─────────────────────────────────────────────────────────────

export async function listAdmin(req, res, next) {
  try {
    const data = await service.listAdmin();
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
    const data = await service.create(req.body);
    res.status(201).json(data);
  } catch (err) {
    console.error('cofounder_create_error', { msg: err.message, code: err.code });
    if (err.code === 'P2002') {
      return res.status(409).json({ error: 'A co-founder with this name already exists' });
    }
    if (err.code === 'P2003') {
      return res.status(400).json({ error: 'Referenced geographic location not found' });
    }
    return res.status(400).json({ error: err.message || 'Failed to create co-founder' });
  }
}

export async function update(req, res, next) {
  try {
    const data = await service.update(req.params.id, req.body);
    res.json(data);
  } catch (err) {
    console.error('cofounder_update_error', { msg: err.message, code: err.code });
    return res.status(400).json({ error: err.message || 'Failed to update' });
  }
}

export async function remove(req, res, next) {
  try {
    await service.remove(req.params.id);
    res.status(204).send();
  } catch (err) { next(err); }
}

// ─────────────────────────────────────────────────────────────
// NESTED
// ─────────────────────────────────────────────────────────────

export async function addEducation(req, res, next) {
  try {
    const data = await service.addEducation(req.params.id, req.body);
    res.status(201).json(data);
  } catch (err) {
    console.error('add_education_error', { msg: err.message, code: err.code });
    res.status(400).json({ error: err.message });
  }
}
export async function updateEducation(req, res, next) {
  try {
    const data = await service.updateEducation(req.params.childId, req.body);
    res.json(data);
  } catch (err) { next(err); }
}
export async function deleteEducation(req, res, next) {
  try {
    await service.deleteEducation(req.params.childId);
    res.status(204).send();
  } catch (err) { next(err); }
}

export async function addExperience(req, res, next) {
  try {
    const data = await service.addExperience(req.params.id, req.body);
    res.status(201).json(data);
  } catch (err) {
    console.error('add_experience_error', { msg: err.message, code: err.code });
    res.status(400).json({ error: err.message });
  }
}
export async function updateExperience(req, res, next) {
  try {
    const data = await service.updateExperience(req.params.childId, req.body);
    res.json(data);
  } catch (err) { next(err); }
}
export async function deleteExperience(req, res, next) {
  try {
    await service.deleteExperience(req.params.childId);
    res.status(204).send();
  } catch (err) { next(err); }
}

export async function addSkill(req, res, next) {
  try {
    const data = await service.addSkill(req.params.id, req.body);
    res.status(201).json(data);
  } catch (err) {
    console.error('add_skill_error', { msg: err.message });
    res.status(400).json({ error: err.message });
  }
}
export async function deleteSkill(req, res, next) {
  try {
    await service.deleteSkill(req.params.childId);
    res.status(204).send();
  } catch (err) { next(err); }
}

export async function addAchievement(req, res, next) {
  try {
    const data = await service.addAchievement(req.params.id, req.body);
    res.status(201).json(data);
  } catch (err) {
    console.error('add_achievement_error', { msg: err.message });
    res.status(400).json({ error: err.message });
  }
}
export async function deleteAchievement(req, res, next) {
  try {
    await service.deleteAchievement(req.params.childId);
    res.status(204).send();
  } catch (err) { next(err); }
}

export async function addGalleryItem(req, res, next) {
  try {
    const data = await service.addGalleryItem(req.params.id, req.body);
    res.status(201).json(data);
  } catch (err) {
    console.error('add_gallery_error', { msg: err.message });
    res.status(400).json({ error: err.message });
  }
}
export async function deleteGalleryItem(req, res, next) {
  try {
    await service.deleteGalleryItem(req.params.childId);
    res.status(204).send();
  } catch (err) { next(err); }
}

export async function addSocialLink(req, res, next) {
  try {
    const data = await service.addSocialLink(req.params.id, req.body);
    res.status(201).json(data);
  } catch (err) {
    console.error('add_social_error', { msg: err.message });
    res.status(400).json({ error: err.message });
  }
}
export async function updateSocialLink(req, res, next) {
  try {
    const data = await service.updateSocialLink(req.params.childId, req.body);
    res.json(data);
  } catch (err) { res.status(400).json({ error: err.message }); }
}
export async function deleteSocialLink(req, res, next) {
  try {
    await service.deleteSocialLink(req.params.childId);
    res.status(204).send();
  } catch (err) { next(err); }
}