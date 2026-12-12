import { prisma } from '../config/prisma.js';
import { ApiError } from '../utils/apiError.js';
import { validateSocialUrl } from '../utils/validateUrl.js';
import { SOCIAL_PLATFORMS } from '../config/constants.js';

export async function list(req, res, next) {
  try {
    const links = await prisma.socialMediaLink.findMany({
      orderBy: [{ displayOrder: 'asc' }, { createdAt: 'asc' }],
    });
    res.json(links);
  } catch (err) { next(err); }
}

export async function create(req, res, next) {
  try {
    const { platformName, profileUrl, iconName, displayOrder, isActive } = req.body;
    if (!SOCIAL_PLATFORMS.includes(platformName)) {
      throw ApiError.unprocessable('Unsupported platform', { allowed: SOCIAL_PLATFORMS });
    }
    const cleanUrl = validateSocialUrl(platformName, profileUrl);
    if (!/^[a-z0-9-]+$/.test(iconName || '')) {
      throw ApiError.unprocessable('Icon name must be lowercase letters, numbers, and hyphens');
    }
    const link = await prisma.socialMediaLink.create({
      data: {
        platformName,
        profileUrl: cleanUrl,
        iconName,
        displayOrder: displayOrder ?? 0,
        isActive: isActive ?? true,
        createdById: req.user.id,
      },
    });
    res.status(201).json(link);
  } catch (err) { next(err); }
}

export async function update(req, res, next) {
  try {
    const { id } = req.params;
    const { platformName, profileUrl, iconName, displayOrder, isActive } = req.body;
    const data = {};
    if (platformName !== undefined) {
      if (!SOCIAL_PLATFORMS.includes(platformName)) {
        throw ApiError.unprocessable('Unsupported platform');
      }
      data.platformName = platformName;
    }
    if (profileUrl !== undefined) {
      if (!platformName) {
        // Need platform to validate the URL — load current row
        const current = await prisma.socialMediaLink.findUnique({ where: { id } });
        if (!current) throw ApiError.notFound();
        data.profileUrl = validateSocialUrl(current.platformName, profileUrl);
      } else {
        data.profileUrl = validateSocialUrl(platformName, profileUrl);
      }
    }
    if (iconName !== undefined) {
      if (!/^[a-z0-9-]+$/.test(iconName)) {
        throw ApiError.unprocessable('Invalid icon name');
      }
      data.iconName = iconName;
    }
    if (displayOrder !== undefined) data.displayOrder = displayOrder;
    if (isActive !== undefined) data.isActive = isActive;

    const link = await prisma.socialMediaLink.update({ where: { id }, data });
    res.json(link);
  } catch (err) { next(err); }
}

export async function remove(req, res, next) {
  try {
    await prisma.socialMediaLink.delete({ where: { id: req.params.id } });
    res.status(204).send();
  } catch (err) { next(err); }
}

export async function reorder(req, res, next) {
  try {
    const { order } = req.body;
    if (!Array.isArray(order) || order.length === 0) {
      throw ApiError.unprocessable('order must be a non-empty array of UUIDs');
    }
    await prisma.$transaction(
      order.map((id, idx) =>
        prisma.socialMediaLink.update({
          where: { id },
          data: { displayOrder: idx + 1 },
        })
      )
    );
    const links = await prisma.socialMediaLink.findMany({
      orderBy: [{ displayOrder: 'asc' }],
    });
    res.json(links);
  } catch (err) { next(err); }
}