import assert from 'node:assert/strict';
import http from 'node:http';
import test from 'node:test';
import handler, { normalizeVercelUrl } from '../api/index.ts';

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
    const statusJson = (await statusRes.json()) as { needsBootstrap: boolean };
    assert.equal(typeof statusJson.needsBootstrap, 'boolean');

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
