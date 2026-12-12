// Password hashing wrapper. Uses bcryptjs (pure JS, no native build).
// The DB stores a bcrypt hash created by Postgres `crypt()` with `bf` salt,
// which is byte-compatible with bcryptjs. We verify both directions work.

import bcrypt from 'bcryptjs';
import { env } from '../config/env.js';

export async function hashPassword(plain) {
  return bcrypt.hash(plain, env.BCRYPT_ROUNDS);
}

export async function verifyPassword(plain, hash) {
  if (!hash) return false;
  try {
    return await bcrypt.compare(plain, hash);
  } catch {
    return false;
  }
}