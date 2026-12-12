// Authentication middleware. Populates req.user with the verified JWT payload.
// Does NOT check permissions — that's requirePermission's job.
// Does NOT check account status from DB — that's a separate check (below),
// because a deactivated user's JWT is still technically valid until expiry.

import { verifyAccessToken } from '../utils/jwt.js';
import { ApiError } from '../utils/apiError.js';
import { prisma } from '../config/prisma.js';

export async function authenticate(req, _res, next) {
  try {
    const header = req.headers.authorization || '';
    if (!header.startsWith('Bearer ')) {
      throw ApiError.unauthorized('Missing or malformed Authorization header');
    }
    const token = header.slice(7).trim();
    if (!token) throw ApiError.unauthorized('Missing token');

    const payload = verifyAccessToken(token);

    // Re-check DB for account status (JWT could be from before a deactivation)
    const user = await prisma.user.findUnique({
      where: { id: payload.sub },
      select: { id: true, email: true, fullName: true, isActive: true, lockedUntil: true },
    });
    if (!user) throw ApiError.unauthorized('Account not found');
    if (!user.isActive) throw ApiError.forbidden('Account is deactivated');
    if (user.lockedUntil && new Date(user.lockedUntil) > new Date()) {
      throw ApiError.locked('Account is temporarily locked');
    }

    req.user = {
      id: user.id,
      email: user.email,
      fullName: user.fullName,
      roles: payload.roles || [],
      permissions: payload.permissions || [],
    };
    next();
  } catch (err) {
    next(err);
  }
}

// Optional auth — for public endpoints that behave differently if logged in
// (e.g., "featured articles for admins include unpublished"). No error if absent.
export async function optionalAuth(req, _res, next) {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) return next();
  try {
    await authenticate(req, _res, () => {});
    next();
  } catch {
    next(); // ignore failures
  }
}