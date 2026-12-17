import crypto from 'node:crypto';
import type { NextFunction, Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { executeSql, queryOne } from './db.ts';

export type AdminRole = 'superadmin' | 'admin';

export interface AuthUserPayload {
  id: number;
  email: string;
  name: string;
  role: AdminRole;
}

export interface AuthenticatedRequest extends Request {
  adminUser?: AuthUserPayload;
}

let cachedFallbackSecret: string | null = null;

function getJwtSecret(): string {
  const configured = process.env.JWT_SECRET?.trim();
  if (configured && configured.length >= 16) {
    return configured;
  }
  if (!cachedFallbackSecret) {
    cachedFallbackSecret = crypto.randomBytes(32).toString('hex');
  }
  return cachedFallbackSecret;
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12);
}

export async function verifyPassword(
  password: string,
  hash: string,
): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export function signAdminToken(user: AuthUserPayload): string {
  return jwt.sign(
    {
      sub: String(user.id),
      email: user.email,
      name: user.name,
      role: user.role,
    },
    getJwtSecret(),
    { expiresIn: '8h' },
  );
}

export function verifyAdminToken(token: string): AuthUserPayload | null {
  try {
    const decoded = jwt.verify(token, getJwtSecret()) as jwt.JwtPayload;
    if (!decoded || !decoded.sub || !decoded.email || !decoded.role) {
      return null;
    }
    return {
      id: Number(decoded.sub),
      email: String(decoded.email),
      name: String(decoded.name || 'Admin'),
      role: decoded.role === 'superadmin' ? 'superadmin' : 'admin',
    };
  } catch {
    return null;
  }
}

export async function requireAdminAuth(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Sesi tidak valid. Silakan login terlebih dahulu.' });
    return;
  }
  const token = header.slice('Bearer '.length).trim();
  const payload = verifyAdminToken(token);
  if (!payload) {
    res.status(401).json({ error: 'Token login kedaluwarsa atau tidak valid.' });
    return;
  }

  const dbUser = await queryOne<{
    id: number;
    email: string;
    name: string;
    role: AdminRole;
    is_active: number;
  }>('SELECT id, email, name, role, is_active FROM users WHERE id = ?', [payload.id]);

  if (!dbUser || Number(dbUser.is_active) !== 1) {
    res.status(403).json({ error: 'Akun admin tidak aktif atau tidak ditemukan.' });
    return;
  }

  req.adminUser = {
    id: Number(dbUser.id),
    email: dbUser.email,
    name: dbUser.name,
    role: dbUser.role,
  };
  next();
}

export function requireSuperadmin(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
): void {
  if (!req.adminUser || req.adminUser.role !== 'superadmin') {
    res.status(403).json({ error: 'Akses khusus Superadmin.' });
    return;
  }
  next();
}

export async function syncEnvBootstrapSuperadmin(): Promise<void> {
  const envPass = process.env.ADMIN_BOOTSTRAP_PASSWORD?.trim();
  if (!envPass) return;

  const existingSuperadmin = await queryOne<{ id: number }>(
    "SELECT id FROM users WHERE role = 'superadmin' LIMIT 1",
  );
  if (existingSuperadmin) return;

  const hash = await hashPassword(envPass);
  await executeSql(
    `INSERT INTO users (name, email, password_hash, role, is_active)
     VALUES (?, ?, ?, 'superadmin', 1)`,
    ['Superadmin Sahabat Holiday', 'admin@sahabatholiday.com', hash],
  );
}

export async function logAdminAction(params: {
  userId?: number | null;
  userEmail?: string | null;
  action: string;
  entityType: string;
  entityId?: string | number | null;
  details?: string | null;
  ipAddress?: string | null;
}): Promise<void> {
  await executeSql(
    `INSERT INTO admin_logs (user_id, user_email, action, entity_type, entity_id, details, ip_address)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [
      params.userId ?? null,
      params.userEmail ?? null,
      params.action,
      params.entityType,
      params.entityId !== undefined && params.entityId !== null
        ? String(params.entityId)
        : null,
      params.details ?? null,
      params.ipAddress ?? null,
    ],
  );
}
