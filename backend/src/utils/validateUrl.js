import {
  SOCIAL_PLATFORM_HOSTS,
  SOCIAL_URL_SHORTENERS,
} from '../config/constants.js';
import { ApiError } from './apiError.js';

// Validates a social media URL against its platform's allowlist.
// Rejects: non-HTTPS, invalid URLs, shorteners, hosts not in allowlist.
// Returns the normalized URL string.
export function validateSocialUrl(platform, url) {
  if (!url || typeof url !== 'string') {
    throw ApiError.unprocessable('URL is required');
  }
  if (!/^https:\/\//i.test(url)) {
    throw ApiError.unprocessable('URL must start with https://');
  }
  if (url.length > 2048) {
    throw ApiError.unprocessable('URL exceeds 2048 characters');
  }

  let parsed;
  try {
    parsed = new URL(url);
  } catch {
    throw ApiError.unprocessable('URL is not a valid absolute URL');
  }

  const host = parsed.hostname.toLowerCase();

  // Reject shorteners (even for `Other`)
  if (SOCIAL_URL_SHORTENERS.some((s) => host === s || host.endsWith(`.${s}`))) {
    throw ApiError.unprocessable('URL shorteners are not allowed — paste the full destination URL');
  }

  const allowed = SOCIAL_PLATFORM_HOSTS[platform];
  if (!allowed) {
    throw ApiError.unprocessable(`Unsupported platform: ${platform}`);
  }
  if (allowed.includes('*')) {
    return parsed.toString(); // `Other` — any host, but still HTTPS
  }
  const ok = allowed.some((domain) => host === domain || host.endsWith(`.${domain}`));
  if (!ok) {
    throw ApiError.unprocessable(
      `URL host "${host}" is not an official ${platform} domain. ` +
      `Allowed: ${allowed.join(', ')}`
    );
  }
  return parsed.toString();
}