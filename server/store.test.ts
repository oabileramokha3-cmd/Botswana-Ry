import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { hashPassword, verifyPassword } from './auth.ts';
import { PortalStore } from './store.ts';
import {
  sanitizeImageUrl,
  sanitizeWhatsAppUrl,
  saveUploadedImage,
  saveUploadedQuoteFile,
} from './uploads.ts';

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
        branch: 'Mmamashia Main Warehouse & Head Office',
        title: 'Senior Tractor Sales',
        photoUrl: '/uploads/thabo.jpg',
        whatsapp: '+267 74 448 655',
        showOnWebsite: true,
      },
      admin.username
    );
    assert.equal(staff.role, 'staff');
    assert.equal(staff.showOnWebsite, true);

    const publicTeam = await store.listPublicSalesTeam();
    assert.equal(publicTeam.length, 1);
    assert.equal(publicTeam[0].displayName, 'Thabo Moeng');
    assert.equal(publicTeam[0].whatsappUrl, 'https://wa.me/26774448655');
    assert.equal('passwordHash' in publicTeam[0], false);
    assert.equal('username' in publicTeam[0], false);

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

test('PortalStore migrates legacy DBs to Mmamashia Main Warehouse + Kang, Francistown, Palapye while preserving records', async () => {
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

    const branches = await store.getBranches();
    assert.equal(branches.length, 4);
    assert.match(branches[0].name, /Mmamashia Main Warehouse/i);
    assert.equal(branches[1].name, 'Kang, Botswana');
    assert.equal(branches[1].phone, '');
    assert.equal(branches[2].name, 'Francistown, Botswana');
    assert.equal(branches[3].name, 'Palapye, Botswana');

    const updatedKang = await store.updateBranch(1, {
      phone: '+267 651 0100',
      whatsapp: '+267 74 000 111',
    });
    assert.equal(updatedKang.phone, '+267 651 0100');
    assert.equal(updatedKang.whatsapp, '+267 74 000 111');

    const users = await store.listUsersPublic();
    assert.equal(users.length, 1);
    assert.equal(users[0].username, 'saved.owner');
    assert.equal((await store.listInquiries()).length, 1);
    assert.equal((await store.listServiceRequests()).length, 1);
    assert.equal((await store.listReviews()).length, 0);
  });
});

test('PortalStore persists inquiries, sales routing, siteSettings, and customer reviews (blank start)', async () => {
  await withTempDir(async (dir) => {
    const store = new PortalStore(path.join(dir, 'db.json'));

    const admin = await store.registerInitialAdmin({
      username: 'admin.user',
      displayName: 'Admin',
      password: 'AdminPass2026!',
    });
    const rep = await store.createUser(
      {
        username: 'lesego.sales',
        displayName: 'Lesego K.',
        password: 'StaffPassword2026!',
        role: 'staff',
        branch: 'Palapye, Botswana',
        whatsapp: '+267 74 111 222',
        showOnWebsite: true,
      },
      admin.username
    );

    const inquiry = await store.createInquiry({
      fullName: 'Kagiso Sebina',
      phone: '+267 74 448 655',
      email: 'kagiso@farm.bw',
      district: 'Central (Mahalapye, Palapye, Serowe, Bobonong, Tuli Block)',
      farmingType: 'Commercial Arable',
      machineryId: 'wheeled-tractor-rn-rk-rd',
      machineryName: 'RY AGRI Wheeled 4WD Tractors (RN904 / RK754 / RD504)',
      preferredSalesId: rep.id,
      inquiryType: 'Pro-Forma Invoice (Bank / CEDA / NDB)',
      notes: 'Need CEDA pro-forma with DH-18 offset harrow.',
    });
    assert.match(inquiry.referenceId, /^RY-BW-\d{4}-\d{4}$/);
    assert.equal(inquiry.assignedTo, 'Lesego K.');
    assert.equal(inquiry.preferredSalesId, rep.id);

    const updatedSite = await store.updateSiteSettings(
      { heroBackgroundUrl: '/uploads/custom-hero.jpg' },
      admin.username
    );
    assert.equal(updatedSite.heroBackgroundUrl, '/uploads/custom-hero.jpg');

    // Reviews start blank
    assert.equal((await store.listReviews()).length, 0);
    const createdReview = await store.createReview({
      author: 'Oabile Farm',
      location: 'Palapye, Botswana',
      equipmentPurchased: 'TB754 Tractor',
      rating: 5,
      text: 'Fast delivery and reliable tractor performance.',
    });
    assert.equal((await store.listReviews()).length, 1);
    assert.equal(createdReview.author, 'Oabile Farm');

    await store.deleteReview(createdReview.id);
    assert.equal((await store.listReviews()).length, 0);
  });
});

test('Upload validators enforce image/PDF magic bytes and safe URLs', async () => {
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

    const validPdf = Buffer.from('%PDF-1.4\n%fake pdf bytes for test\n%%EOF', 'utf8');
    const savedPdf = await saveUploadedQuoteFile(
      dir,
      `data:application/pdf;base64,${validPdf.toString('base64')}`,
      'RY-Quote-001.pdf'
    );
    assert.match(savedPdf.publicUrl, /^\/uploads\/quotes\/[0-9a-f-]+\.pdf$/);
    assert.equal(savedPdf.contentType, 'application/pdf');

    const fakePayload = Buffer.from('<script>alert(1)</script>').toString('base64');
    await assert.rejects(
      saveUploadedImage(dir, `data:image/png;base64,${fakePayload}`),
      /Unsupported or corrupted image file/i
    );
    await assert.rejects(
      saveUploadedQuoteFile(dir, `data:application/pdf;base64,${fakePayload}`, 'evil.pdf'),
      /Unsupported quotation file format/i
    );

    assert.equal(sanitizeImageUrl('https://example.com/tractor.jpg'), 'https://example.com/tractor.jpg');
    assert.equal(sanitizeImageUrl('/uploads/test.png'), '/uploads/test.png');
    assert.equal(sanitizeImageUrl('javascript:alert(1)'), null);
    assert.equal(sanitizeImageUrl('/uploads/../secret.json'), null);

    assert.equal(sanitizeWhatsAppUrl('', '+267 74 448 655'), 'https://wa.me/26774448655');
    assert.equal(sanitizeWhatsAppUrl('javascript:alert(1)', '+267 74 448 655'), 'https://wa.me/26774448655');
    assert.equal(sanitizeWhatsAppUrl('https://wa.me/26771000000', ''), 'https://wa.me/26771000000');
  });
});
