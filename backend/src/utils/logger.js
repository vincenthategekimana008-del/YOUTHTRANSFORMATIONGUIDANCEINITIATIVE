// Minimal structured logger. No external deps — keeps install light.
// Uses JSON lines so logs can be shipped to any aggregator later without change.

import { env } from '../config/env.js';

const LEVELS = { error: 0, warn: 1, info: 2, debug: 3 };
const CURRENT_LEVEL = env.IS_PROD ? LEVELS.info : LEVELS.debug;

function emit(level, msg, meta = {}) {
  if (LEVELS[level] > CURRENT_LEVEL) return;
  const line = {
    ts: new Date().toISOString(),
    level,
    msg,
    ...meta,
  };
  // Print to stderr for error/warn, stdout for info/debug
  const out = level === 'error' || level === 'warn' ? console.error : console.log;
  out(JSON.stringify(line));
}

export const logger = {
  error: (msg, meta) => emit('error', msg, meta),
  warn: (msg, meta) => emit('warn', msg, meta),
  info: (msg, meta) => emit('info', msg, meta),
  debug: (msg, meta) => emit('debug', msg, meta),
};