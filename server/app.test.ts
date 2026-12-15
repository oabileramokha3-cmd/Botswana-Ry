import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import express from 'express';
import handler, { normalizeVercelUrl } from '../api/index.ts';
import { createPortalRouter } from './app.ts';

async function withTempDir(fn: (dir: string) => Promise<void>) {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'ryagri-app-test-'));
  try {
    await fn(dir);
  } finally {
    await fs.rm(dir, { recursive: true, force: true });
  }
}

test('normalizeVercelUrl rewrites Vercel __route query params while keeping extra query params', () => {
  assert.equal(normalizeVercelUrl('/api/index?__route=auth/status'), '/auth/status');
  assert.equal(
    normalizeVercelUrl('/api/index?__route=portal/requests&filter=new'),
    '/portal/requests?filter=new'
  );
  assert.equal(normalizeVercelUrl('/api/auth/login'), '/api/auth/login');
});

test('Vercel serverless handler serves /api/index?__route=auth/status and /catalog without 404', async () => {
  const server = http.createServer(handler);
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  try {
    const addr = server.address();
    assert.ok(addr && typeof addr === 'object');
    const baseUrl = `http://127.0.0.1:${addr.port}`;

    const statusRes = await fetch(`${baseUrl}/api/index?__route=auth/status`);
    assert.equal(statusRes.status, 200);
    const statusJson = (await statusRes.json()) as {
      loginOnly: boolean;
      portalConfigured: boolean;
    };
    assert.equal(statusJson.loginOnly, true);
    assert.equal(typeof statusJson.portalConfigured, 'boolean');

    const catalogRes = await fetch(`${baseUrl}/api/index?__route=catalog`);
    assert.equal(catalogRes.status, 200);
    const catalogJson = (await catalogRes.json()) as { inventory: unknown[] };
    assert.ok(Array.isArray(catalogJson.inventory) && catalogJson.inventory.length > 0);
  } finally {
    await new Promise<void>((resolve, reject) =>
      server.close((err) => (err ? reject(err) : resolve()))
    );
  }
});

test('Portal router enforces login-only access, rejects bootstrap/unregistered login, and enforces RBAC', async () => {
  await withTempDir(async (dir) => {
    const app = express();
    app.use(
      '/api',
      createPortalRouter({
        dbFilePath: path.join(dir, 'db.json'),
        uploadDir: path.join(dir, 'uploads'),
        sessionSecret: 'test-session-secret-with-plenty-of-entropy-123456',
        envAdminUser: 'owner.test',
        envAdminPass: 'StrongOwnerPass!2026',
      })
    );

    const server = http.createServer(app);
    await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));

    try {
      const addr = server.address();
      assert.ok(addr && typeof addr === 'object');
      const baseUrl = `http://127.0.0.1:${addr.port}`;

      // 1. Public bootstrap/self-registration must always be forbidden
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

      // 2. Unregistered credentials fail with 401
      const badLoginRes = await fetch(`${baseUrl}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: 'random.visitor',
          password: 'WrongPassword123!',
        }),
      });
      assert.equal(badLoginRes.status, 401);

      // 3. Unauthenticated access to portal requests fails with 401
      const unauthPortalRes = await fetch(`${baseUrl}/api/portal/requests`);
      assert.equal(unauthPortalRes.status, 401);

      // 4. Registered owner login succeeds and receives Bearer token
      const ownerLoginRes = await fetch(`${baseUrl}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: 'owner.test',
          password: 'StrongOwnerPass!2026',
        }),
      });
      assert.equal(ownerLoginRes.status, 200);
      const ownerLoginJson = (await ownerLoginRes.json()) as {
        token: string;
        user: { role: string };
      };
      assert.equal(ownerLoginJson.user.role, 'owner');
      assert.ok(ownerLoginJson.token.length > 20);

      // 5. Owner creates a staff account
      const createStaffRes = await fetch(`${baseUrl}/api/portal/staff`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${ownerLoginJson.token}`,
        },
        body: JSON.stringify({
          username: 'kabo.sales',
          displayName: 'Kabo M.',
          password: 'StaffPassword!2026',
          role: 'staff',
          branch: 'Mmamashia HQ',
        }),
      });
      assert.equal(createStaffRes.status, 201);

      // 6. Staff account signs in and can access inquiries but is denied owner-only endpoints (403)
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

      const staffStaffListRes = await fetch(`${baseUrl}/api/portal/staff`, {
        headers: { Authorization: `Bearer ${staffLoginJson.token}` },
      });
      assert.equal(staffStaffListRes.status, 403);

      const staffDeleteItemRes = await fetch(`${baseUrl}/api/portal/inventory/wheeled-tractor-rn-rk-rd`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${staffLoginJson.token}` },
      });
      assert.equal(staffDeleteItemRes.status, 403);
    } finally {
      await new Promise<void>((resolve, reject) =>
        server.close((err) => (err ? reject(err) : resolve()))
      );
    }
  });
});
