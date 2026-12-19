// JWT helpers. Access and refresh use DIFFERENT secrets — if one leaks, the
// other is still safe. Refresh tokens carry a `jti` so we can revoke them.

import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import { env } from '../config/env.js';
import { ApiError } from './apiError.js';

export function signAccessToken({ userId, roles, permissions }) {
  return jwt.sign(
    { sub: userId, roles, permissions, typ: 'access' },
    env.JWT_ACCESS_SECRET,
    { expiresIn: env.JWT_ACCESS_EXPIRES_IN, issuer: 'YTGI', audience: 'YTGI-api' }
  );
}

export function signRefreshToken({ userId }) {
  const jti = crypto.randomBytes(24).toString('hex');
  const token = jwt.sign(
    { sub: userId, jti, typ: 'refresh' },
    env.JWT_REFRESH_SECRET,
    { expiresIn: env.JWT_REFRESH_EXPIRES_IN, issuer: 'YTGI', audience: 'YTGI-api' }
  );
  return { token, jti };
}

export function verifyAccessToken(token) {
  try {
    return jwt.verify(token, env.JWT_ACCESS_SECRET, {
      issuer: 'YTGI',
      audience: 'YTGI-api',
    });
  } catch {
    throw ApiError.unauthorized('Invalid or expired access token');
  }
}

export function verifyRefreshToken(token) {
  try {
    return jwt.verify(token, env.JWT_REFRESH_SECRET, {
      issuer: 'YTGI',
      audience: 'YTGI-api',
    });
  } catch {
    throw ApiError.unauthorized('Invalid or expired refresh token');
  }
}