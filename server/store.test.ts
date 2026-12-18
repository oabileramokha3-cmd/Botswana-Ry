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
    assert.equal(branches.length, 5);
    assert.match(branches[0].name, /Mmamashia Main Warehouse/i);
    assert.equal(branches[1].name, 'Kang, Botswana');
    assert.equal(branches[1].phone, '');
    assert.equal(branches[2].name, 'Francistown, Botswana');
    assert.equal(branches[3].name, 'Palapye, Botswana');
    assert.equal(branches[4].name, 'Oodi, Botswana');
    assert.equal(branches[4].whatsapp, '+267 71 810 774');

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
    assert.equal(sanitizeWhatsAppUrl('', '72 945 695'), 'https://wa.me/26772945695');
    assert.equal(sanitizeWhatsAppUrl('javascript:alert(1)', '+267 74 448 655'), 'https://wa.me/26774448655');
    assert.equal(sanitizeWhatsAppUrl('https://wa.me/26771000000', ''), 'https://wa.me/26771000000');
  });
});

test('PortalStore enforces individual quote routing, taken locks, activity lifecycle, and full site settings reset', async () => {
  await withTempDir(async (dir) => {
    const store = new PortalStore(path.join(dir, 'db.json'));

    const admin = await store.registerInitialAdmin({
      username: 'main.admin',
      displayName: 'Dealership Admin',
      password: 'AdminPassword2026!',
    });

    const repA = await store.createUser(
      {
        username: 'rep.a',
        displayName: 'Neo M.',
        password: 'StaffPassword1!',
        role: 'staff',
        branch: 'Mmamashia Main Warehouse & Head Office',
        showOnWebsite: true,
      },
      admin.username
    );

    const repB = await store.createUser(
      {
        username: 'rep.b',
        displayName: 'Tshepo K.',
        password: 'StaffPassword2!',
        role: 'staff',
        branch: 'Francistown, Botswana',
        showOnWebsite: true,
      },
      admin.username
    );

    // Activity lifecycle: login -> heartbeat -> logout
    const afterLogin = await store.recordUserActivity(repA.id, 'login');
    assert.ok(afterLogin?.lastLoginAt);
    assert.ok(afterLogin?.sessionStartedAt);
    assert.ok(afterLogin?.lastActiveAt);
    assert.equal(afterLogin?.loggedOutAt, undefined);

    const afterHeartbeat = await store.recordUserActivity(repA.id, 'heartbeat');
    assert.ok(afterHeartbeat?.lastActiveAt);

    const afterLogout = await store.recordUserActivity(repA.id, 'logout');
    assert.ok(afterLogout?.loggedOutAt);

    // Individual inquiry directed to repA: auto-locked to repA, hidden from repB, visible to repA & Admin
    const individualInq = await store.createInquiry({
      fullName: 'Lorato Farmer',
      phone: '+267 74 555 001',
      email: 'lorato@farm.bw',
      district: 'Kgatleng (Mochudi, Oodi, Mmamashia)',
      farmingType: 'Commercial Arable',
      machineryId: 'wheeled-tractor-rn-rk-rd',
      preferredSalesId: repA.id,
      inquiryType: 'Instant Price Quote',
      notes: 'Direct request for Neo',
    });
    assert.equal(individualInq.takenById, repA.id);
    assert.equal(individualInq.takenByName, 'Neo M.');

    // General inquiry: visible to all, initially unclaimed
    const generalInq = await store.createInquiry({
      fullName: 'Kabelo Ranch',
      phone: '+267 74 555 002',
      email: 'kabelo@farm.bw',
      district: 'Central (Mahalapye, Palapye, Serowe, Bobonong, Tuli Block)',
      farmingType: 'Cattle Ranching',
      machineryId: 'wheeled-tractor-rn-rk-rd',
      inquiryType: 'Pro-Forma Invoice (Bank / CEDA / NDB)',
      notes: 'General quote request',
    });
    assert.equal(generalInq.takenById, '');

    const repAList = await store.listInquiriesForUser(repA);
    const repBList = await store.listInquiriesForUser(repB);
    const adminList = await store.listInquiriesForUser(admin);
    assert.equal(repAList.length, 2);
    assert.equal(adminList.length, 2);
    assert.equal(repBList.length, 1);
    assert.equal(repBList[0].id, generalInq.id);

    // Rep B and Admin cannot assist repA's directed inquiry
    await assert.rejects(
      store.updateInquiry(individualInq.id, { status: 'Contacted' }, repB),
      /directed exclusively to Neo M\./i
    );
    await assert.rejects(
      store.updateInquiry(individualInq.id, { status: 'Contacted' }, admin),
      /directed exclusively to Neo M\./i
    );

    // Rep B claims general inquiry -> locked to Rep B -> Rep A and Admin are blocked
    const claimedGeneral = await store.claimInquiry(generalInq.id, repB);
    assert.equal(claimedGeneral.takenById, repB.id);
    assert.equal(claimedGeneral.takenByName, 'Tshepo K.');

    await assert.rejects(
      store.claimInquiry(generalInq.id, repA),
      /already taken by Tshepo K\./i
    );
    await assert.rejects(
      store.updateInquiry(generalInq.id, { internalNotes: 'Hijack' }, admin),
      /already taken by Tshepo K\./i
    );

    const updatedByOwner = await store.updateInquiry(
      generalInq.id,
      { status: 'Contacted', internalNotes: 'Called customer.' },
      repB
    );
    assert.equal(updatedByOwner.status, 'Contacted');

    // Full SiteSettings update + validation + resetToDefaults
    await assert.rejects(
      store.updateSiteSettings({ websiteUrl: 'javascript:alert(1)' }, admin.username),
      /http:\/\/ or https:\/\//i
    );

    const updatedSite = await store.updateSiteSettings(
      {
        companyName: 'RY AGRI BOTSWANA HQ',
        phoneDisplay: '+267 74 999 000',
        heroHeadlinePrefix: 'CUSTOM HEADLINE',
        faqs: [{ question: 'Do you deliver to Kang?', answer: 'Yes, weekly dispatch.' }],
      },
      admin.username
    );
    assert.equal(updatedSite.companyName, 'RY AGRI BOTSWANA HQ');
    assert.equal(updatedSite.phoneDisplay, '+267 74 999 000');
    assert.equal(updatedSite.heroHeadlinePrefix, 'CUSTOM HEADLINE');
    assert.equal(updatedSite.faqs?.length, 1);

    const resetSite = await store.updateSiteSettings({ resetToDefaults: true }, admin.username);
    assert.equal(resetSite.companyName, 'RY AGRI Botswana');
    assert.ok((resetSite.faqs?.length ?? 0) >= 4);
  });
});

test('PortalStore seeds the 7 Botswana sales team reps without default passwords and supports manual Admin password setup', async () => {
  await withTempDir(async (dir) => {
    const dbPath = path.join(dir, 'db.json');
    const store = new PortalStore(dbPath, { seedDefaultSalesTeam: true });

    const publicTeam = await store.listPublicSalesTeam();
    assert.equal(publicTeam.length, 7);
    assert.deepEqual(
      publicTeam.map((r) => r.displayName),
      [
        'Sethunya Ry Agri',
        'Onty Ry Agri',
        'Bantsi Ry Agri',
        'Modiri Ry Agri',
        'Tjido Ry Agri',
        'Keba Ry Agri',
        'Tshephang Ry Agri',
      ]
    );
    assert.equal(publicTeam[0].whatsappUrl, 'https://wa.me/26777587774');
    assert.equal(publicTeam[2].whatsappUrl, 'https://wa.me/26772945695');
    assert.equal(publicTeam[4].whatsappUrl, 'https://wa.me/26777456191');
    assert.equal(publicTeam[6].whatsappUrl, 'https://wa.me/26775777191');

    const staffList = await store.listUsersPublic();
    assert.deepEqual(
      staffList.map((u) => u.username),
      [
        'sethunyaryagri',
        'ontyryagri',
        'bantsiryagri',
        'modiriryagri',
        'tjidoryagri',
        'kebaryagri',
        'tshepangryagri',
      ]
    );
    assert.ok(staffList.every((u) => u.passwordSet === false));
    assert.equal(await store.hasAnyUsers(), false);

    // Pre-seeded accounts cannot verify any password until Admin manually sets one
    const rawSethunya = await store.findUserByUsername('sethunyaryagri');
    assert.ok(rawSethunya);
    assert.equal(await verifyPassword('sethunyaryagri', rawSethunya.passwordHash), false);
    assert.equal(await verifyPassword('Password123!', rawSethunya.passwordHash), false);

    // CLI initial admin registration still works alongside seeded sales team
    const admin = await store.registerInitialAdmin({
      username: 'ryagri.admin',
      displayName: 'Dealership Admin',
      password: 'AdminPassword2026!',
    });
    assert.equal(await store.hasAnyUsers(), true);

    // Admin manually sets password for Sethunya
    const updatedSethunya = await store.updateUser(
      rawSethunya.id,
      { newPassword: 'SethunyaPass!2026' },
      admin.id
    );
    assert.equal(updatedSethunya.passwordSet, true);
    const verifiedRecord = await store.findUserById(rawSethunya.id);
    assert.ok(verifiedRecord);
    assert.equal(await verifyPassword('SethunyaPass!2026', verifiedRecord.passwordHash), true);

    // Deleting a seeded rep persists across fresh store reload (not re-seeded)
    await store.deleteUser(staffList[6].id, admin.id);
    const reloadedStore = new PortalStore(dbPath, { seedDefaultSalesTeam: true });
    const reloadedTeam = await reloadedStore.listPublicSalesTeam();
    assert.equal(reloadedTeam.length, 6);
  });
});

test('PortalStore.updateOwnProfile allows staff to set their photo & WhatsApp without altering role or username', async () => {
  await withTempDir(async (dir) => {
    const store = new PortalStore(path.join(dir, 'db.json'));
    const admin = await store.registerInitialAdmin({
      username: 'main.admin',
      displayName: 'Dealership Admin',
      password: 'AdminPassword2026!',
    });
    const rep = await store.createUser(
      {
        username: 'modiriryagri',
        displayName: 'Modiri Ry Agri',
        password: 'InitialPassword!2026',
        role: 'staff',
        branch: 'Oodi, Botswana',
        whatsapp: '+267 74 788 209',
        showOnWebsite: true,
      },
      admin.username
    );

    const updated = await store.updateOwnProfile(rep.id, {
      photoUrl: '/uploads/modiri-profile.jpg',
      whatsapp: '+267 71 810 774',
      branch: 'Oodi, Botswana',
      title: 'Oodi Yard Specialist',
    });

    assert.equal(updated.photoUrl, '/uploads/modiri-profile.jpg');
    assert.equal(updated.whatsapp, '+267 71 810 774');
    assert.equal(updated.whatsappLink, 'https://wa.me/26771810774');
    assert.equal(updated.branch, 'Oodi, Botswana');
    assert.equal(updated.role, 'staff');
    assert.equal(updated.username, 'modiriryagri');

    const publicTeam = await store.listPublicSalesTeam();
    assert.equal(publicTeam[0].photoUrl, '/uploads/modiri-profile.jpg');
    assert.equal(publicTeam[0].whatsappUrl, 'https://wa.me/26771810774');
  });
});
