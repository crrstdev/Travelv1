import crypto from 'node:crypto';
import type { AppDatabase } from './db.ts';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;

export function sanitizeText(value: unknown, maxLength: number): string {
  if (typeof value !== 'string') return '';
  return value.replace(/\0/g, '').trim().slice(0, maxLength);
}

export function normalizeEmail(value: unknown): string {
  return sanitizeText(value, 120).toLowerCase();
}

export function normalizePhoneDigits(value: unknown): string {
  if (typeof value !== 'string') return '';
  const digits = value.replace(/\D/g, '');
  if (digits.startsWith('0')) {
    return `62${digits.slice(1)}`;
  }
  if (digits.startsWith('62')) {
    return digits;
  }
  if (digits.startsWith('8')) {
    return `62${digits}`;
  }
  return digits;
}

export function isValidEmail(email: string): boolean {
  return EMAIL_RE.test(email) && email.length <= 120;
}

export function isValidPhone(normalizedDigits: string): boolean {
  return /^628\d{7,12}$/.test(normalizedDigits);
}

export function validatePasswordStrength(password: unknown): {
  valid: boolean;
  error?: string;
} {
  if (typeof password !== 'string') {
    return { valid: false, error: 'Kata sandi wajib berupa teks.' };
  }
  if (password.length < 8 || password.length > 72) {
    return { valid: false, error: 'Kata sandi harus 8 hingga 72 karakter.' };
  }
  if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) {
    return {
      valid: false,
      error: 'Kata sandi harus mengandung kombinasi huruf dan angka.',
    };
  }
  return { valid: true };
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `scrypt:${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 3 || parts[0] !== 'scrypt') return false;
  const [, salt, originalHex] = parts;
  if (!salt || !originalHex) return false;
  try {
    const derived = crypto.scryptSync(password, salt, 64);
    const original = Buffer.from(originalHex, 'hex');
    if (derived.length !== original.length) return false;
    return crypto.timingSafeEqual(derived, original);
  } catch {
    return false;
  }
}

export function signSessionToken(rawSecret: string): {
  token: string;
  tokenHash: string;
} {
  const nonce = crypto.randomBytes(32).toString('hex');
  const sig = crypto.createHmac('sha256', rawSecret).update(nonce).digest('hex');
  const token = `${nonce}.${sig}`;
  const tokenHash = hashToken(token);
  return { token, tokenHash };
}

export function verifySignedTokenFormat(token: string, rawSecret: string): boolean {
  if (typeof token !== 'string') return false;
  const dotIdx = token.indexOf('.');
  if (dotIdx <= 0) return false;
  const nonce = token.slice(0, dotIdx);
  const sig = token.slice(dotIdx + 1);
  if (!/^[a-f0-9]{64}$/.test(nonce) || !/^[a-f0-9]{64}$/.test(sig)) {
    return false;
  }
  const expectedSig = crypto
    .createHmac('sha256', rawSecret)
    .update(nonce)
    .digest('hex');
  const sigBuf = Buffer.from(sig, 'hex');
  const expectedBuf = Buffer.from(expectedSig, 'hex');
  if (sigBuf.length !== expectedBuf.length) return false;
  return crypto.timingSafeEqual(sigBuf, expectedBuf);
}

export function hashToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}

export interface RateLimitPolicy {
  maxAttempts: number;
  windowMs: number;
  baseCooldownMs: number;
  maxCooldownMs: number;
}

export const LOGIN_ACCOUNT_POLICY: RateLimitPolicy = {
  maxAttempts: 5,
  windowMs: 15 * 60 * 1000,
  baseCooldownMs: 60 * 1000,
  maxCooldownMs: 5 * 60 * 1000,
};

export const LOGIN_IP_POLICY: RateLimitPolicy = {
  maxAttempts: 15,
  windowMs: 15 * 60 * 1000,
  baseCooldownMs: 60 * 1000,
  maxCooldownMs: 5 * 60 * 1000,
};

export const REGISTER_IP_POLICY: RateLimitPolicy = {
  maxAttempts: 5,
  windowMs: 15 * 60 * 1000,
  baseCooldownMs: 60 * 1000,
  maxCooldownMs: 5 * 60 * 1000,
};

export const BOOKING_IP_POLICY: RateLimitPolicy = {
  maxAttempts: 10,
  windowMs: 10 * 60 * 1000,
  baseCooldownMs: 60 * 1000,
  maxCooldownMs: 3 * 60 * 1000,
};

interface RateLimitRow {
  rate_key: string;
  attempts: number;
  window_start: number;
  locked_until: number;
  lockout_count: number;
  updated_at: number;
}

export interface RateLimitStatus {
  allowed: boolean;
  retryAfterSeconds: number;
  lockedUntil: number;
  remainingAttempts: number;
}

export function checkRateLimitStatus(
  db: AppDatabase,
  rateKey: string,
  policy: RateLimitPolicy,
  now = Date.now(),
): RateLimitStatus {
  const row = db
    .prepare(
      'SELECT rate_key, attempts, window_start, locked_until, lockout_count, updated_at FROM auth_rate_limits WHERE rate_key = ?',
    )
    .get(rateKey) as RateLimitRow | undefined;

  if (!row) {
    return {
      allowed: true,
      retryAfterSeconds: 0,
      lockedUntil: 0,
      remainingAttempts: policy.maxAttempts,
    };
  }

  if (row.locked_until > now) {
    return {
      allowed: false,
      retryAfterSeconds: Math.max(1, Math.ceil((row.locked_until - now) / 1000)),
      lockedUntil: row.locked_until,
      remainingAttempts: 0,
    };
  }

  if (now - row.window_start > policy.windowMs) {
    return {
      allowed: true,
      retryAfterSeconds: 0,
      lockedUntil: 0,
      remainingAttempts: policy.maxAttempts,
    };
  }

  const remaining = Math.max(0, policy.maxAttempts - row.attempts);
  return {
    allowed: true,
    retryAfterSeconds: 0,
    lockedUntil: 0,
    remainingAttempts: remaining,
  };
}

export function recordRateLimitHit(
  db: AppDatabase,
  rateKey: string,
  policy: RateLimitPolicy,
  now = Date.now(),
): RateLimitStatus {
  const row = db
    .prepare(
      'SELECT rate_key, attempts, window_start, locked_until, lockout_count, updated_at FROM auth_rate_limits WHERE rate_key = ?',
    )
    .get(rateKey) as RateLimitRow | undefined;

  if (!row) {
    const attempts = 1;
    const locked = attempts >= policy.maxAttempts;
    const lockedUntil = locked ? now + policy.baseCooldownMs : 0;
    const lockoutCount = locked ? 1 : 0;

    db.prepare(
      `INSERT INTO auth_rate_limits (rate_key, attempts, window_start, locked_until, lockout_count, updated_at)
       VALUES (?, ?, ?, ?, ?, ?)`,
    ).run(rateKey, attempts, now, lockedUntil, lockoutCount, now);

    return {
      allowed: !locked,
      retryAfterSeconds: locked ? Math.ceil(policy.baseCooldownMs / 1000) : 0,
      lockedUntil,
      remainingAttempts: Math.max(0, policy.maxAttempts - attempts),
    };
  }

  if (row.locked_until > now) {
    return {
      allowed: false,
      retryAfterSeconds: Math.max(1, Math.ceil((row.locked_until - now) / 1000)),
      lockedUntil: row.locked_until,
      remainingAttempts: 0,
    };
  }

  const windowExpired = now - row.window_start > policy.windowMs;
  const previousLockoutExpired = row.locked_until > 0 && row.locked_until <= now;
  const nextAttempts = windowExpired || previousLockoutExpired ? 1 : row.attempts + 1;
  const nextWindowStart = windowExpired || previousLockoutExpired ? now : row.window_start;
  const nextBaseLockouts = windowExpired ? 0 : row.lockout_count;

  if (nextAttempts >= policy.maxAttempts) {
    const nextLockoutCount = nextBaseLockouts + 1;
    const multiplier = Math.pow(2, Math.min(nextLockoutCount - 1, 3));
    const cooldownMs = Math.min(policy.baseCooldownMs * multiplier, policy.maxCooldownMs);
    const lockedUntil = now + cooldownMs;

    db.prepare(
      `UPDATE auth_rate_limits
       SET attempts = ?, window_start = ?, locked_until = ?, lockout_count = ?, updated_at = ?
       WHERE rate_key = ?`,
    ).run(nextAttempts, nextWindowStart, lockedUntil, nextLockoutCount, now, rateKey);

    return {
      allowed: false,
      retryAfterSeconds: Math.ceil(cooldownMs / 1000),
      lockedUntil,
      remainingAttempts: 0,
    };
  }

  db.prepare(
    `UPDATE auth_rate_limits
     SET attempts = ?, window_start = ?, locked_until = 0, lockout_count = ?, updated_at = ?
     WHERE rate_key = ?`,
  ).run(nextAttempts, nextWindowStart, nextBaseLockouts, now, rateKey);

  return {
    allowed: true,
    retryAfterSeconds: 0,
    lockedUntil: 0,
    remainingAttempts: Math.max(0, policy.maxAttempts - nextAttempts),
  };
}

export function clearRateLimit(db: AppDatabase, rateKey: string): void {
  db.prepare('DELETE FROM auth_rate_limits WHERE rate_key = ?').run(rateKey);
}

export function logAuthAttempt(
  db: AppDatabase,
  params: {
    attemptType: 'register' | 'login';
    identifier: string;
    ipAddress: string;
    success: boolean;
    statusReason: string;
  },
): void {
  db.prepare(
    `INSERT INTO auth_attempt_logs (attempt_type, identifier, ip_address, success, status_reason, created_at)
     VALUES (?, ?, ?, ?, ?, ?)`,
  ).run(
    params.attemptType,
    sanitizeText(params.identifier, 120),
    sanitizeText(params.ipAddress, 64),
    params.success ? 1 : 0,
    sanitizeText(params.statusReason, 64),
    new Date().toISOString(),
  );
}

export function isValidTime24h(timeStr: unknown): timeStr is string {
  return typeof timeStr === 'string' && TIME_RE.test(timeStr);
}
