import * as service from './geographic.service.js';

export async function getProvinces(req, res, next) {
  try {
    const data = await service.getRootProvinces();
    res.json(data);
  } catch (err) { next(err); }
}

export async function getChildren(req, res, next) {
  try {
    const { type, id } = req.params;
    const data = await service.getChildren(type, id);
    res.json(data);
  } catch (err) { next(err); }
}

export async function reverse(req, res, next) {
  try {
    const { lat, lng, lang } = req.query;
    if (!lat || !lng) return res.status(400).json({ error: 'lat and lng required' });
    const data = await service.reverseLookup(lat, lng, lang || 'en');
    res.json(data);
  } catch (err) { next(err); }
}

export async function search(req, res, next) {
  try {
    const { q, lang } = req.query;
    if (!q) return res.status(400).json({ error: 'q required' });
    const data = await service.searchLocation(q, lang || 'en');
    res.json(data);
  } catch (err) { next(err); }
}

export async function syncProvinces(req, res, next) {
  try {
    const result = await service.syncProvinces();
    res.json(result);
  } catch (err) { next(err); }
}

export async function getSyncLogs(req, res, next) {
  try {
    const logs = await service.getSyncLogs();
    res.json(logs);
  } catch (err) { next(err); }
}