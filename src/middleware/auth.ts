import type { Request, Response, NextFunction } from 'express';
import { adminAuth } from '../lib/firebase-admin.ts';

export interface AuthenticatedUser {
  uid: string;
  email: string;
  displayName: string;
  photoUrl: string | null;
}

export interface AuthenticatedRequest extends Request {
  user?: AuthenticatedUser;
}

function extractBearerToken(req: Request): string | null {
  const header = req.headers.authorization;
  if (!header || typeof header !== 'string') return null;
  if (!header.startsWith('Bearer ')) return null;
  const token = header.slice('Bearer '.length).trim();
  return token.length > 0 ? token : null;
}

async function verifyTokenToUser(token: string): Promise<AuthenticatedUser> {
  const decoded = await adminAuth.verifyIdToken(token);
  return {
    uid: decoded.uid,
    email: decoded.email ?? `${decoded.uid}@users.academy`,
    displayName: decoded.name ?? decoded.email?.split('@')[0] ?? 'Learner',
    photoUrl: decoded.picture ?? null,
  };
}

export async function requireAuth(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  const token = extractBearerToken(req);
  if (!token) {
    res.status(401).json({
      ok: false,
      error: 'Authentication required',
    });
    return;
  }

  try {
    req.user = await verifyTokenToUser(token);
    next();
  } catch {
    res.status(401).json({
      ok: false,
      error: 'Invalid or expired authentication token',
    });
  }
}

export async function optionalAuth(
  req: AuthenticatedRequest,
  _res: Response,
  next: NextFunction
): Promise<void> {
  const token = extractBearerToken(req);
  if (!token) {
    next();
    return;
  }

  try {
    req.user = await verifyTokenToUser(token);
  } catch {
    // Optional auth ignores invalid tokens and proceeds as guest
  }
  next();
}
