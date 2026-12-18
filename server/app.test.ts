import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import express from 'express';
import handler, { normalizeVercelUrl } from '../api/index.ts';
import portalHandler from '../api/portal.ts';
import { cleanEnvValue, createPortalRouter } from './app.ts';

async function withTempDir(fn: (dir: string) => Promise<void>) {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'ryagri-app-test-'));
  try {
    await fn(dir);
  } finally {
    await fs.rm(dir, { recursive: true, force: true });
  }
}

test('cleanEnvValue strips optional matching surrounding quotes and whitespace', () => {
  assert.equal(cleanEnvValue('  "my.admin"  '), 'my.admin');
  assert.equal(cleanEnvValue(" 'StrongPass!123' "), 'StrongPass!123');
  assert.equal(cleanEnvValue('plain.value'), 'plain.value');
  assert.equal(cleanEnvValue('""'), '');
});

test('normalizeVercelUrl rewrites Vercel __route query params while keeping extra query params', () => {
  assert.equal(normalizeVercelUrl('/api/index?__route=auth/status'), '/auth/status');
  assert.equal(normalizeVercelUrl('/api/portal?__route=auth/login'), '/auth/login');
  assert.equal(
    normalizeVercelUrl('/api/portal?__route=portal/requests&filter=new'),
    '/portal/requests?filter=new'
  );
  assert.equal(normalizeVercelUrl('/api/auth/login'), '/api/auth/login');
});

test('Vercel serverless handlers serve /api/portal and /api/index routes without 404', async () => {
  const server = http.createServer(portalHandler);
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  try {
    const addr = server.address();
    assert.ok(addr && typeof addr === 'object');
    const baseUrl = `http://127.0.0.1:${addr.port}`;

    const statusRes = await fetch(`${baseUrl}/api/portal?__route=auth/status`);
    assert.equal(statusRes.status, 200);
    const statusJson = (await statusRes.json()) as {
      loginOnly: boolean;
      portalConfigured: boolean;
      authMode: string;
    };
    assert.equal(statusJson.loginOnly, true);
    assert.equal(typeof statusJson.portalConfigured, 'boolean');
    assert.ok(['environment', 'database', 'unconfigured'].includes(statusJson.authMode));

    const catalogRes = await fetch(`${baseUrl}/api/portal?__route=catalog`);
    assert.equal(catalogRes.status, 200);
    const catalogJson = (await catalogRes.json()) as { inventory: unknown[] };
    assert.ok(Array.isArray(catalogJson.inventory) && catalogJson.inventory.length > 0);
  } finally {
    await new Promise<void>((resolve, reject) =>
      server.close((err) => (err ? reject(err) : resolve()))
    );
  }

  const indexServer = http.createServer(handler);
  await new Promise<void>((resolve) => indexServer.listen(0, '127.0.0.1', resolve));
  try {
    const addr = indexServer.address();
    assert.ok(addr && typeof addr === 'object');
    const res = await fetch(`http://127.0.0.1:${addr.port}/api/index?__route=auth/status`);
    assert.equal(res.status, 200);
  } finally {
    await new Promise<void>((resolve, reject) =>
      indexServer.close((err) => (err ? reject(err) : resolve()))
    );
  }
});

test('Portal router enforces login-only access, strips env quotes, keeps serverless tokens valid across instances, and enforces Admin RBAC', async () => {
  await withTempDir(async (dir) => {
    const dirB = await fs.mkdtemp(path.join(os.tmpdir(), 'ryagri-app-test-b-'));
    try {
      const appA = express();
      appA.use(
        '/api',
        createPortalRouter({
          dbFilePath: path.join(dir, 'db.json'),
          uploadDir: path.join(dir, 'uploads'),
          envAdminUser: '"admin.test"',
          envAdminPass: '"StrongAdminPass!2026"',
        })
      );

      // Independent instance with separate /tmp directory & no SESSION_SECRET (simulating Vercel cold start)
      const appB = express();
      appB.use(
        '/api',
        createPortalRouter({
          dbFilePath: path.join(dirB, 'db.json'),
          uploadDir: path.join(dirB, 'uploads'),
          envAdminUser: 'admin.test',
          envAdminPass: 'StrongAdminPass!2026',
        })
      );

      const serverA = http.createServer(appA);
      const serverB = http.createServer(appB);
      await new Promise<void>((resolve) => serverA.listen(0, '127.0.0.1', resolve));
      await new Promise<void>((resolve) => serverB.listen(0, '127.0.0.1', resolve));

      try {
        const addrA = serverA.address();
        const addrB = serverB.address();
        assert.ok(addrA && typeof addrA === 'object');
        assert.ok(addrB && typeof addrB === 'object');
        const baseUrl = `http://127.0.0.1:${addrA.port}`;
        const baseUrlB = `http://127.0.0.1:${addrB.port}`;

        // 1. Auth status indicates environment configuration
        const statusRes = await fetch(`${baseUrl}/api/auth/status`);
        assert.equal(statusRes.status, 200);
        const statusJson = (await statusRes.json()) as {
          portalConfigured: boolean;
          authMode: string;
        };
        assert.equal(statusJson.portalConfigured, true);
        assert.equal(statusJson.authMode, 'environment');

        // 2. Public bootstrap/self-registration must always be forbidden
        const bootstrapRes = await fetch(`${baseUrl}/api/auth/bootstrap`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            username: 'intruder',
            displayName: 'Intruder',
            password: 'Password123!',
          }),
        });
        assert.equal(bootstrapRes.status, 403);

        // 3. Unregistered credentials fail with 401
        const badLoginRes = await fetch(`${baseUrl}/api/auth/login`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            username: 'random.visitor',
            password: 'WrongPassword123!',
          }),
        });
        assert.equal(badLoginRes.status, 401);

        // 4. Unauthenticated access to portal requests fails with 401
        const unauthPortalRes = await fetch(`${baseUrl}/api/portal/requests`);
        assert.equal(unauthPortalRes.status, 401);

        // 5. Registered admin login succeeds (even when env var had surrounding quotes) and receives Bearer token
        const adminLoginRes = await fetch(`${baseUrl}/api/auth/login`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            username: 'admin.test',
            password: 'StrongAdminPass!2026',
          }),
        });
        assert.equal(adminLoginRes.status, 200);
        const adminLoginJson = (await adminLoginRes.json()) as {
          token: string;
          user: { role: string };
        };
        assert.equal(adminLoginJson.user.role, 'admin');
        assert.ok(adminLoginJson.token.length > 20);

        // 6. Token signed by instance A stays valid on instance B (serverless cold-start safety)
        const meOnBRes = await fetch(`${baseUrlB}/api/auth/me`, {
          headers: { Authorization: `Bearer ${adminLoginJson.token}` },
        });
        assert.equal(meOnBRes.status, 200);

        // 7. Admin creates a sales team account displayed on website
        const createStaffRes = await fetch(`${baseUrl}/api/portal/staff`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${adminLoginJson.token}`,
          },
          body: JSON.stringify({
            username: 'kabo.sales',
            displayName: 'Kabo M.',
            title: 'Tractor Sales Consultant',
            password: 'StaffPassword!2026',
            role: 'staff',
            branch: 'Kang, Botswana',
            whatsapp: '+267 74 448 655',
            showOnWebsite: true,
          }),
        });
        assert.equal(createStaffRes.status, 201);
        const createdStaffJson = (await createStaffRes.json()) as {
          user: { id: string; displayName: string };
        };

        // Public catalog reflects salesTeam, new branches, and starts with 0 reviews
        const publicCatalogRes = await fetch(`${baseUrl}/api/catalog`);
        assert.equal(publicCatalogRes.status, 200);
        const publicCatalog = (await publicCatalogRes.json()) as {
          salesTeam: { id: string; displayName: string; whatsappUrl: string }[];
          branches: { name: string }[];
          reviews: unknown[];
          siteSettings: { heroBackgroundUrl: string };
        };
        assert.equal(publicCatalog.reviews.length, 0);
        assert.equal(publicCatalog.salesTeam.length, 1);
        assert.equal(publicCatalog.salesTeam[0].displayName, 'Kabo M.');
        assert.equal(publicCatalog.branches[0].name, 'Mmamashia Main Warehouse & Head Office');

        // Public customer submits a review and an inquiry routed to Kabo M.
        const reviewRes = await fetch(`${baseUrl}/api/reviews`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            author: 'Molepolole Growers',
            location: 'Kweneng',
            equipmentPurchased: 'TB504 Tractor',
            rating: 5,
            text: 'Excellent machinery handover and support.',
          }),
        });
        assert.equal(reviewRes.status, 201);
        const reviewJson = (await reviewRes.json()) as { review: { id: string } };

        const inqRes = await fetch(`${baseUrl}/api/inquiries`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            fullName: 'Boitumelo P.',
            phone: '+267 71 223 344',
            email: 'boitumelo@farm.bw',
            district: 'Kgalagadi (Tsabong, Kang)',
            farmingType: 'Commercial Arable',
            machineryId: 'wheeled-tractor-rn-rk-rd',
            preferredSalesId: createdStaffJson.user.id,
            inquiryType: 'Instant Price Quote',
            notes: 'Need quotation for RN904.',
          }),
        });
        assert.equal(inqRes.status, 201);
        const inqJson = (await inqRes.json()) as { assignedTo: string };
        assert.equal(inqJson.assignedTo, 'Kabo M.');

        // Admin updates hero background image
        const heroUpdateRes = await fetch(`${baseUrl}/api/portal/site-settings`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${adminLoginJson.token}`,
          },
          body: JSON.stringify({ heroBackgroundUrl: '/assets/catalog/tractor-field-1.jpg' }),
        });
        assert.equal(heroUpdateRes.status, 200);

        // 8. Staff account signs in and can access inquiries & upload/send quote, but is denied admin-only endpoints (403)
        const staffLoginRes = await fetch(`${baseUrl}/api/auth/login`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            username: 'kabo.sales',
            password: 'StaffPassword!2026',
          }),
        });
        assert.equal(staffLoginRes.status, 200);
        const staffLoginJson = (await staffLoginRes.json()) as {
          token: string;
          user: { role: string };
        };
        assert.equal(staffLoginJson.user.role, 'staff');

        const staffRequestsRes = await fetch(`${baseUrl}/api/portal/requests`, {
          headers: { Authorization: `Bearer ${staffLoginJson.token}` },
        });
        assert.equal(staffRequestsRes.status, 200);
        const staffReqJson = (await staffRequestsRes.json()) as {
          inquiries: { id: string; status: string }[];
        };
        assert.equal(staffReqJson.inquiries.length, 1);

        // Staff uploads PDF quote for customer
        const pdfBytes = Buffer.from('%PDF-1.4\n%Test Quote PDF\n%%EOF', 'utf8');
        const sendQuoteRes = await fetch(
          `${baseUrl}/api/portal/inquiries/${staffReqJson.inquiries[0].id}/send-quote`,
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${staffLoginJson.token}`,
            },
            body: JSON.stringify({
              fileName: 'RY-Quote.pdf',
              fileData: `data:application/pdf;base64,${pdfBytes.toString('base64')}`,
              deliveryMethod: 'email',
              recipientEmail: 'boitumelo@farm.bw',
              subject: 'Your RN904 Quote',
              message: 'Please see attached quotation.',
            }),
          }
        );
        assert.equal(sendQuoteRes.status, 201);
        const sendQuoteJson = (await sendQuoteRes.json()) as {
          ok: boolean;
          inquiry: { status: string; sentQuotes: unknown[] };
        };
        assert.equal(sendQuoteJson.ok, true);
        assert.equal(sendQuoteJson.inquiry.status, 'Quoted');
        assert.equal(sendQuoteJson.inquiry.sentQuotes.length, 1);

        // Admin-only routes blocked for staff
        const staffStaffListRes = await fetch(`${baseUrl}/api/portal/staff`, {
          headers: { Authorization: `Bearer ${staffLoginJson.token}` },
        });
        assert.equal(staffStaffListRes.status, 403);

        const staffHeroRes = await fetch(`${baseUrl}/api/portal/site-settings`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${staffLoginJson.token}`,
          },
          body: JSON.stringify({ heroBackgroundUrl: '/assets/catalog/tractor-field-2.jpg' }),
        });
        assert.equal(staffHeroRes.status, 403);

        const staffDeleteReviewRes = await fetch(`${baseUrl}/api/portal/reviews/${reviewJson.review.id}`, {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${staffLoginJson.token}` },
        });
        assert.equal(staffDeleteReviewRes.status, 403);

        const staffDeleteItemRes = await fetch(`${baseUrl}/api/portal/inventory/wheeled-tractor-rn-rk-rd`, {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${staffLoginJson.token}` },
        });
        assert.equal(staffDeleteItemRes.status, 403);
      } finally {
        await new Promise<void>((resolve, reject) =>
          serverA.close((err) => (err ? reject(err) : resolve()))
        );
        await new Promise<void>((resolve, reject) =>
          serverB.close((err) => (err ? reject(err) : resolve()))
        );
      }
    } finally {
      await fs.rm(dirB, { recursive: true, force: true });
    }
  });
});

test('API enforces individual vs general inquiry routing, taken locks across staff/admin, activity endpoints, and full site settings', async () => {
  await withTempDir(async (dir) => {
    const app = express();
    app.use(
      '/api',
      createPortalRouter({
        dbFilePath: path.join(dir, 'db.json'),
        uploadDir: path.join(dir, 'uploads'),
        envAdminUser: 'admin.master',
        envAdminPass: 'StrongMasterPass!2026',
      })
    );

    const server = http.createServer(app);
    await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));

    try {
      const addr = server.address();
      assert.ok(addr && typeof addr === 'object');
      const baseUrl = `http://127.0.0.1:${addr.port}`;

      // Admin sign in
      const adminLoginRes = await fetch(`${baseUrl}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: 'admin.master', password: 'StrongMasterPass!2026' }),
      });
      assert.equal(adminLoginRes.status, 200);
      const { token: adminToken } = (await adminLoginRes.json()) as { token: string };

      // Create Rep A & Rep B
      const repARes = await fetch(`${baseUrl}/api/portal/staff`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({
          username: 'rep.alpha',
          displayName: 'Alpha Sales',
          password: 'AlphaPassword!2026',
          role: 'staff',
          branch: 'Mmamashia Main Warehouse & Head Office',
          showOnWebsite: true,
        }),
      });
      assert.equal(repARes.status, 201);
      const { user: repA } = (await repARes.json()) as { user: { id: string; displayName: string } };

      const repBRes = await fetch(`${baseUrl}/api/portal/staff`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({
          username: 'rep.beta',
          displayName: 'Beta Sales',
          password: 'BetaPassword!2026',
          role: 'staff',
          branch: 'Palapye, Botswana',
          showOnWebsite: true,
        }),
      });
      assert.equal(repBRes.status, 201);

      // Rep A logs in -> heartbeat -> verify staff list shows timestamps
      const repALoginRes = await fetch(`${baseUrl}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: 'rep.alpha', password: 'AlphaPassword!2026' }),
      });
      assert.equal(repALoginRes.status, 200);
      const { token: repAToken } = (await repALoginRes.json()) as { token: string };

      const hbRes = await fetch(`${baseUrl}/api/portal/heartbeat`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${repAToken}` },
      });
      assert.equal(hbRes.status, 200);
      const hbJson = (await hbRes.json()) as { user: { lastActiveAt?: string } };
      assert.ok(hbJson.user.lastActiveAt);

      const repBLoginRes = await fetch(`${baseUrl}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: 'rep.beta', password: 'BetaPassword!2026' }),
      });
      assert.equal(repBLoginRes.status, 200);
      const { token: repBToken } = (await repBLoginRes.json()) as { token: string };

      // Public submits 1 individual request to Rep A & 1 general request
      const indInqRes = await fetch(`${baseUrl}/api/inquiries`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: 'Direct Client',
          phone: '+267 74 111 001',
          district: 'Kgatleng',
          machineryId: 'wheeled-tractor-rn-rk-rd',
          preferredSalesId: repA.id,
          inquiryType: 'Instant Price Quote',
        }),
      });
      assert.equal(indInqRes.status, 201);

      const genInqRes = await fetch(`${baseUrl}/api/inquiries`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: 'General Client',
          phone: '+267 74 111 002',
          district: 'Central',
          machineryId: 'wheeled-tractor-rn-rk-rd',
          inquiryType: 'Instant Price Quote',
        }),
      });
      assert.equal(genInqRes.status, 201);

      // Rep B sees ONLY the general inquiry; Rep A and Admin see BOTH
      const repBReqs = (await (
        await fetch(`${baseUrl}/api/portal/requests`, {
          headers: { Authorization: `Bearer ${repBToken}` },
        })
      ).json()) as { inquiries: { id: string; fullName: string }[] };
      assert.equal(repBReqs.inquiries.length, 1);
      assert.equal(repBReqs.inquiries[0].fullName, 'General Client');

      const repAReqs = (await (
        await fetch(`${baseUrl}/api/portal/requests`, {
          headers: { Authorization: `Bearer ${repAToken}` },
        })
      ).json()) as { inquiries: { id: string; fullName: string }[] };
      assert.equal(repAReqs.inquiries.length, 2);

      const adminReqs = (await (
        await fetch(`${baseUrl}/api/portal/requests`, {
          headers: { Authorization: `Bearer ${adminToken}` },
        })
      ).json()) as { inquiries: { id: string; fullName: string }[] };
      assert.equal(adminReqs.inquiries.length, 2);

      const directInq = repAReqs.inquiries.find((i) => i.fullName === 'Direct Client')!;
      const generalInq = repAReqs.inquiries.find((i) => i.fullName === 'General Client')!;

      // Rep B cannot claim/update Rep A's individual inquiry (403), Admin also blocked from assisting directed inquiry (403)
      const repBStealDirect = await fetch(`${baseUrl}/api/portal/inquiries/${directInq.id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${repBToken}`,
        },
        body: JSON.stringify({ status: 'Contacted' }),
      });
      assert.equal(repBStealDirect.status, 403);

      const adminStealDirect = await fetch(`${baseUrl}/api/portal/inquiries/${directInq.id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({ status: 'Contacted' }),
      });
      assert.equal(adminStealDirect.status, 403);

      // Rep A claims the general inquiry -> locked to Rep A -> Rep B and Admin get 403 on claim, PATCH, and send-quote
      const claimRes = await fetch(`${baseUrl}/api/portal/inquiries/${generalInq.id}/claim`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${repAToken}` },
      });
      assert.equal(claimRes.status, 200);
      const claimJson = (await claimRes.json()) as { inquiry: { takenById: string; takenByName: string } };
      assert.equal(claimJson.inquiry.takenById, repA.id);
      assert.equal(claimJson.inquiry.takenByName, 'Alpha Sales');

      const repBClaimTaken = await fetch(`${baseUrl}/api/portal/inquiries/${generalInq.id}/claim`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${repBToken}` },
      });
      assert.equal(repBClaimTaken.status, 403);

      const pdfBytes = Buffer.from('%PDF-1.4\n%Locked Quote PDF\n%%EOF', 'utf8');
      const repBSendLocked = await fetch(`${baseUrl}/api/portal/inquiries/${generalInq.id}/send-quote`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${repBToken}`,
        },
        body: JSON.stringify({
          fileName: 'Blocked.pdf',
          fileData: `data:application/pdf;base64,${pdfBytes.toString('base64')}`,
          deliveryMethod: 'whatsapp',
        }),
      });
      assert.equal(repBSendLocked.status, 403);

      // Rep A can send quote for general inquiry they took
      const repASendOwn = await fetch(`${baseUrl}/api/portal/inquiries/${generalInq.id}/send-quote`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${repAToken}`,
        },
        body: JSON.stringify({
          fileName: 'Valid.pdf',
          fileData: `data:application/pdf;base64,${pdfBytes.toString('base64')}`,
          deliveryMethod: 'whatsapp',
        }),
      });
      assert.equal(repASendOwn.status, 201);

      // Rep B signs out -> staff directory reflects loggedOutAt
      const logoutRes = await fetch(`${baseUrl}/api/portal/logout`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${repBToken}` },
      });
      assert.equal(logoutRes.status, 200);

      const staffListRes = await fetch(`${baseUrl}/api/portal/staff`, {
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      assert.equal(staffListRes.status, 200);
      const staffListJson = (await staffListRes.json()) as {
        users: { username: string; lastActiveAt?: string; loggedOutAt?: string }[];
      };
      const repBRecord = staffListJson.users.find((u) => u.username === 'rep.beta');
      assert.ok(repBRecord?.loggedOutAt);

      // Admin updates full website settings and resets back
      const siteUpdateRes = await fetch(`${baseUrl}/api/portal/site-settings`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({
          companyName: 'RY AGRI TEST',
          heroHeadlinePrefix: 'FIELD POWER',
          faqs: [{ question: 'Test Question?', answer: 'Test Answer.' }],
        }),
      });
      assert.equal(siteUpdateRes.status, 200);
      const siteUpdateJson = (await siteUpdateRes.json()) as {
        siteSettings: { companyName: string; heroHeadlinePrefix: string; faqs: unknown[] };
      };
      assert.equal(siteUpdateJson.siteSettings.companyName, 'RY AGRI TEST');
      assert.equal(siteUpdateJson.siteSettings.heroHeadlinePrefix, 'FIELD POWER');
      assert.equal(siteUpdateJson.siteSettings.faqs.length, 1);

      const siteResetRes = await fetch(`${baseUrl}/api/portal/site-settings`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({ resetToDefaults: true }),
      });
      assert.equal(siteResetRes.status, 200);
    } finally {
      await new Promise<void>((resolve, reject) =>
        server.close((err) => (err ? reject(err) : resolve()))
      );
    }
  });
});

test('Seeded sales team appears on public catalog and blocks sign-in until Admin sets password manually', async () => {
  await withTempDir(async (dir) => {
    const app = express();
    app.use(
      '/api',
      createPortalRouter({
        dbFilePath: path.join(dir, 'db.json'),
        uploadDir: path.join(dir, 'uploads'),
        envAdminUser: 'admin.master',
        envAdminPass: 'StrongMasterPass!2026',
        seedDefaultSalesTeam: true,
      })
    );

    const server = http.createServer(app);
    await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));

    try {
      const addr = server.address();
      assert.ok(addr && typeof addr === 'object');
      const baseUrl = `http://127.0.0.1:${addr.port}`;

      // 1. Public catalog immediately shows all 7 reps
      const catRes = await fetch(`${baseUrl}/api/catalog`);
      assert.equal(catRes.status, 200);
      const catJson = (await catRes.json()) as {
        salesTeam: { id: string; displayName: string; whatsappUrl: string }[];
      };
      assert.equal(catJson.salesTeam.length, 7);
      assert.ok(catJson.salesTeam.some((r) => r.displayName === 'Sethunya Ry Agri' && r.whatsappUrl === 'https://wa.me/26777587774'));
      assert.ok(catJson.salesTeam.some((r) => r.displayName === 'Tshephang Ry Agri' && r.whatsappUrl === 'https://wa.me/26775777191'));

      // 2. Login blocked until Admin sets password manually
      const pendingLoginRes = await fetch(`${baseUrl}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: 'sethunyaryagri', password: 'AnyPassword123!' }),
      });
      assert.equal(pendingLoginRes.status, 401);
      const pendingErr = (await pendingLoginRes.json()) as { error: string };
      assert.match(pendingErr.error, /Password not set yet/i);

      // 3. Admin signs in, lists staff (passwordSet: false), sets password manually for ontyryagri
      const adminLoginRes = await fetch(`${baseUrl}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: 'admin.master', password: 'StrongMasterPass!2026' }),
      });
      assert.equal(adminLoginRes.status, 200);
      const { token: adminToken } = (await adminLoginRes.json()) as { token: string };

      const staffRes = await fetch(`${baseUrl}/api/portal/staff`, {
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      assert.equal(staffRes.status, 200);
      const staffJson = (await staffRes.json()) as {
        users: { id: string; username: string; passwordSet?: boolean }[];
      };
      const onty = staffJson.users.find((u) => u.username === 'ontyryagri');
      assert.ok(onty);
      assert.equal(onty.passwordSet, false);

      const setPassRes = await fetch(`${baseUrl}/api/portal/staff/${onty.id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({ newPassword: 'OntyManualPass!2026' }),
      });
      assert.equal(setPassRes.status, 200);
      const setPassJson = (await setPassRes.json()) as { user: { passwordSet?: boolean } };
      assert.equal(setPassJson.user.passwordSet, true);

      // 4. ontyryagri can now sign in with the manually configured password
      const ontyLoginRes = await fetch(`${baseUrl}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: 'ontyryagri', password: 'OntyManualPass!2026' }),
      });
      assert.equal(ontyLoginRes.status, 200);
    } finally {
      await new Promise<void>((resolve, reject) =>
        server.close((err) => (err ? reject(err) : resolve()))
      );
    }
  });
});

test('API exposes Oodi inventory yard and supports staff self profile photo, custom password, and admin reset', async () => {
  await withTempDir(async (dir) => {
    const app = express();
    app.use(
      '/api',
      createPortalRouter({
        dbFilePath: path.join(dir, 'db.json'),
        uploadDir: path.join(dir, 'uploads'),
        envAdminUser: 'admin.master',
        envAdminPass: 'StrongMasterPass!2026',
        seedDefaultSalesTeam: true,
      })
    );

    const server = http.createServer(app);
    await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));

    try {
      const addr = server.address();
      assert.ok(addr && typeof addr === 'object');
      const baseUrl = `http://127.0.0.1:${addr.port}`;

      // 1. Public catalog includes Oodi, Botswana with WhatsApp +267 71 810 774
      const catRes = await fetch(`${baseUrl}/api/catalog`);
      assert.equal(catRes.status, 200);
      const catJson = (await catRes.json()) as {
        branches: { name: string; whatsapp?: string }[];
      };
      const oodi = catJson.branches.find((b) => b.name === 'Oodi, Botswana');
      assert.ok(oodi);
      assert.equal(oodi.whatsapp, '+267 71 810 774');

      // 2. Admin sets initial password for kebaryagri
      const adminLoginRes = await fetch(`${baseUrl}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: 'admin.master', password: 'StrongMasterPass!2026' }),
      });
      const { token: adminToken } = (await adminLoginRes.json()) as { token: string };

      const staffListRes = await fetch(`${baseUrl}/api/portal/staff`, {
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      const { users } = (await staffListRes.json()) as {
        users: { id: string; username: string }[];
      };
      const keba = users.find((u) => u.username === 'kebaryagri')!;

      await fetch(`${baseUrl}/api/portal/staff/${keba.id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({ newPassword: 'InitialTemp!2026' }),
      });

      // 3. Keba logs in, updates own profile picture via /api/portal/me (role escalation ignored), and customizes password
      const kebaLoginRes = await fetch(`${baseUrl}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: 'kebaryagri', password: 'InitialTemp!2026' }),
      });
      assert.equal(kebaLoginRes.status, 200);
      const { token: kebaToken } = (await kebaLoginRes.json()) as { token: string };

      const profileRes = await fetch(`${baseUrl}/api/portal/me`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${kebaToken}`,
        },
        body: JSON.stringify({
          photoUrl: '/uploads/keba-avatar.png',
          branch: 'Oodi, Botswana',
          role: 'admin',
          active: false,
        }),
      });
      assert.equal(profileRes.status, 200);
      const profileJson = (await profileRes.json()) as {
        user: { photoUrl?: string; branch: string; role: string; active: boolean };
      };
      assert.equal(profileJson.user.photoUrl, '/uploads/keba-avatar.png');
      assert.equal(profileJson.user.branch, 'Oodi, Botswana');
      assert.equal(profileJson.user.role, 'staff');
      assert.equal(profileJson.user.active, true);

      // Verify public sales team immediately shows Keba's uploaded profile photo
      const catAfterProfile = (await (await fetch(`${baseUrl}/api/catalog`)).json()) as {
        salesTeam: { username?: string; displayName: string; photoUrl?: string; branch: string }[];
      };
      const publicKeba = catAfterProfile.salesTeam.find((r) => r.displayName === 'Keba Ry Agri');
      assert.equal(publicKeba?.photoUrl, '/uploads/keba-avatar.png');
      assert.equal(publicKeba?.branch, 'Oodi, Botswana');

      // Staff member customizes own password
      const customPassRes = await fetch(`${baseUrl}/api/auth/change-password`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${kebaToken}`,
        },
        body: JSON.stringify({
          currentPassword: 'InitialTemp!2026',
          newPassword: 'KebaCustom!2026',
        }),
      });
      assert.equal(customPassRes.status, 200);

      // Login with customized password succeeds; old fails
      const failOld = await fetch(`${baseUrl}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: 'kebaryagri', password: 'InitialTemp!2026' }),
      });
      assert.equal(failOld.status, 401);

      const okCustom = await fetch(`${baseUrl}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: 'kebaryagri', password: 'KebaCustom!2026' }),
      });
      assert.equal(okCustom.status, 200);

      // 4. Admin can still reset forgotten password anytime
      const adminResetRes = await fetch(`${baseUrl}/api/portal/staff/${keba.id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({ newPassword: 'AdminReset!2026' }),
      });
      assert.equal(adminResetRes.status, 200);

      const okReset = await fetch(`${baseUrl}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: 'kebaryagri', password: 'AdminReset!2026' }),
      });
      assert.equal(okReset.status, 200);
    } finally {
      await new Promise<void>((resolve, reject) =>
        server.close((err) => (err ? reject(err) : resolve()))
      );
    }
  });
});
