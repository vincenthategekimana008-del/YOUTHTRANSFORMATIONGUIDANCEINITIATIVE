// Permission gate. Usage:
//   router.get('/', authenticate, requirePermission('social_media.view'), handler)
// The permissions array comes from the JWT — populated at login time from the DB.
// This is fast (no DB hit) but has a tradeoff: if an admin revokes a permission,
// the user keeps it until their access token expires (15m by default).
// That 15m window is an accepted design choice — short-lived tokens limit it.

import { ApiError } from '../utils/apiError.js';

export function requirePermission(...requiredPermissions) {
  return (req, _res, next) => {
    if (!req.user) {
      return next(ApiError.unauthorized());
    }
    const userPerms = new Set(req.user.permissions || []);
    const hasAll = requiredPermissions.every((p) => userPerms.has(p));
    if (!hasAll) {
      return next(ApiError.forbidden());
    }
    next();
  };
}

// For "any one of these permissions" — e.g. a route reachable by either
// COUNSELLOR or SAFEGUARDING_OFFICER without needing both.
export function requireAnyPermission(...anyOf) {
  return (req, _res, next) => {
    if (!req.user) return next(ApiError.unauthorized());
    const userPerms = new Set(req.user.permissions || []);
    if (!anyOf.some((p) => userPerms.has(p))) {
      return next(ApiError.forbidden());
    }
    next();
  };
}

// For "any of these roles" — used sparingly, preferred is permission-based.
export function requireRole(...roles) {
  return (req, _res, next) => {
    if (!req.user) return next(ApiError.unauthorized());
    const userRoles = new Set(req.user.roles || []);
    if (!roles.some((r) => userRoles.has(r))) {
      return next(ApiError.forbidden());
    }
    next();
  };
}