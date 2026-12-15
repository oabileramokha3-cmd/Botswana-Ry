import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import express from 'express';
import type { Request, Response, NextFunction } from 'express';
import type { PortalUserPublic } from './src/types/index.ts';
import {
  LoginRateLimiter,
  constantTimeMatch,
  createSessionToken,
  normalizeUsername,
  verifyPassword,
  verifySessionToken,
} from './server/auth.ts';
import { PortalStore } from './server/store.ts';
import { saveUploadedImage } from './server/uploads.ts';

interface AuthenticatedRequest extends Request {
  portalUser?: PortalUserPublic;
  isEnvOwner?: boolean;
}

export interface CreateServerOptions {
  dbFilePath?: string;
  uploadDir?: string;
  sessionSecret?: string;
  envAdminUser?: string;
  envAdminPass?: string;
}

export function createPortalRouter(options: CreateServerOptions = {}) {
  const store = new PortalStore(options.dbFilePath);
  const uploadDir = path.resolve(options.uploadDir || path.join('public', 'uploads'));
  const sessionSecret =
    options.sessionSecret ||
    process.env.SESSION_SECRET ||
    crypto.randomBytes(32).toString('hex');

  const envAdminUser = (options.envAdminUser ?? process.env.PORTAL_ADMIN_USER ?? '').trim();
  const envAdminPass = (options.envAdminPass ?? process.env.PORTAL_ADMIN_PASS ?? '').trim();
  const envAdminConfigured = Boolean(envAdminUser && envAdminPass);

  const loginLimiter = new LoginRateLimiter(8, 10 * 60 * 1000);
  const router = express.Router();

  router.use(express.json({ limit: '12mb' }));

  const getClientIp = (req: Request): string => {
    const forwarded = req.headers['x-forwarded-for'];
    if (typeof forwarded === 'string' && forwarded.trim()) {
      return forwarded.split(',')[0].trim();
    }
    return req.socket?.remoteAddress || 'unknown';
  };

  const requireAuth = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const authHeader = req.headers.authorization;
      if (!authHeader || !authHeader.startsWith('Bearer ')) {
        res.status(401).json({ error: 'Authentication required.' });
        return;
      }
      const token = authHeader.slice('Bearer '.length).trim();
      const payload = verifySessionToken(token, sessionSecret);
      if (!payload) {
        res.status(401).json({ error: 'Session expired or invalid. Please sign in again.' });
        return;
      }

      if (envAdminConfigured && payload.sub === 'env-owner') {
        req.portalUser = {
          id: 'env-owner',
          username: normalizeUsername(envAdminUser),
          displayName: 'Dealership Owner',
          role: 'owner',
          branch: 'Mmamashia HQ',
          active: true,
          createdAt: new Date(0).toISOString(),
          updatedAt: new Date(0).toISOString(),
          createdBy: 'environment',
        };
        req.isEnvOwner = true;
        next();
        return;
      }

      const user = await store.findUserById(payload.sub);
      if (!user || !user.active) {
        res.status(401).json({ error: 'Account is inactive or no longer exists.' });
        return;
      }

      const { passwordHash: _ignored, ...publicUser } = user;
      req.portalUser = publicUser;
      req.isEnvOwner = false;
      next();
    } catch (error) {
      next(error);
    }
  };

  const requireOwner = (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    if (!req.portalUser || req.portalUser.role !== 'owner') {
      res.status(403).json({ error: 'Owner permissions are required for this action.' });
      return;
    }
    next();
  };

  // --- Public Catalog & Customer Submissions ---
  router.get('/catalog', async (_req: Request, res: Response) => {
    try {
      const [inventory, branches] = await Promise.all([
        store.getInventory(),
        store.getBranches(),
      ]);
      res.json({ inventory, branches });
    } catch (error) {
      res.status(500).json({
        error: error instanceof Error ? error.message : 'Unable to load catalog.',
      });
    }
  });

  router.post('/inquiries', async (req: Request, res: Response) => {
    try {
      const created = await store.createInquiry(req.body || {});
      res.status(201).json({
        ok: true,
        referenceId: created.referenceId,
        createdAt: created.createdAt,
      });
    } catch (error) {
      res.status(400).json({
        error: error instanceof Error ? error.message : 'Unable to submit inquiry.',
      });
    }
  });

  router.post('/service-requests', async (req: Request, res: Response) => {
    try {
      const created = await store.createServiceRequest(req.body || {});
      res.status(201).json({
        ok: true,
        referenceId: created.referenceId,
        createdAt: created.createdAt,
      });
    } catch (error) {
      res.status(400).json({
        error: error instanceof Error ? error.message : 'Unable to submit service request.',
      });
    }
  });

  // --- Portal Authentication ---
  router.get('/auth/status', async (_req: Request, res: Response) => {
    try {
      const hasUsers = await store.hasAnyUsers();
      res.json({
        needsBootstrap: !envAdminConfigured && !hasUsers,
        envAdminConfigured,
      });
    } catch (error) {
      res.status(500).json({
        error: error instanceof Error ? error.message : 'Unable to check portal status.',
      });
    }
  });

  router.post('/auth/bootstrap', async (req: Request, res: Response) => {
    try {
      if (envAdminConfigured) {
        res.status(403).json({ error: 'Portal owner is configured via server environment.' });
        return;
      }
      const hasUsers = await store.hasAnyUsers();
      if (hasUsers) {
        res.status(409).json({ error: 'Owner account is already initialized. Please sign in.' });
        return;
      }
      const { username, displayName, password } = req.body || {};
      const owner = await store.bootstrapOwner({
        username: String(username || ''),
        displayName: String(displayName || ''),
        password: String(password || ''),
      });
      const token = createSessionToken(owner, sessionSecret);
      res.status(201).json({ token, user: owner });
    } catch (error) {
      res.status(400).json({
        error: error instanceof Error ? error.message : 'Unable to create owner account.',
      });
    }
  });

  router.post('/auth/login', async (req: Request, res: Response) => {
    try {
      const username = String(req.body?.username || '');
      const password = String(req.body?.password || '');
      const normalized = normalizeUsername(username);
      const limiterKey = `${getClientIp(req)}:${normalized || 'anon'}`;

      const rate = loginLimiter.check(limiterKey);
      if (!rate.allowed) {
        res.status(429).json({
          error: `Too many failed sign-in attempts. Please wait ${rate.retryAfterSec} seconds.`,
        });
        return;
      }

      if (!normalized || !password) {
        loginLimiter.recordFailure(limiterKey);
        res.status(400).json({ error: 'Username and password are required.' });
        return;
      }

      if (
        envAdminConfigured &&
        constantTimeMatch(normalized, normalizeUsername(envAdminUser)) &&
        constantTimeMatch(password, envAdminPass)
      ) {
        loginLimiter.reset(limiterKey);
        const ownerPublic: PortalUserPublic = {
          id: 'env-owner',
          username: normalizeUsername(envAdminUser),
          displayName: 'Dealership Owner',
          role: 'owner',
          branch: 'Mmamashia HQ',
          active: true,
          createdAt: new Date(0).toISOString(),
          updatedAt: new Date(0).toISOString(),
          createdBy: 'environment',
        };
        const token = createSessionToken(ownerPublic, sessionSecret);
        res.json({ token, user: ownerPublic });
        return;
      }

      const stored = await store.findUserByUsername(normalized);
      if (!stored || !stored.active) {
        loginLimiter.recordFailure(limiterKey);
        res.status(401).json({ error: 'Invalid username or password.' });
        return;
      }

      const matches = await verifyPassword(password, stored.passwordHash);
      if (!matches) {
        loginLimiter.recordFailure(limiterKey);
        res.status(401).json({ error: 'Invalid username or password.' });
        return;
      }

      loginLimiter.reset(limiterKey);
      const { passwordHash: _ignored, ...publicUser } = stored;
      const token = createSessionToken(publicUser, sessionSecret);
      res.json({ token, user: publicUser });
    } catch (error) {
      res.status(500).json({
        error: error instanceof Error ? error.message : 'Unable to process sign-in.',
      });
    }
  });

  router.get('/auth/me', requireAuth, (req: AuthenticatedRequest, res: Response) => {
    res.json({ user: req.portalUser });
  });

  router.post(
    '/auth/change-password',
    requireAuth,
    async (req: AuthenticatedRequest, res: Response) => {
      try {
        if (req.isEnvOwner) {
          res.status(400).json({
            error: 'This owner login is managed via environment variables.',
          });
          return;
        }
        const currentPassword = String(req.body?.currentPassword || '');
        const newPassword = String(req.body?.newPassword || '');
        await store.changeOwnPassword(req.portalUser!.id, currentPassword, newPassword);
        res.json({ ok: true });
      } catch (error) {
        res.status(400).json({
          error: error instanceof Error ? error.message : 'Unable to update password.',
        });
      }
    }
  );

  // --- Protected Portal Routes ---
  router.get('/portal/requests', requireAuth, async (_req: Request, res: Response) => {
    try {
      const [inquiries, serviceRequests] = await Promise.all([
        store.listInquiries(),
        store.listServiceRequests(),
      ]);
      res.json({ inquiries, serviceRequests });
    } catch (error) {
      res.status(500).json({
        error: error instanceof Error ? error.message : 'Unable to fetch customer requests.',
      });
    }
  });

  router.patch('/portal/inquiries/:id', requireAuth, async (req: Request, res: Response) => {
    try {
      const updated = await store.updateInquiry(String(req.params.id), req.body || {});
      res.json({ inquiry: updated });
    } catch (error) {
      res.status(400).json({
        error: error instanceof Error ? error.message : 'Unable to update customer inquiry.',
      });
    }
  });

  router.patch(
    '/portal/service-requests/:id',
    requireAuth,
    async (req: Request, res: Response) => {
      try {
        const updated = await store.updateServiceRequest(String(req.params.id), req.body || {});
        res.json({ serviceRequest: updated });
      } catch (error) {
        res.status(400).json({
          error: error instanceof Error ? error.message : 'Unable to update service request.',
        });
      }
    }
  );

  // Inventory & Picture Management
  router.post('/portal/upload-image', requireAuth, async (req: Request, res: Response) => {
    try {
      const imageData = String(req.body?.imageData || '');
      const saved = await saveUploadedImage(uploadDir, imageData);
      res.status(201).json(saved);
    } catch (error) {
      res.status(400).json({
        error: error instanceof Error ? error.message : 'Unable to upload image.',
      });
    }
  });

  router.post('/portal/inventory', requireAuth, async (req: Request, res: Response) => {
    try {
      const item = await store.createMachinery(req.body || {});
      res.status(201).json({ item });
    } catch (error) {
      res.status(400).json({
        error: error instanceof Error ? error.message : 'Unable to create machinery listing.',
      });
    }
  });

  router.put('/portal/inventory/:id', requireAuth, async (req: Request, res: Response) => {
    try {
      const item = await store.updateMachinery(String(req.params.id), req.body || {});
      res.json({ item });
    } catch (error) {
      res.status(400).json({
        error: error instanceof Error ? error.message : 'Unable to update machinery listing.',
      });
    }
  });

  router.delete(
    '/portal/inventory/:id',
    requireAuth,
    requireOwner,
    async (req: Request, res: Response) => {
      try {
        await store.deleteMachinery(String(req.params.id));
        res.json({ ok: true });
      } catch (error) {
        res.status(400).json({
          error: error instanceof Error ? error.message : 'Unable to delete machinery listing.',
        });
      }
    }
  );

  // Branch Management (Owner only)
  router.put(
    '/portal/branches/:index',
    requireAuth,
    requireOwner,
    async (req: Request, res: Response) => {
      try {
        const index = Number(req.params.index);
        const branch = await store.updateBranch(index, req.body || {});
        res.json({ branch });
      } catch (error) {
        res.status(400).json({
          error: error instanceof Error ? error.message : 'Unable to update branch details.',
        });
      }
    }
  );

  // Staff Accounts & Passwords (Owner only)
  router.get(
    '/portal/staff',
    requireAuth,
    requireOwner,
    async (_req: Request, res: Response) => {
      try {
        const users = await store.listUsersPublic();
        res.json({ users });
      } catch (error) {
        res.status(500).json({
          error: error instanceof Error ? error.message : 'Unable to load staff accounts.',
        });
      }
    }
  );

  router.post(
    '/portal/staff',
    requireAuth,
    requireOwner,
    async (req: AuthenticatedRequest, res: Response) => {
      try {
        const { username, displayName, password, role, branch } = req.body || {};
        const user = await store.createUser(
          {
            username: String(username || ''),
            displayName: String(displayName || ''),
            password: String(password || ''),
            role: role === 'owner' ? 'owner' : 'staff',
            branch: String(branch || 'Mmamashia HQ'),
          },
          req.portalUser!.username
        );
        res.status(201).json({ user });
      } catch (error) {
        res.status(400).json({
          error: error instanceof Error ? error.message : 'Unable to create staff account.',
        });
      }
    }
  );

  router.patch(
    '/portal/staff/:id',
    requireAuth,
    requireOwner,
    async (req: AuthenticatedRequest, res: Response) => {
      try {
        const user = await store.updateUser(
          String(req.params.id),
          req.body || {},
          req.portalUser!.id
        );
        res.json({ user });
      } catch (error) {
        res.status(400).json({
          error: error instanceof Error ? error.message : 'Unable to update staff account.',
        });
      }
    }
  );

  router.delete(
    '/portal/staff/:id',
    requireAuth,
    requireOwner,
    async (req: AuthenticatedRequest, res: Response) => {
      try {
        await store.deleteUser(String(req.params.id), req.portalUser!.id);
        res.json({ ok: true });
      } catch (error) {
        res.status(400).json({
          error: error instanceof Error ? error.message : 'Unable to delete staff account.',
        });
      }
    }
  );

  return router;
}

export async function startServer() {
  const app = express();
  const port = Number(process.env.PORT || 3000);
  const uploadDir = path.resolve('public', 'uploads');
  await fs.mkdir(uploadDir, { recursive: true });

  app.set('trust proxy', 1);

  app.use((_req: Request, res: Response, next: NextFunction) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  app.use('/uploads', express.static(uploadDir, { maxAge: '7d' }));
  app.use('/api', createPortalRouter({ uploadDir }));

  if (process.env.NODE_ENV === 'production') {
    const distDir = path.resolve('dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  return app.listen(port, '0.0.0.0', () => {
    console.log(`RY AGRI Botswana server listening on http://0.0.0.0:${port}`);
  });
}

const isEntrypoint =
  Boolean(process.argv[1]) &&
  import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;

if (isEntrypoint) {
  startServer().catch((error) => {
    console.error('Failed to start RY AGRI server:', error);
    process.exit(1);
  });
}
