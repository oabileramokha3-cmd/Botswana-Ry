import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import express from 'express';
import type { Request, Response, NextFunction } from 'express';
import type { PortalUserPublic, SentQuoteRecord } from '../src/types/index.ts';
import {
  LoginRateLimiter,
  constantTimeMatch,
  createSessionToken,
  isAdminRole,
  normalizeUsername,
  verifyPassword,
  verifySessionToken,
} from './auth.ts';
import { isSmtpConfigured, sendQuotationEmail } from './mailer.ts';
import { PortalAccessError, PortalStore } from './store.ts';
import { saveUploadedImage, saveUploadedQuoteFile } from './uploads.ts';

interface AuthenticatedRequest extends Request {
  portalUser?: PortalUserPublic;
  isEnvAdmin?: boolean;
}

export interface CreateServerOptions {
  dbFilePath?: string;
  uploadDir?: string;
  sessionSecret?: string;
  envAdminUser?: string;
  envAdminPass?: string;
  seedDefaultSalesTeam?: boolean;
}

export function getDefaultStoragePaths(): { dataDir: string; uploadDir: string } {
  const isVercel = Boolean(process.env.VERCEL);
  if (isVercel) {
    return {
      dataDir: path.join(os.tmpdir(), 'ryagri-data'),
      uploadDir: path.join(os.tmpdir(), 'ryagri-uploads'),
    };
  }
  return {
    dataDir: path.resolve('.data'),
    uploadDir: path.resolve('public', 'uploads'),
  };
}

export function cleanEnvValue(raw?: string): string {
  const trimmed = (raw ?? '').trim();
  if (
    trimmed.length >= 2 &&
    ((trimmed.startsWith('"') && trimmed.endsWith('"')) ||
      (trimmed.startsWith("'") && trimmed.endsWith("'")))
  ) {
    return trimmed.slice(1, -1).trim();
  }
  return trimmed;
}

function firstNonEmptyEnv(explicit: string | undefined, keys: string[]): string {
  if (explicit !== undefined) {
    return cleanEnvValue(explicit);
  }
  for (const key of keys) {
    const val = cleanEnvValue(process.env[key]);
    if (val) return val;
  }
  return '';
}

export function getOrCreateSessionSecret(dataDir: string, deterministicSeed?: string): string {
  const envSecret = cleanEnvValue(process.env.SESSION_SECRET);
  if (envSecret) {
    return envSecret;
  }
  if (deterministicSeed) {
    return crypto
      .createHmac('sha256', 'ryagri-portal-session-key-v1')
      .update(deterministicSeed)
      .digest('hex');
  }
  const secretPath = path.join(dataDir, '.session-secret');
  try {
    const existing = fs.readFileSync(secretPath, 'utf8').trim();
    if (existing.length >= 32) {
      return existing;
    }
  } catch {
    // Generate new ephemeral runtime secret below
  }
  const generated = crypto.randomBytes(32).toString('hex');
  try {
    fs.mkdirSync(dataDir, { recursive: true });
    fs.writeFileSync(secretPath, generated, { encoding: 'utf8', mode: 0o600 });
  } catch {
    // Non-fatal if directory is non-writable; in-memory secret still secures this process
  }
  return generated;
}

export function createPortalRouter(options: CreateServerOptions = {}) {
  const defaults = getDefaultStoragePaths();
  const dbFilePath = options.dbFilePath || path.join(defaults.dataDir, 'ryagri-db.json');
  const uploadDir = path.resolve(options.uploadDir || defaults.uploadDir);
  const seedDefaultSalesTeam = options.seedDefaultSalesTeam ?? !options.dbFilePath;
  const store = new PortalStore(dbFilePath, { seedDefaultSalesTeam });

  const envAdminUser = firstNonEmptyEnv(options.envAdminUser, [
    'PORTAL_ADMIN_USER',
    'PORTAL_ADMIN_USERNAME',
    'ADMIN_USER',
    'ADMIN_USERNAME',
  ]);
  const envAdminPass = firstNonEmptyEnv(options.envAdminPass, [
    'PORTAL_ADMIN_PASS',
    'PORTAL_ADMIN_PASSWORD',
    'ADMIN_PASS',
    'ADMIN_PASSWORD',
  ]);
  const envAdminConfigured = Boolean(envAdminUser && envAdminPass);

  const sessionSecret =
    options.sessionSecret ||
    getOrCreateSessionSecret(
      path.dirname(dbFilePath),
      envAdminConfigured ? `${normalizeUsername(envAdminUser)}:${envAdminPass}` : undefined
    );

  const loginLimiter = new LoginRateLimiter(8, 10 * 60 * 1000);
  const ipLoginLimiter = new LoginRateLimiter(20, 15 * 60 * 1000);
  const router = express.Router();

  router.use(
    '/uploads',
    express.static(uploadDir, {
      maxAge: '7d',
      setHeaders: (res) => {
        res.setHeader('X-Content-Type-Options', 'nosniff');
      },
    })
  );
  router.use(express.json({ limit: '16mb' }));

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

      if (envAdminConfigured && (payload.sub === 'env-admin' || payload.sub === 'env-owner')) {
        req.portalUser = {
          id: 'env-admin',
          username: normalizeUsername(envAdminUser),
          displayName: 'Dealership Admin',
          role: 'admin',
          branch: 'Mmamashia Main Warehouse',
          active: true,
          createdAt: new Date(0).toISOString(),
          updatedAt: new Date(0).toISOString(),
          createdBy: 'environment',
        };
        req.isEnvAdmin = true;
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
      req.isEnvAdmin = false;
      next();
    } catch (error) {
      next(error);
    }
  };

  const requireAdmin = (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    if (!req.portalUser || !isAdminRole(req.portalUser.role)) {
      res.status(403).json({ error: 'Admin permissions are required for this action.' });
      return;
    }
    next();
  };

  // --- Public Catalog & Customer Submissions ---
  router.get('/catalog', async (_req: Request, res: Response) => {
    try {
      const [inventory, branches, salesTeam, siteSettings, reviews] = await Promise.all([
        store.getInventory(),
        store.getBranches(),
        store.listPublicSalesTeam(),
        store.getSiteSettings(),
        store.listReviews(),
      ]);
      res.json({ inventory, branches, salesTeam, siteSettings, reviews });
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
        assignedTo: created.assignedTo || '',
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

  router.post('/reviews', async (req: Request, res: Response) => {
    try {
      const review = await store.createReview(req.body || {});
      res.status(201).json({ ok: true, review });
    } catch (error) {
      res.status(400).json({
        error: error instanceof Error ? error.message : 'Unable to submit review.',
      });
    }
  });

  // --- Portal Authentication (Registered Users Only) ---
  router.get('/auth/status', async (_req: Request, res: Response) => {
    try {
      const hasUsers = await store.hasAnyUsers();
      const authMode = envAdminConfigured
        ? 'environment'
        : hasUsers
          ? 'database'
          : 'unconfigured';
      res.json({
        loginOnly: true,
        portalConfigured: envAdminConfigured || hasUsers,
        authMode,
        smtpConfigured: isSmtpConfigured(),
      });
    } catch (error) {
      res.status(500).json({
        error: error instanceof Error ? error.message : 'Unable to check portal status.',
      });
    }
  });

  router.post('/auth/bootstrap', (_req: Request, res: Response) => {
    res.status(403).json({
      error: 'Public registration is disabled. Sign in with a registered username and password.',
    });
  });

  router.post('/auth/login', async (req: Request, res: Response) => {
    try {
      const clientIp = getClientIp(req);
      const ipRate = ipLoginLimiter.check(clientIp);
      if (!ipRate.allowed) {
        res.status(429).json({
          error: `Too many sign-in attempts from this network. Please wait ${ipRate.retryAfterSec} seconds.`,
        });
        return;
      }

      const username = String(req.body?.username || '');
      const password = String(req.body?.password || '');
      const normalized = normalizeUsername(username);
      const limiterKey = `${clientIp}:${normalized || 'anon'}`;

      const rate = loginLimiter.check(limiterKey);
      if (!rate.allowed) {
        res.status(429).json({
          error: `Too many failed sign-in attempts. Please wait ${rate.retryAfterSec} seconds.`,
        });
        return;
      }

      if (!normalized || !password) {
        loginLimiter.recordFailure(limiterKey);
        ipLoginLimiter.recordFailure(clientIp);
        res.status(400).json({ error: 'Username and password are required.' });
        return;
      }

      if (
        envAdminConfigured &&
        constantTimeMatch(normalized, normalizeUsername(envAdminUser)) &&
        constantTimeMatch(password, envAdminPass)
      ) {
        loginLimiter.reset(limiterKey);
        ipLoginLimiter.reset(clientIp);
        const adminPublic: PortalUserPublic = {
          id: 'env-admin',
          username: normalizeUsername(envAdminUser),
          displayName: 'Dealership Admin',
          role: 'admin',
          branch: 'Mmamashia Main Warehouse',
          active: true,
          createdAt: new Date(0).toISOString(),
          updatedAt: new Date(0).toISOString(),
          createdBy: 'environment',
        };
        const token = createSessionToken(adminPublic, sessionSecret);
        res.json({ token, user: adminPublic });
        return;
      }

      const stored = await store.findUserByUsername(normalized);
      if (!stored || !stored.active) {
        loginLimiter.recordFailure(limiterKey);
        ipLoginLimiter.recordFailure(clientIp);
        res.status(401).json({ error: 'Invalid username or password.' });
        return;
      }

      if (!stored.passwordHash || !stored.passwordHash.startsWith('scrypt$')) {
        loginLimiter.recordFailure(limiterKey);
        ipLoginLimiter.recordFailure(clientIp);
        res.status(401).json({
          error:
            'Password not set yet for this account. Please ask your Admin to set your password in Sales Team & Staff.',
        });
        return;
      }

      const matches = await verifyPassword(password, stored.passwordHash);
      if (!matches) {
        loginLimiter.recordFailure(limiterKey);
        ipLoginLimiter.recordFailure(clientIp);
        res.status(401).json({ error: 'Invalid username or password.' });
        return;
      }

      loginLimiter.reset(limiterKey);
      ipLoginLimiter.reset(clientIp);
      const updatedUser = await store.recordUserActivity(stored.id, 'login');
      const { passwordHash: _ignored, ...fallbackUser } = stored;
      const publicUser = updatedUser || fallbackUser;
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
    '/portal/heartbeat',
    requireAuth,
    async (req: AuthenticatedRequest, res: Response) => {
      try {
        if (!req.isEnvAdmin && req.portalUser) {
          const updated = await store.recordUserActivity(req.portalUser.id, 'heartbeat');
          if (updated) {
            res.json({ ok: true, user: updated });
            return;
          }
        }
        res.json({ ok: true, user: req.portalUser });
      } catch (error) {
        res.status(500).json({
          error: error instanceof Error ? error.message : 'Unable to update activity status.',
        });
      }
    }
  );

  router.post(
    '/portal/logout',
    requireAuth,
    async (req: AuthenticatedRequest, res: Response) => {
      try {
        if (!req.isEnvAdmin && req.portalUser) {
          await store.recordUserActivity(req.portalUser.id, 'logout');
        }
        res.json({ ok: true });
      } catch (error) {
        res.status(500).json({
          error: error instanceof Error ? error.message : 'Unable to record sign-out.',
        });
      }
    }
  );

  router.post(
    '/auth/change-password',
    requireAuth,
    async (req: AuthenticatedRequest, res: Response) => {
      try {
        if (req.isEnvAdmin) {
          res.status(400).json({
            error: 'This admin login is managed via environment variables.',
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

  router.patch(
    '/portal/me',
    requireAuth,
    async (req: AuthenticatedRequest, res: Response) => {
      try {
        if (req.isEnvAdmin) {
          res.status(400).json({
            error: 'Environment admin login does not have a sales representative profile.',
          });
          return;
        }
        const body = req.body || {};
        const user = await store.updateOwnProfile(req.portalUser!.id, {
          displayName: body.displayName,
          title: body.title,
          branch: body.branch,
          photoUrl: body.photoUrl,
          whatsapp: body.whatsapp,
          whatsappLink: body.whatsappLink,
        });
        res.json({ user });
      } catch (error) {
        const status = error instanceof PortalAccessError ? error.statusCode : 400;
        res.status(status).json({
          error: error instanceof Error ? error.message : 'Unable to update profile.',
        });
      }
    }
  );

  // --- Protected Portal Routes ---
  router.get('/portal/requests', requireAuth, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const [inquiries, serviceRequests] = await Promise.all([
        store.listInquiriesForUser(req.portalUser!),
        store.listServiceRequests(),
      ]);
      res.json({ inquiries, serviceRequests, smtpConfigured: isSmtpConfigured() });
    } catch (error) {
      res.status(500).json({
        error: error instanceof Error ? error.message : 'Unable to fetch customer requests.',
      });
    }
  });

  router.post(
    '/portal/inquiries/:id/claim',
    requireAuth,
    async (req: AuthenticatedRequest, res: Response) => {
      try {
        const inquiry = await store.claimInquiry(String(req.params.id), req.portalUser!);
        res.json({ inquiry });
      } catch (error) {
        const status = error instanceof PortalAccessError ? error.statusCode : 400;
        res.status(status).json({
          error: error instanceof Error ? error.message : 'Unable to take customer request.',
        });
      }
    }
  );

  router.patch(
    '/portal/inquiries/:id',
    requireAuth,
    async (req: AuthenticatedRequest, res: Response) => {
      try {
        const updated = await store.updateInquiry(
          String(req.params.id),
          req.body || {},
          req.portalUser!
        );
        res.json({ inquiry: updated });
      } catch (error) {
        const status = error instanceof PortalAccessError ? error.statusCode : 400;
        res.status(status).json({
          error: error instanceof Error ? error.message : 'Unable to update customer inquiry.',
        });
      }
    }
  );

  router.post(
    '/portal/inquiries/:id/send-quote',
    requireAuth,
    async (req: AuthenticatedRequest, res: Response) => {
      try {
        const inquiryId = String(req.params.id);
        const existing = await store.assertUserCanAssistInquiry(inquiryId, req.portalUser!);

        const deliveryMethod = req.body?.deliveryMethod === 'whatsapp' ? 'whatsapp' : 'email';
        const recipientEmail = String(req.body?.recipientEmail || existing.email || '').trim();
        const fileData = String(req.body?.fileData || '');
        const originalFileName = String(req.body?.fileName || 'RY-AGRI-Quotation.pdf');
        const subject = String(req.body?.subject || '').trim();
        const message = String(req.body?.message || '').trim();

        if (deliveryMethod === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(recipientEmail)) {
          res.status(400).json({
            error: 'A valid customer email address is required to email the quotation.',
          });
          return;
        }

        const savedQuote = await saveUploadedQuoteFile(uploadDir, fileData, originalFileName);

        let emailSent = false;
        let deliveryNote =
          'Quotation file uploaded and attached to the customer record for WhatsApp dispatch.';

        if (deliveryMethod === 'email') {
          const emailResult = await sendQuotationEmail({
            to: recipientEmail,
            customerName: existing.fullName,
            referenceId: existing.referenceId,
            machineryName: existing.machineryName,
            subject: subject || undefined,
            message: message || undefined,
            attachmentFileName: savedQuote.fileName,
            attachmentContentType: savedQuote.contentType,
            attachmentBuffer: savedQuote.buffer,
          });
          emailSent = emailResult.sent;
          deliveryNote = emailResult.note;
        }

        const quoteRecord: SentQuoteRecord = {
          id: crypto.randomUUID(),
          fileName: savedQuote.fileName,
          fileUrl: savedQuote.publicUrl,
          sentVia: deliveryMethod,
          recipientEmail: deliveryMethod === 'email' ? recipientEmail : undefined,
          subject: subject || undefined,
          message: message || undefined,
          emailSent,
          deliveryNote,
          sentBy: req.portalUser?.displayName || req.portalUser?.username || 'Dealership Staff',
          sentAt: new Date().toISOString(),
        };

        const updatedInquiry = await store.addSentQuoteToInquiry(
          inquiryId,
          quoteRecord,
          req.portalUser!
        );
        res.status(201).json({
          ok: true,
          emailSent,
          deliveryNote,
          quoteRecord,
          inquiry: updatedInquiry,
        });
      } catch (error) {
        const status = error instanceof PortalAccessError ? error.statusCode : 400;
        res.status(status).json({
          error: error instanceof Error ? error.message : 'Unable to process quotation dispatch.',
        });
      }
    }
  );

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

  // Site Settings / Header Background (Admin only)
  router.put(
    '/portal/site-settings',
    requireAuth,
    requireAdmin,
    async (req: AuthenticatedRequest, res: Response) => {
      try {
        const siteSettings = await store.updateSiteSettings(
          req.body || {},
          req.portalUser!.username
        );
        res.json({ siteSettings });
      } catch (error) {
        res.status(400).json({
          error: error instanceof Error ? error.message : 'Unable to update website settings.',
        });
      }
    }
  );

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
    requireAdmin,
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

  // Branch Management (Admin only)
  router.put(
    '/portal/branches/:index',
    requireAuth,
    requireAdmin,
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

  // Staff Accounts & Passwords (Admin only)
  router.get(
    '/portal/staff',
    requireAuth,
    requireAdmin,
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
    requireAdmin,
    async (req: AuthenticatedRequest, res: Response) => {
      try {
        const {
          username,
          displayName,
          password,
          role,
          branch,
          title,
          photoUrl,
          whatsapp,
          whatsappLink,
          showOnWebsite,
        } = req.body || {};
        const user = await store.createUser(
          {
            username: String(username || ''),
            displayName: String(displayName || ''),
            password: String(password || ''),
            role: isAdminRole(role) ? 'admin' : 'staff',
            branch: String(branch || 'Mmamashia Main Warehouse'),
            title: title !== undefined ? String(title) : undefined,
            photoUrl: photoUrl !== undefined ? String(photoUrl) : undefined,
            whatsapp: whatsapp !== undefined ? String(whatsapp) : undefined,
            whatsappLink: whatsappLink !== undefined ? String(whatsappLink) : undefined,
            showOnWebsite: typeof showOnWebsite === 'boolean' ? showOnWebsite : false,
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
    requireAdmin,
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
    requireAdmin,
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

  router.delete(
    '/portal/reviews/:id',
    requireAuth,
    requireAdmin,
    async (req: Request, res: Response) => {
      try {
        await store.deleteReview(String(req.params.id));
        res.json({ ok: true });
      } catch (error) {
        res.status(400).json({
          error: error instanceof Error ? error.message : 'Unable to delete customer review.',
        });
      }
    }
  );

  return router;
}
