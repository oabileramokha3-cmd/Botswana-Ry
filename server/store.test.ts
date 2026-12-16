import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { hashPassword, verifyPassword } from './auth.ts';
import { PortalStore } from './store.ts';
import { sanitizeImageUrl, saveUploadedImage } from './uploads.ts';

async function withTempDir(fn: (dir: string) => Promise<void>) {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'ryagri-test-'));
  try {
    await fn(dir);
  } finally {
    await fs.rm(dir, { recursive: true, force: true });
  }
}

test('PortalStore handles initial admin CLI registration, staff accounts, password resets, and safety invariants', async () => {
  await withTempDir(async (dir) => {
    const store = new PortalStore(path.join(dir, 'db.json'));
    assert.equal(await store.hasAnyUsers(), false);

    const admin = await store.registerInitialAdmin({
      username: 'PortalAdmin',
      displayName: 'RY AGRI Admin',
      password: 'AdminPass2026!',
    });
    assert.equal(admin.username, 'portaladmin');
    assert.equal(admin.role, 'admin');
    assert.equal(await store.hasAnyUsers(), true);

    await assert.rejects(
      store.registerInitialAdmin({
        username: 'attacker',
        displayName: 'Attacker',
        password: 'Password123!',
      }),
      /already been configured/i
    );

    const staff = await store.createUser(
      {
        username: 'thabo.sales',
        displayName: 'Thabo Moeng',
        password: 'StaffPass123!',
        role: 'staff',
        branch: 'Mmamashia HQ',
      },
      admin.username
    );
    assert.equal(staff.role, 'staff');

    const storedStaff = await store.findUserByUsername('thabo.sales');
    assert.ok(storedStaff);
    assert.equal(await verifyPassword('StaffPass123!', storedStaff.passwordHash), true);

    await store.updateUser(staff.id, { newPassword: 'NewStaff999!' }, admin.id);
    const updatedStaff = await store.findUserById(staff.id);
    assert.ok(updatedStaff);
    assert.equal(await verifyPassword('NewStaff999!', updatedStaff.passwordHash), true);

    await assert.rejects(
      store.updateUser(admin.id, { active: false }, staff.id),
      /last active admin/i
    );
  });
});

test('PortalStore migrates legacy Unsplash DBs to the authentic 2026 PDF catalog while keeping users, requests, and uploaded items', async () => {
  await withTempDir(async (dir) => {
    const dbPath = path.join(dir, 'db.json');
    const passwordHash = await hashPassword('SavedOwner2026!');
    await fs.writeFile(
      dbPath,
      JSON.stringify({
        users: [
          {
            id: 'u-1',
            username: 'saved.owner',
            displayName: 'Saved Owner',
            role: 'owner',
            branch: 'Mmamashia HQ',
            active: true,
            createdAt: '2026-01-01T00:00:00.000Z',
            updatedAt: '2026-01-01T00:00:00.000Z',
            createdBy: 'cli',
            passwordHash,
          },
        ],
        inventory: [
          {
            id: 'legacy-unsplash-item',
            name: 'Legacy Tractor',
            model: 'OLD-100',
            category: 'tractors',
            categoryLabel: 'Tractors',
            condition: 'Brand New',
            year: 2024,
            priceBWP: 500000,
            stockStatus: 'In Stock - Gaborone',
            location: 'Gaborone',
            images: ['https://images.unsplash.com/photo-12345'],
            featured: true,
            tagline: 'Old',
            shortDescription: 'Old',
            overview: 'Old',
            keyFeatures: [],
            idealFor: 'Old',
            specs: { warranty: '1 Year' },
          },
          {
            id: 'custom-yard-upload',
            name: 'Custom Yard Unit',
            model: 'CUST-1',
            category: 'loaders',
            categoryLabel: 'Loaders & Excavators',
            condition: 'Certified Pre-Owned',
            year: 2025,
            priceBWP: 280000,
            stockStatus: 'In Stock - Mmamashia',
            location: 'Mmamashia',
            images: ['/uploads/yard-unit.jpg'],
            featured: false,
            tagline: 'Yard unit',
            shortDescription: 'Yard unit',
            overview: 'Yard unit',
            keyFeatures: ['Inspected'],
            idealFor: 'Loading',
            specs: { warranty: '6 Months' },
          },
        ],
        branches: [],
        inquiries: [{ id: 'inq-1', referenceId: 'RY-BW-2026-0001' }],
        serviceRequests: [{ id: 'srv-1', referenceId: 'RY-SRV-2026-0001' }],
      })
    );

    const store = new PortalStore(dbPath);
    const inventory = await store.getInventory();
    assert.ok(inventory.some((it) => it.id === 'custom-yard-upload'));
    assert.ok(inventory.some((it) => it.id === 'wheeled-tractor-rn-rk-rd'));
    assert.equal(
      inventory.some((it) => it.images.some((u) => u.includes('unsplash.com'))),
      false
    );

    const users = await store.listUsersPublic();
    assert.equal(users.length, 1);
    assert.equal(users[0].username, 'saved.owner');
    assert.equal((await store.listInquiries()).length, 1);
    assert.equal((await store.listServiceRequests()).length, 1);
  });
});

test('PortalStore persists customer inquiries, service requests, and machinery picture edits', async () => {
  await withTempDir(async (dir) => {
    const store = new PortalStore(path.join(dir, 'db.json'));

    const inquiry = await store.createInquiry({
      fullName: 'Kagiso Sebina',
      phone: '+267 74 448 655',
      email: 'kagiso@farm.bw',
      district: 'Chobe (Pandamatenga Commercial Hub, Kasane)',
      farmingType: 'Commercial Arable',
      machineryId: 'wheeled-tractor-rn-rk-rd',
      machineryName: 'RY AGRI Wheeled 4WD Tractors (RN904 / RK754 / RD504)',
      inquiryType: 'CEDA / NDB Pro-Forma Invoice',
      notes: 'Need CEDA pro-forma with DH-18 offset harrow.',
    });
    assert.match(inquiry.referenceId, /^RY-BW-\d{4}-\d{4}$/);

    const updatedInquiry = await store.updateInquiry(inquiry.id, {
      status: 'Quoted',
      assignedTo: 'Thabo',
      internalNotes: 'Sent pro-forma PDF',
    });
    assert.equal(updatedInquiry.status, 'Quoted');
    assert.equal(updatedInquiry.assignedTo, 'Thabo');

    const srv = await store.createServiceRequest({
      name: 'Panda Farms',
      phone: '+267 71 889 900',
      district: 'Chobe',
      machineModel: 'RN904',
      serviceType: 'Urgent Breakdown',
      description: 'Need hydraulic hose replacement.',
    });
    assert.match(srv.referenceId, /^RY-SRV-\d{4}-\d{4}$/);

    const inventory = await store.getInventory();
    const first = inventory[0];
    const updatedItem = await store.updateMachinery(first.id, {
      priceBWP: 915000,
      isPriceOnRequest: false,
      images: ['/uploads/new-tractor-cover.jpg', ...first.images],
    });
    assert.equal(updatedItem.priceBWP, 915000);
    assert.equal(updatedItem.images[0], '/uploads/new-tractor-cover.jpg');
  });
});

test('saveUploadedImage verifies image magic bytes and sanitizes image URLs', async () => {
  await withTempDir(async (dir) => {
    const validPng = Buffer.from([
      0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a,
      0x00, 0x00, 0x00, 0x0d, 0x49, 0x48, 0x44, 0x52,
    ]);
    const saved = await saveUploadedImage(
      dir,
      `data:image/png;base64,${validPng.toString('base64')}`
    );
    assert.match(saved.publicUrl, /^\/uploads\/[0-9a-f-]+\.png$/);

    const fakePayload = Buffer.from('<script>alert(1)</script>').toString('base64');
    await assert.rejects(
      saveUploadedImage(dir, `data:image/png;base64,${fakePayload}`),
      /Unsupported or corrupted image file/i
    );

    assert.equal(sanitizeImageUrl('https://example.com/tractor.jpg'), 'https://example.com/tractor.jpg');
    assert.equal(sanitizeImageUrl('/uploads/test.png'), '/uploads/test.png');
    assert.equal(sanitizeImageUrl('/assets/catalog/tractor-rn-rk-rd.jpg'), '/assets/catalog/tractor-rn-rk-rd.jpg');
    assert.equal(sanitizeImageUrl('javascript:alert(1)'), null);
    assert.equal(sanitizeImageUrl('/uploads/../secret.json'), null);
  });
});
