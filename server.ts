import 'dotenv/config';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import { z } from 'zod';
import {
  requireAuth,
  optionalAuth,
  type AuthenticatedRequest,
} from './src/middleware/auth.ts';
import {
  upsertUser,
  getUserCloudBundle,
  saveUserPreferences,
  saveMergedLearnerState,
  saveProjectVerificationReport,
  deleteUserAccountByUid,
} from './src/db/repository.ts';
import {
  mergeLearnerStates,
  sanitizeIncomingLearnerState,
} from './src/engine/syncMerge.ts';
import { verifyPublicGitHubRepo } from './src/engine/githubVerifier.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const preferencesSchema = z.object({
  osTrack: z.enum(['linux', 'windows']),
  windowsMode: z.enum(['powershell_with_wsl_bridge', 'wsl2_ubuntu']),
  lang: z.enum(['ar', 'en']),
  theme: z.enum(['dark', 'light']),
  reducedMotion: z.boolean(),
  onboardingCompleted: z.boolean(),
});

const importLocalSchema = z.object({
  learnerState: z.record(z.string(), z.unknown()),
  preferences: preferencesSchema.optional(),
});

const verifyGitHubSchema = z.object({
  repoUrl: z.string().trim().min(1).max(300),
  projectSlug: z
    .string()
    .trim()
    .regex(/^[a-z0-9-]{2,80}$/)
    .optional(),
});

// Simple per-IP sliding window rate limiter for outbound GitHub verification calls
const verifyRateLimitMap = new Map<string, number[]>();
const VERIFY_WINDOW_MS = 60_000;
const VERIFY_MAX_PER_WINDOW = 20;
const VERIFY_MAX_TRACKED_IPS = 5_000;

const CONTENT_SECURITY_POLICY = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://cdn.jsdelivr.net https://apis.google.com",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' https://fonts.gstatic.com data:",
  "img-src 'self' data: https:",
  "connect-src 'self' https: http://localhost:* http://127.0.0.1:* ws://localhost:* ws://127.0.0.1:*",
  "worker-src 'self' blob: https://cdn.jsdelivr.net",
  "frame-src 'self' https://*.firebaseapp.com https://accounts.google.com",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join('; ');

function isRateLimited(ipKey: string): boolean {
  const now = Date.now();
  if (verifyRateLimitMap.size > VERIFY_MAX_TRACKED_IPS) {
    for (const [key, list] of verifyRateLimitMap.entries()) {
      const active = list.filter((t) => now - t < VERIFY_WINDOW_MS);
      if (active.length === 0) verifyRateLimitMap.delete(key);
      else verifyRateLimitMap.set(key, active);
    }
  }
  const timestamps = (verifyRateLimitMap.get(ipKey) ?? []).filter(
    (t) => now - t < VERIFY_WINDOW_MS
  );
  if (timestamps.length >= VERIFY_MAX_PER_WINDOW) {
    verifyRateLimitMap.set(ipKey, timestamps);
    return true;
  }
  timestamps.push(now);
  verifyRateLimitMap.set(ipKey, timestamps);
  return false;
}

export async function createApp() {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '512kb' }));

  app.use((req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    res.setHeader('Cross-Origin-Opener-Policy', 'same-origin-allow-popups');
    res.setHeader('Content-Security-Policy', CONTENT_SECURITY_POLICY);
    if (req.path.startsWith('/api/')) {
      res.setHeader('Cache-Control', 'no-store');
    }
    next();
  });

  // Liveness endpoint (never probes database at startup/health check)
  app.get('/api/v1/health', (_req, res) => {
    res.json({ ok: true, service: 'ai-engineering-academy' });
  });

  // Fetch authenticated user's cloud profile + learning snapshot
  app.get('/api/v1/progress', requireAuth, async (req: AuthenticatedRequest, res) => {
    try {
      const authUser = req.user!;
      await upsertUser(authUser);
      const bundle = await getUserCloudBundle(authUser.uid);
      res.json({ ok: true, bundle });
    } catch {
      res.status(503).json({
        ok: false,
        error: 'Cloud sync is temporarily unavailable. Local browser progress remains safe.',
      });
    }
  });

  // Non-destructive local -> cloud merge and sync
  app.post('/api/v1/progress/import-local', requireAuth, async (req: AuthenticatedRequest, res) => {
    const parsedBody = importLocalSchema.safeParse(req.body);
    if (!parsedBody.success) {
      res.status(400).json({ ok: false, error: 'Invalid progress payload' });
      return;
    }

    try {
      const authUser = req.user!;
      await upsertUser(authUser);
      const existing = await getUserCloudBundle(authUser.uid);
      const sanitizedLocal = sanitizeIncomingLearnerState(
        parsedBody.data.learnerState
      );
      const merged = mergeLearnerStates(sanitizedLocal, existing?.learnerState ?? null);
      const updatedAt = await saveMergedLearnerState(
        authUser.uid,
        merged,
        parsedBody.data.preferences
      );

      res.json({
        ok: true,
        learnerState: merged,
        preferences: parsedBody.data.preferences ?? existing?.preferences ?? null,
        projectReports: existing?.projectReports ?? {},
        updatedAt,
      });
    } catch {
      res.status(503).json({
        ok: false,
        error: 'Unable to synchronize progress right now. Local browser progress remains safe.',
      });
    }
  });

  // Update cloud learner preferences
  app.put('/api/v1/profile', requireAuth, async (req: AuthenticatedRequest, res) => {
    const parsedBody = preferencesSchema.safeParse(req.body);
    if (!parsedBody.success) {
      res.status(400).json({ ok: false, error: 'Invalid preferences payload' });
      return;
    }

    try {
      const authUser = req.user!;
      await upsertUser(authUser);
      await saveUserPreferences(authUser.uid, parsedBody.data);
      res.json({ ok: true, preferences: parsedBody.data });
    } catch {
      res.status(503).json({
        ok: false,
        error: 'Unable to save preferences to cloud right now.',
      });
    }
  });

  // Automated SSRF-safe public GitHub repository rubric verifier (zero code execution)
  app.post('/api/v1/projects/verify-github', optionalAuth, async (req: AuthenticatedRequest, res) => {
    const ipKey = req.ip || 'unknown';
    if (isRateLimited(ipKey)) {
      res.status(429).json({
        ok: false,
        errorCode: 'RATE_LIMITED',
        message: {
          ar: 'تم إرسال طلبات تحقق كثيرة خلال دقيقة. انتظر قليلاً ثم أعد المحاولة.',
          en: 'Too many verification requests in a minute. Please wait briefly and retry.',
        },
      });
      return;
    }

    const parsedBody = verifyGitHubSchema.safeParse(req.body);
    if (!parsedBody.success) {
      res.status(400).json({
        ok: false,
        errorCode: 'INVALID_PAYLOAD',
        message: {
          ar: 'أدخل رابط مستودع GitHub صالحاً يبدأ بـ https://github.com/',
          en: 'Provide a valid GitHub repository URL starting with https://github.com/',
        },
      });
      return;
    }

    const result = await verifyPublicGitHubRepo(parsedBody.data.repoUrl);
    if (!result.ok) {
      res.status(result.status).json({
        ok: false,
        errorCode: result.errorCode,
        message: result.message,
      });
      return;
    }

    // Best-effort persistence for signed-in learners
    if (req.user && parsedBody.data.projectSlug) {
      try {
        await upsertUser(req.user);
        await saveProjectVerificationReport(
          req.user.uid,
          parsedBody.data.projectSlug,
          result.report.canonicalUrl,
          result.report
        );
      } catch {
        // Non-blocking: still return verification report to user
      }
    }

    res.json({ ok: true, report: result.report });
  });

  // Right-to-erasure full account & cloud progress deletion
  app.delete('/api/v1/account', requireAuth, async (req: AuthenticatedRequest, res) => {
    try {
      const authUser = req.user!;
      const deleted = await deleteUserAccountByUid(authUser.uid);
      res.json({
        ok: true,
        deleted,
        deletedAt: new Date().toISOString(),
      });
    } catch {
      res.status(503).json({
        ok: false,
        error: 'Unable to delete cloud account data right now. Please try again.',
      });
    }
  });

  // Unknown API route fallback
  app.all('/api/{*splat}', (_req, res) => {
    res.status(404).json({ ok: false, error: 'API endpoint not found' });
  });

  // Mount Vite dev middleware in development or serve static dist/ in production
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: false },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('/{*splat}', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  return app;
}

const port = Number(process.env.PORT) || 3000;
createApp()
  .then((app) => {
    app.listen(port, '0.0.0.0', () => {
      console.log(`AI Engineering Academy server listening on http://0.0.0.0:${port}`);
    });
  })
  .catch((err) => {
    console.error('Failed to start server:', err);
    process.exit(1);
  });
