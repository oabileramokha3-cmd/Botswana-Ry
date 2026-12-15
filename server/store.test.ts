import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { verifyPassword } from './auth.ts';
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

test('PortalStore handles owner bootstrap, staff accounts, password resets, and safety invariants', async () => {
  await withTempDir(async (dir) => {
    const store = new PortalStore(path.join(dir, 'db.json'));
    assert.equal(await store.hasAnyUsers(), false);

    const owner = await store.bootstrapOwner({
      username: 'OwnerAdmin',
      displayName: 'RY AGRI Owner',
      password: 'OwnerPass2026!',
    });
    assert.equal(owner.username, 'owneradmin');
    assert.equal(owner.role, 'owner');
    assert.equal(await store.hasAnyUsers(), true);

    await assert.rejects(
      store.bootstrapOwner({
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
      owner.username
    );
    assert.equal(staff.role, 'staff');

    const storedStaff = await store.findUserByUsername('thabo.sales');
    assert.ok(storedStaff);
    assert.equal(await verifyPassword('StaffPass123!', storedStaff.passwordHash), true);

    await store.updateUser(staff.id, { newPassword: 'NewStaff999!' }, owner.id);
    const updatedStaff = await store.findUserById(staff.id);
    assert.ok(updatedStaff);
    assert.equal(await verifyPassword('NewStaff999!', updatedStaff.passwordHash), true);

    await assert.rejects(
      store.updateUser(owner.id, { active: false }, staff.id),
      /last active owner/i
    );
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
      machineryId: 'ry-pro-185',
      machineryName: 'RY-Pro 185 Heavy Master 4WD Tractor',
      inquiryType: 'CEDA / NDB Pro-Forma Invoice',
      notes: 'Need CEDA pro-forma with 5-furrow plough.',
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
      machineModel: 'RY-185-HD',
      serviceType: 'Urgent Breakdown',
      description: 'Need hydraulic hose replacement.',
    });
    assert.match(srv.referenceId, /^RY-SRV-\d{4}-\d{4}$/);

    const inventory = await store.getInventory();
    const first = inventory[0];
    const updatedItem = await store.updateMachinery(first.id, {
      priceBWP: 915000,
      images: ['/uploads/new-tractor-cover.jpg', ...first.images],
    });
    assert.equal(updatedItem.priceBWP, 915000);
    assert.equal(updatedItem.images[0], '/uploads/new-tractor-cover.jpg');
  });
});

test('saveUploadedImage verifies image magic bytes and sanitizes image URLs', async () => {
  await withTempDir(async (dir) => {
    // Valid 1x1 PNG header + bytes
    const validPng = Buffer.from([
      0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a,
      0x00, 0x00, 0x00, 0x0d, 0x49, 0x48, 0x44, 0x52,
    ]);
    const saved = await saveUploadedImage(
      dir,
      `data:image/png;base64,${validPng.toString('base64')}`
    );
    assert.match(saved.publicUrl, /^\/uploads\/[0-9a-f-]+\.png$/);

    // Reject disguised HTML/script pretending to be PNG
    const fakePayload = Buffer.from('<script>alert(1)</script>').toString('base64');
    await assert.rejects(
      saveUploadedImage(dir, `data:image/png;base64,${fakePayload}`),
      /Unsupported or corrupted image file/i
    );

    assert.equal(sanitizeImageUrl('https://example.com/tractor.jpg'), 'https://example.com/tractor.jpg');
    assert.equal(sanitizeImageUrl('/uploads/test.png'), '/uploads/test.png');
    assert.equal(sanitizeImageUrl('javascript:alert(1)'), null);
    assert.equal(sanitizeImageUrl('/uploads/../secret.json'), null);
  });
});
