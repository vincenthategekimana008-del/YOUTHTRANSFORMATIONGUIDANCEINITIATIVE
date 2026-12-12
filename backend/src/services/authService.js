// Authentication business logic. Controllers stay thin; this file is testable
// without Express.

import { prisma } from '../config/prisma.js';
import { verifyPassword, hashPassword } from '../utils/password.js';
import { signAccessToken, signRefreshToken, verifyRefreshToken } from '../utils/jwt.js';
import { ApiError } from '../utils/apiError.js';
import { logger } from '../utils/logger.js';
import crypto from 'crypto';

const MAX_FAILED_ATTEMPTS = 5;
const LOCKOUT_MINUTES = 15;

// Load the user's effective permissions by joining roles → role_permissions
// → permissions, plus per-user overrides.
async function loadUserAuthData(userId) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: {
      userRoles: {
        include: {
          role: {
            include: {
              rolePermissions: {
                include: { permission: true },
              },
            },
          },
        },
      },
      userPermissions: {
        include: { permission: true },
      },
    },
  });
  if (!user) return null;

  const roles = user.userRoles.map((ur) => ur.role.name);

  const permSet = new Set();
  for (const ur of user.userRoles) {
    for (const rp of ur.role.rolePermissions) {
      permSet.add(rp.permission.key);
    }
  }
  for (const up of user.userPermissions) {
    if (up.granted) permSet.add(up.permission.key);
    else permSet.delete(up.permission.key);
  }

  return { user, roles, permissions: Array.from(permSet) };
}

export async function login({ email, password, ipAddress, userAgent }) {
  const user = await prisma.user.findUnique({ where: { email: email.toLowerCase().trim() } });

  // Constant-ish time: always run bcrypt compare even if user is missing,
  // so response timing doesn't leak whether the email exists.
  const dummyHash = '$2a$10$invalidinvalidinvalidinvalidinvalidinvalidinvalidinvalidi';
  const hash = user?.passwordHash || dummyHash;
  const passwordOk = await verifyPassword(password, hash);

  if (!user || !passwordOk) {
    if (user) {
      const attempts = (user.failedLoginAttempts || 0) + 1;
      const updates = { failedLoginAttempts: attempts };
      if (attempts >= MAX_FAILED_ATTEMPTS) {
        updates.lockedUntil = new Date(Date.now() + LOCKOUT_MINUTES * 60 * 1000);
      }
      await prisma.user.update({ where: { id: user.id }, data: updates });
      logger.warn('login_failed', { email: user.email, attempts, ipAddress });
    } else {
      logger.warn('login_failed_unknown_email', { email, ipAddress });
    }
    throw ApiError.unauthorized('Invalid email or password');
  }

  if (!user.isActive) throw ApiError.forbidden('Account is deactivated');
  if (user.lockedUntil && new Date(user.lockedUntil) > new Date()) {
    throw ApiError.locked('Account is temporarily locked due to failed attempts');
  }

  // Successful login — reset counters
  await prisma.user.update({
    where: { id: user.id },
    data: { failedLoginAttempts: 0, lockedUntil: null, lastLoginAt: new Date() },
  });

  const { roles, permissions } = await loadUserAuthData(user.id);

  const accessToken = signAccessToken({ userId: user.id, roles, permissions });
  const { token: refreshToken, jti } = signRefreshToken({ userId: user.id });

  // Store refresh token hash (never the raw token)
  await prisma.refreshToken.create({
    data: {
      userId: user.id,
      tokenHash: hashRefreshToken(refreshToken),
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      userAgent,
      ipAddress,
    },
  });

  logger.info('login_success', { userId: user.id, email: user.email });

  return {
    user: {
      id: user.id,
      email: user.email,
      fullName: user.fullName,
      preferredLanguage: user.preferredLanguage,
      themeMode: user.themeMode,
      roles,
      permissions,
    },
    accessToken,
    refreshToken,
  };
}

export async function refresh({ refreshToken, ipAddress, userAgent }) {
  const payload = verifyRefreshToken(refreshToken);
  const tokenHash = hashRefreshToken(refreshToken);

  const stored = await prisma.refreshToken.findUnique({
    where: { tokenHash },
    include: { user: true },
  });

  if (!stored) throw ApiError.unauthorized('Refresh token revoked or invalid');
  if (stored.revokedAt) throw ApiError.unauthorized('Refresh token already used');
  if (stored.expiresAt < new Date()) throw ApiError.unauthorized('Refresh token expired');
  if (!stored.user.isActive) throw ApiError.forbidden('Account is deactivated');

  // Rotate: revoke old, issue new
  await prisma.refreshToken.update({
    where: { id: stored.id },
    data: { revokedAt: new Date() },
  });

  const { roles, permissions } = await loadUserAuthData(stored.user.id);

  const accessToken = signAccessToken({ userId: stored.user.id, roles, permissions });
  const { token: newRefresh } = signRefreshToken({ userId: stored.user.id });

  await prisma.refreshToken.create({
    data: {
      userId: stored.user.id,
      tokenHash: hashRefreshToken(newRefresh),
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      userAgent,
      ipAddress,
    },
  });

  logger.info('refresh_success', { userId: stored.user.id });
  return { accessToken, refreshToken: newRefresh };
}

export async function logout({ refreshToken }) {
  if (!refreshToken) return;
  const tokenHash = hashRefreshToken(refreshToken);
  await prisma.refreshToken.updateMany({
    where: { tokenHash, revokedAt: null },
    data: { revokedAt: new Date() },
  });
  logger.info('logout_success');
}

export async function getCurrentUser(userId) {
  const { user, roles, permissions } = await loadUserAuthData(userId);
  if (!user) throw ApiError.unauthorized();
  return {
    id: user.id,
    email: user.email,
    fullName: user.fullName,
    preferredLanguage: user.preferredLanguage,
    themeMode: user.themeMode,
    roles,
    permissions,
  };
}

function hashRefreshToken(token) {
  return crypto.createHash('sha256').update(token).digest('hex');
}