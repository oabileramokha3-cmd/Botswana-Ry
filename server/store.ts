import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { BOTSWANA_BRANCHES, INVENTORY_ITEMS } from '../src/data/inventory.ts';
import type {
  BranchLocation,
  CustomerInquiryRecord,
  CustomerReview,
  InquiryFormData,
  InquiryStatus,
  MachineryItem,
  PortalRole,
  PortalUserPublic,
  ReviewSubmissionPayload,
  SalesRepPublic,
  SentQuoteRecord,
  ServiceRequestPayload,
  ServiceRequestRecord,
  ServiceRequestStatus,
  SiteFaqItem,
  SiteServiceCard,
  SiteSettings,
} from '../src/types/index.ts';
import { DEFAULT_SALES_TEAM_SEED } from '../src/data/salesTeamSeed.ts';
import { USER_ACTIVE_THRESHOLD_MS } from '../src/utils/activity.ts';
import { DEFAULT_SITE_SETTINGS } from '../src/utils/siteDefaults.ts';
import {
  hashPassword,
  isAdminRole,
  normalizeUsername,
  validatePasswordStrength,
  validateUsername,
  verifyPassword,
} from './auth.ts';
import { sanitizeImageUrl, sanitizeSafeWebUrl, sanitizeWhatsAppUrl } from './uploads.ts';

export class PortalAccessError extends Error {
  readonly statusCode: number;
  constructor(message: string, statusCode = 403) {
    super(message);
    this.name = 'PortalAccessError';
    this.statusCode = statusCode;
  }
}

export interface StoredPortalUser extends PortalUserPublic {
  passwordHash: string;
}

const CATALOG_VERSION = 'ryagri-2026-v2';
const SALES_TEAM_SEED_VERSION = 'ryagri-sales-team-2026-v1';
const BRANCHES_SEED_VERSION = 'ryagri-branches-2026-oodi-v1';
export const PENDING_PASSWORD_HASH = 'PENDING_ADMIN_PASSWORD_SETUP';
export const DEFAULT_HERO_BACKGROUND_URL = DEFAULT_SITE_SETTINGS.heroBackgroundUrl;

interface PortalDatabase {
  catalogVersion?: string;
  salesTeamSeededVersion?: string;
  branchesSeededVersion?: string;
  users: StoredPortalUser[];
  inventory: MachineryItem[];
  branches: BranchLocation[];
  inquiries: CustomerInquiryRecord[];
  serviceRequests: ServiceRequestRecord[];
  reviews?: CustomerReview[];
  siteSettings?: SiteSettings;
}

function hasConfiguredPassword(passwordHash?: string): boolean {
  return Boolean(passwordHash && passwordHash.startsWith('scrypt$'));
}

function toPublicUser(user: StoredPortalUser): PortalUserPublic {
  const { passwordHash, ...rest } = user;
  return {
    ...rest,
    passwordSet: hasConfiguredPassword(passwordHash),
  };
}

function toSalesRepPublic(user: StoredPortalUser): SalesRepPublic {
  const whatsapp = (user.whatsapp || '').trim();
  const whatsappUrl = sanitizeWhatsAppUrl(user.whatsappLink, whatsapp);
  const cleanPhoto = user.photoUrl ? sanitizeImageUrl(user.photoUrl) || '' : '';
  return {
    id: user.id,
    displayName: user.displayName,
    title: (user.title || '').trim() || 'Machinery Sales Consultant',
    branch: user.branch || 'Mmamashia Main Warehouse',
    photoUrl: cleanPhoto,
    whatsapp,
    whatsappUrl,
  };
}

function cloneSeed<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

function isCustomUserListing(item: MachineryItem): boolean {
  const imgs = Array.isArray(item.images) ? item.images : [];
  if (imgs.some((u) => typeof u === 'string' && u.includes('images.unsplash.com'))) {
    return false;
  }
  return imgs.some((u) => typeof u === 'string' && u.startsWith('/uploads/'));
}

function cleanSettingText(raw: unknown, fallback: string, maxLen = 600): string {
  if (typeof raw !== 'string') {
    return fallback;
  }
  return raw.trim().slice(0, maxLen);
}

function normalizeServiceCards(raw: unknown): SiteServiceCard[] {
  if (!Array.isArray(raw)) {
    return DEFAULT_SITE_SETTINGS.serviceCards.map((c) => ({ ...c }));
  }
  const cleaned = raw
    .slice(0, 6)
    .map((card) => ({
      title: String((card as SiteServiceCard)?.title || '').trim().slice(0, 120),
      description: String((card as SiteServiceCard)?.description || '').trim().slice(0, 500),
      highlight: String((card as SiteServiceCard)?.highlight || '').trim().slice(0, 120),
    }))
    .filter((card) => card.title && card.description);

  return cleaned.length > 0
    ? cleaned
    : DEFAULT_SITE_SETTINGS.serviceCards.map((c) => ({ ...c }));
}

function normalizeFaqs(raw: unknown): SiteFaqItem[] {
  if (!Array.isArray(raw)) {
    return DEFAULT_SITE_SETTINGS.faqs.map((f) => ({ ...f }));
  }
  return raw
    .slice(0, 30)
    .map((item) => ({
      question: String((item as SiteFaqItem)?.question || '').trim().slice(0, 240),
      answer: String((item as SiteFaqItem)?.answer || '').trim().slice(0, 1200),
    }))
    .filter((item) => item.question && item.answer);
}

function normalizeSiteSettings(raw?: Partial<SiteSettings>): SiteSettings {
  const s = raw || {};
  const hero =
    sanitizeImageUrl(String(s.heroBackgroundUrl || '')) ||
    DEFAULT_SITE_SETTINGS.heroBackgroundUrl;
  const logo =
    sanitizeImageUrl(String(s.logoUrl || '')) || DEFAULT_SITE_SETTINGS.logoUrl;
  const catalogPdfUrl =
    s.catalogPdfUrl === undefined
      ? DEFAULT_SITE_SETTINGS.catalogPdfUrl
      : s.catalogPdfUrl.trim() === ''
        ? ''
        : sanitizeSafeWebUrl(s.catalogPdfUrl, true) || DEFAULT_SITE_SETTINGS.catalogPdfUrl;
  const websiteUrl =
    s.websiteUrl === undefined
      ? DEFAULT_SITE_SETTINGS.websiteUrl
      : s.websiteUrl.trim() === ''
        ? ''
        : sanitizeSafeWebUrl(s.websiteUrl, false) || DEFAULT_SITE_SETTINGS.websiteUrl;
  const facebookUrl =
    s.facebookUrl === undefined
      ? DEFAULT_SITE_SETTINGS.facebookUrl
      : s.facebookUrl.trim() === ''
        ? ''
        : sanitizeSafeWebUrl(s.facebookUrl, false) || DEFAULT_SITE_SETTINGS.facebookUrl;

  return {
    companyName: cleanSettingText(s.companyName, DEFAULT_SITE_SETTINGS.companyName, 80) || DEFAULT_SITE_SETTINGS.companyName,
    tagline: cleanSettingText(s.tagline, DEFAULT_SITE_SETTINGS.tagline, 120),
    logoUrl: logo,
    heroBackgroundUrl: hero,
    heroHeadlinePrefix: cleanSettingText(s.heroHeadlinePrefix, DEFAULT_SITE_SETTINGS.heroHeadlinePrefix, 60),
    heroHeadlineHighlight: cleanSettingText(s.heroHeadlineHighlight, DEFAULT_SITE_SETTINGS.heroHeadlineHighlight, 60),
    heroHeadlineSuffix: cleanSettingText(s.heroHeadlineSuffix, DEFAULT_SITE_SETTINGS.heroHeadlineSuffix, 60),
    heroDescription: cleanSettingText(s.heroDescription, DEFAULT_SITE_SETTINGS.heroDescription, 900),
    catalogPdfUrl,

    address: cleanSettingText(s.address, DEFAULT_SITE_SETTINGS.address, 160),
    phoneDisplay: cleanSettingText(s.phoneDisplay, DEFAULT_SITE_SETTINGS.phoneDisplay, 60),
    whatsappDisplay: cleanSettingText(s.whatsappDisplay, DEFAULT_SITE_SETTINGS.whatsappDisplay, 60),
    harvestHotline: cleanSettingText(s.harvestHotline, DEFAULT_SITE_SETTINGS.harvestHotline, 60),
    email: cleanSettingText(s.email, DEFAULT_SITE_SETTINGS.email, 120),
    websiteDisplay: cleanSettingText(s.websiteDisplay, DEFAULT_SITE_SETTINGS.websiteDisplay, 120),
    websiteUrl,
    facebookUrl,
    hoursWeekday: cleanSettingText(s.hoursWeekday, DEFAULT_SITE_SETTINGS.hoursWeekday, 100),
    hoursSaturday: cleanSettingText(s.hoursSaturday, DEFAULT_SITE_SETTINGS.hoursSaturday, 100),

    inventoryBadge: cleanSettingText(s.inventoryBadge, DEFAULT_SITE_SETTINGS.inventoryBadge, 120),
    inventoryTitle: cleanSettingText(s.inventoryTitle, DEFAULT_SITE_SETTINGS.inventoryTitle, 140),
    inventorySubtitle: cleanSettingText(s.inventorySubtitle, DEFAULT_SITE_SETTINGS.inventorySubtitle, 500),

    salesTeamBadge: cleanSettingText(s.salesTeamBadge, DEFAULT_SITE_SETTINGS.salesTeamBadge, 120),
    salesTeamTitle: cleanSettingText(s.salesTeamTitle, DEFAULT_SITE_SETTINGS.salesTeamTitle, 140),
    salesTeamSubtitle: cleanSettingText(s.salesTeamSubtitle, DEFAULT_SITE_SETTINGS.salesTeamSubtitle, 500),

    servicesBadge: cleanSettingText(s.servicesBadge, DEFAULT_SITE_SETTINGS.servicesBadge, 120),
    servicesTitle: cleanSettingText(s.servicesTitle, DEFAULT_SITE_SETTINGS.servicesTitle, 140),
    servicesSubtitle: cleanSettingText(s.servicesSubtitle, DEFAULT_SITE_SETTINGS.servicesSubtitle, 500),
    serviceCards: normalizeServiceCards(s.serviceCards),

    locationsBadge: cleanSettingText(s.locationsBadge, DEFAULT_SITE_SETTINGS.locationsBadge, 120),
    locationsTitle: cleanSettingText(s.locationsTitle, DEFAULT_SITE_SETTINGS.locationsTitle, 140),
    locationsSubtitle: cleanSettingText(s.locationsSubtitle, DEFAULT_SITE_SETTINGS.locationsSubtitle, 500),

    reviewsBadge: cleanSettingText(s.reviewsBadge, DEFAULT_SITE_SETTINGS.reviewsBadge, 120),
    reviewsTitle: cleanSettingText(s.reviewsTitle, DEFAULT_SITE_SETTINGS.reviewsTitle, 140),
    reviewsSubtitle: cleanSettingText(s.reviewsSubtitle, DEFAULT_SITE_SETTINGS.reviewsSubtitle, 500),

    faqBadge: cleanSettingText(s.faqBadge, DEFAULT_SITE_SETTINGS.faqBadge, 120),
    faqTitle: cleanSettingText(s.faqTitle, DEFAULT_SITE_SETTINGS.faqTitle, 140),
    faqSubtitle: cleanSettingText(s.faqSubtitle, DEFAULT_SITE_SETTINGS.faqSubtitle, 500),
    faqs: normalizeFaqs(s.faqs),

    contactBadge: cleanSettingText(s.contactBadge, DEFAULT_SITE_SETTINGS.contactBadge, 120),
    contactTitle: cleanSettingText(s.contactTitle, DEFAULT_SITE_SETTINGS.contactTitle, 140),
    contactSubtitle: cleanSettingText(s.contactSubtitle, DEFAULT_SITE_SETTINGS.contactSubtitle, 500),
    fundingBadgeText: cleanSettingText(s.fundingBadgeText, DEFAULT_SITE_SETTINGS.fundingBadgeText, 120),

    footerAboutText: cleanSettingText(s.footerAboutText, DEFAULT_SITE_SETTINGS.footerAboutText, 500),
    footerLineupSummary: cleanSettingText(s.footerLineupSummary, DEFAULT_SITE_SETTINGS.footerLineupSummary, 600),
    footerCopyrightText: cleanSettingText(s.footerCopyrightText, DEFAULT_SITE_SETTINGS.footerCopyrightText, 200),

    updatedAt: s.updatedAt,
    updatedBy: s.updatedBy,
  };
}

export class PortalStore {
  private readonly dbFilePath: string;
  private readonly seedDefaultSalesTeam: boolean;
  private writeQueue: Promise<unknown>;

  constructor(
    dbFilePath: string = path.resolve('.data', 'ryagri-db.json'),
    options: { seedDefaultSalesTeam?: boolean } = {}
  ) {
    this.dbFilePath = path.resolve(dbFilePath);
    this.seedDefaultSalesTeam = Boolean(options.seedDefaultSalesTeam);
    this.writeQueue = Promise.resolve();
  }

  private applyDefaultSalesTeamSeed(
    users: StoredPortalUser[],
    currentSeedVersion?: string
  ): { users: StoredPortalUser[]; seededVersion?: string; changed: boolean } {
    if (!this.seedDefaultSalesTeam || currentSeedVersion === SALES_TEAM_SEED_VERSION) {
      return { users, seededVersion: currentSeedVersion, changed: false };
    }

    const nextUsers = [...users];
    const now = new Date().toISOString();
    for (const rep of DEFAULT_SALES_TEAM_SEED) {
      const normalized = normalizeUsername(rep.username);
      if (nextUsers.some((u) => normalizeUsername(u.username) === normalized)) {
        continue;
      }
      nextUsers.push({
        id: rep.id,
        username: normalized,
        displayName: rep.displayName,
        role: 'staff',
        branch: rep.branch,
        active: true,
        title: rep.title,
        photoUrl: '',
        whatsapp: rep.whatsapp,
        whatsappLink: rep.whatsappLink,
        showOnWebsite: true,
        createdAt: now,
        updatedAt: now,
        createdBy: 'sales-team-seed',
        passwordHash: PENDING_PASSWORD_HASH,
      });
    }

    return {
      users: nextUsers,
      seededVersion: SALES_TEAM_SEED_VERSION,
      changed: true,
    };
  }

  private applyDefaultBranchesSeed(
    branches: BranchLocation[],
    currentBranchSeedVersion?: string
  ): { branches: BranchLocation[]; seededVersion?: string; changed: boolean } {
    if (branches.length === 0) {
      return {
        branches: cloneSeed(BOTSWANA_BRANCHES),
        seededVersion: BRANCHES_SEED_VERSION,
        changed: true,
      };
    }

    if (currentBranchSeedVersion === BRANCHES_SEED_VERSION) {
      return { branches, seededVersion: currentBranchSeedVersion, changed: false };
    }

    const nextBranches = [...branches];
    let changed = false;
    for (const seedBranch of BOTSWANA_BRANCHES) {
      const key = seedBranch.name.split(',')[0].trim().toLowerCase();
      if (!nextBranches.some((b) => b.name.toLowerCase().includes(key))) {
        nextBranches.push(cloneSeed(seedBranch));
        changed = true;
      }
    }

    return {
      branches: nextBranches,
      seededVersion: BRANCHES_SEED_VERSION,
      changed: changed || currentBranchSeedVersion !== BRANCHES_SEED_VERSION,
    };
  }

  private async ensureInitialized(): Promise<PortalDatabase> {
    try {
      const content = await fs.readFile(this.dbFilePath, 'utf8');
      const parsed = JSON.parse(content) as Partial<PortalDatabase>;
      const existingUsers = Array.isArray(parsed.users) ? parsed.users : [];
      const seededUsersResult = this.applyDefaultSalesTeamSeed(
        existingUsers,
        parsed.salesTeamSeededVersion
      );
      const existingInventory = Array.isArray(parsed.inventory) ? parsed.inventory : [];
      const existingBranches = Array.isArray(parsed.branches) ? parsed.branches : [];
      const existingInquiries = Array.isArray(parsed.inquiries) ? parsed.inquiries : [];
      const existingServiceRequests = Array.isArray(parsed.serviceRequests)
        ? parsed.serviceRequests
        : [];
      const existingReviews = Array.isArray(parsed.reviews) ? parsed.reviews : [];
      const siteSettings = normalizeSiteSettings(parsed.siteSettings);

      const hasLegacyUnsplash = existingInventory.some((item) =>
        Array.isArray(item.images) &&
        item.images.some((url) => typeof url === 'string' && url.includes('images.unsplash.com'))
      );

      if (parsed.catalogVersion !== CATALOG_VERSION || hasLegacyUnsplash) {
        const preservedCustomItems = existingInventory.filter(isCustomUserListing);
        const seedBranches = cloneSeed(BOTSWANA_BRANCHES);
        const existingMmamashia = existingBranches.find((b) =>
          b.name.toLowerCase().includes('mmamashia')
        );
        if (existingMmamashia && seedBranches[0]) {
          if (existingMmamashia.phone) seedBranches[0].phone = existingMmamashia.phone;
          if (existingMmamashia.whatsapp) seedBranches[0].whatsapp = existingMmamashia.whatsapp;
        }

        const migrated: PortalDatabase = {
          catalogVersion: CATALOG_VERSION,
          salesTeamSeededVersion: seededUsersResult.seededVersion,
          branchesSeededVersion: BRANCHES_SEED_VERSION,
          users: seededUsersResult.users,
          inventory: [...preservedCustomItems, ...cloneSeed(INVENTORY_ITEMS)],
          branches: seedBranches,
          inquiries: existingInquiries,
          serviceRequests: existingServiceRequests,
          reviews: existingReviews,
          siteSettings,
        };
        await this.persist(migrated);
        return migrated;
      }

      const seededBranchesResult = this.applyDefaultBranchesSeed(
        existingBranches,
        parsed.branchesSeededVersion
      );

      const resolved: PortalDatabase = {
        catalogVersion: CATALOG_VERSION,
        salesTeamSeededVersion: seededUsersResult.seededVersion,
        branchesSeededVersion: seededBranchesResult.seededVersion,
        users: seededUsersResult.users,
        inventory: existingInventory.length > 0 ? existingInventory : cloneSeed(INVENTORY_ITEMS),
        branches: seededBranchesResult.branches,
        inquiries: existingInquiries,
        serviceRequests: existingServiceRequests,
        reviews: existingReviews,
        siteSettings,
      };
      if (seededUsersResult.changed || seededBranchesResult.changed) {
        await this.persist(resolved);
      }
      return resolved;
    } catch (error) {
      const code = (error as NodeJS.ErrnoException)?.code;
      if (code !== 'ENOENT') {
        throw error;
      }
      const seededUsersResult = this.applyDefaultSalesTeamSeed([], undefined);
      const initial: PortalDatabase = {
        catalogVersion: CATALOG_VERSION,
        salesTeamSeededVersion: seededUsersResult.seededVersion,
        branchesSeededVersion: BRANCHES_SEED_VERSION,
        users: seededUsersResult.users,
        inventory: cloneSeed(INVENTORY_ITEMS),
        branches: cloneSeed(BOTSWANA_BRANCHES),
        inquiries: [],
        serviceRequests: [],
        reviews: [],
        siteSettings: {
          heroBackgroundUrl: DEFAULT_HERO_BACKGROUND_URL,
        },
      };
      await this.persist(initial);
      return initial;
    }
  }

  private async persist(db: PortalDatabase): Promise<void> {
    const dir = path.dirname(this.dbFilePath);
    await fs.mkdir(dir, { recursive: true });
    const tmpPath = `${this.dbFilePath}.${crypto.randomUUID()}.tmp`;
    await fs.writeFile(tmpPath, JSON.stringify(db, null, 2), 'utf8');
    await fs.rename(tmpPath, this.dbFilePath);
  }

  private runSerialized<T>(fn: (db: PortalDatabase) => Promise<T>): Promise<T> {
    const task = this.writeQueue.then(async () => {
      const db = await this.ensureInitialized();
      return fn(db);
    });
    this.writeQueue = task.catch(() => undefined);
    return task;
  }

  async hasAnyUsers(): Promise<boolean> {
    const db = await this.ensureInitialized();
    return db.users.some((u) => hasConfiguredPassword(u.passwordHash));
  }

  async listUsersPublic(): Promise<PortalUserPublic[]> {
    const db = await this.ensureInitialized();
    return db.users.map(toPublicUser);
  }

  async listPublicSalesTeam(): Promise<SalesRepPublic[]> {
    const db = await this.ensureInitialized();
    return db.users
      .filter((u) => u.active && Boolean(u.showOnWebsite))
      .map(toSalesRepPublic);
  }

  async findUserById(id: string): Promise<StoredPortalUser | null> {
    const db = await this.ensureInitialized();
    return db.users.find((u) => u.id === id) ?? null;
  }

  async findUserByUsername(username: string): Promise<StoredPortalUser | null> {
    const normalized = normalizeUsername(username);
    const db = await this.ensureInitialized();
    return db.users.find((u) => normalizeUsername(u.username) === normalized) ?? null;
  }

  async registerInitialAdmin(input: {
    username: string;
    displayName: string;
    password: string;
  }): Promise<PortalUserPublic> {
    const usernameCheck = validateUsername(input.username);
    if (!usernameCheck.valid) {
      throw new Error(usernameCheck.error);
    }
    const passCheck = validatePasswordStrength(input.password);
    if (!passCheck.valid) {
      throw new Error(passCheck.error);
    }
    const displayName = input.displayName.trim() || 'Dealership Admin';

    return this.runSerialized(async (db) => {
      if (db.users.some((u) => isAdminRole(u.role))) {
        throw new Error('Admin account has already been configured.');
      }
      const now = new Date().toISOString();
      const user: StoredPortalUser = {
        id: crypto.randomUUID(),
        username: normalizeUsername(input.username),
        displayName,
        role: 'admin',
        branch: 'Mmamashia Main Warehouse',
        active: true,
        showOnWebsite: false,
        createdAt: now,
        updatedAt: now,
        createdBy: 'cli-provisioning',
        passwordHash: await hashPassword(input.password),
      };
      db.users.push(user);
      await this.persist(db);
      return toPublicUser(user);
    });
  }

  async registerInitialOwner(input: {
    username: string;
    displayName: string;
    password: string;
  }): Promise<PortalUserPublic> {
    return this.registerInitialAdmin(input);
  }

  async createUser(
    input: {
      username: string;
      displayName: string;
      password: string;
      role: PortalRole;
      branch: string;
      title?: string;
      photoUrl?: string;
      whatsapp?: string;
      whatsappLink?: string;
      showOnWebsite?: boolean;
    },
    createdByUsername: string
  ): Promise<PortalUserPublic> {
    const usernameCheck = validateUsername(input.username);
    if (!usernameCheck.valid) {
      throw new Error(usernameCheck.error);
    }
    const passCheck = validatePasswordStrength(input.password);
    if (!passCheck.valid) {
      throw new Error(passCheck.error);
    }
    const displayName = input.displayName.trim();
    if (displayName.length < 2 || displayName.length > 60) {
      throw new Error('Staff full name must be between 2 and 60 characters.');
    }
    const role: PortalRole = isAdminRole(input.role) ? 'admin' : 'staff';
    const branch = input.branch.trim() || 'Mmamashia Main Warehouse';
    const normalized = normalizeUsername(input.username);

    const photoUrl = input.photoUrl ? sanitizeImageUrl(input.photoUrl) || '' : '';
    const whatsapp = (input.whatsapp || '').trim().slice(0, 40);
    const whatsappLink = sanitizeWhatsAppUrl(input.whatsappLink, whatsapp);
    const title = (input.title || '').trim().slice(0, 80);
    const showOnWebsite = Boolean(input.showOnWebsite);

    return this.runSerialized(async (db) => {
      if (db.users.some((u) => normalizeUsername(u.username) === normalized)) {
        throw new Error(`Username "${normalized}" already exists.`);
      }
      const now = new Date().toISOString();
      const created: StoredPortalUser = {
        id: crypto.randomUUID(),
        username: normalized,
        displayName,
        role,
        branch,
        active: true,
        title: title || (role === 'staff' ? 'Machinery Sales Consultant' : 'Dealership Admin'),
        photoUrl,
        whatsapp,
        whatsappLink,
        showOnWebsite,
        createdAt: now,
        updatedAt: now,
        createdBy: createdByUsername,
        passwordHash: await hashPassword(input.password),
      };
      db.users.push(created);
      await this.persist(db);
      return toPublicUser(created);
    });
  }

  async updateUser(
    userId: string,
    patch: {
      displayName?: string;
      role?: PortalRole;
      branch?: string;
      active?: boolean;
      newPassword?: string;
      title?: string;
      photoUrl?: string;
      whatsapp?: string;
      whatsappLink?: string;
      showOnWebsite?: boolean;
    },
    actingUserId: string
  ): Promise<PortalUserPublic> {
    if (patch.newPassword !== undefined && patch.newPassword !== '') {
      const passCheck = validatePasswordStrength(patch.newPassword);
      if (!passCheck.valid) {
        throw new Error(passCheck.error);
      }
    }

    return this.runSerialized(async (db) => {
      const target = db.users.find((u) => u.id === userId);
      if (!target) {
        throw new Error('Staff account not found.');
      }

      const activeAdmins = db.users.filter((u) => u.active && isAdminRole(u.role));
      const isTargetLastActiveAdmin =
        target.active && isAdminRole(target.role) && activeAdmins.length <= 1;

      if (isTargetLastActiveAdmin && (patch.active === false || patch.role === 'staff')) {
        throw new Error('Cannot deactivate or demote the last active admin account.');
      }

      if (target.id === actingUserId && patch.active === false) {
        throw new Error('You cannot deactivate your own active session account.');
      }

      if (patch.displayName !== undefined) {
        const trimmed = patch.displayName.trim();
        if (trimmed.length < 2 || trimmed.length > 60) {
          throw new Error('Display name must be between 2 and 60 characters.');
        }
        target.displayName = trimmed;
      }
      if (patch.role === 'admin' || patch.role === 'owner' || patch.role === 'staff') {
        target.role = isAdminRole(patch.role) ? 'admin' : 'staff';
      }
      if (patch.branch !== undefined) {
        target.branch = patch.branch.trim() || target.branch;
      }
      if (patch.title !== undefined) {
        target.title = patch.title.trim().slice(0, 80);
      }
      if (patch.photoUrl !== undefined) {
        target.photoUrl = patch.photoUrl ? sanitizeImageUrl(patch.photoUrl) || '' : '';
      }
      if (patch.whatsapp !== undefined) {
        target.whatsapp = patch.whatsapp.trim().slice(0, 40);
      }
      if (patch.whatsappLink !== undefined) {
        target.whatsappLink = sanitizeWhatsAppUrl(patch.whatsappLink, target.whatsapp);
      } else if (patch.whatsapp !== undefined) {
        target.whatsappLink = sanitizeWhatsAppUrl('', target.whatsapp);
      }
      if (typeof patch.showOnWebsite === 'boolean') {
        target.showOnWebsite = patch.showOnWebsite;
      }
      if (typeof patch.active === 'boolean') {
        target.active = patch.active;
      }
      if (patch.newPassword) {
        target.passwordHash = await hashPassword(patch.newPassword);
      }
      target.updatedAt = new Date().toISOString();

      await this.persist(db);
      return toPublicUser(target);
    });
  }

  async deleteUser(userId: string, actingUserId: string): Promise<void> {
    return this.runSerialized(async (db) => {
      const index = db.users.findIndex((u) => u.id === userId);
      if (index === -1) {
        throw new Error('Account not found.');
      }
      const target = db.users[index];
      if (target.id === actingUserId) {
        throw new Error('You cannot delete your own currently signed-in account.');
      }
      const activeAdmins = db.users.filter((u) => u.active && isAdminRole(u.role));
      if (target.active && isAdminRole(target.role) && activeAdmins.length <= 1) {
        throw new Error('Cannot delete the last active admin account.');
      }
      db.users.splice(index, 1);
      await this.persist(db);
    });
  }

  async updateOwnProfile(
    userId: string,
    patch: {
      displayName?: string;
      title?: string;
      branch?: string;
      photoUrl?: string;
      whatsapp?: string;
      whatsappLink?: string;
    }
  ): Promise<PortalUserPublic> {
    return this.runSerialized(async (db) => {
      const target = db.users.find((u) => u.id === userId);
      if (!target || !target.active) {
        throw new PortalAccessError('Active user account not found.', 404);
      }
      if (patch.displayName !== undefined) {
        const trimmed = String(patch.displayName).trim();
        if (trimmed.length < 2 || trimmed.length > 60) {
          throw new Error('Display name must be between 2 and 60 characters.');
        }
        target.displayName = trimmed;
      }
      if (patch.title !== undefined) {
        target.title = String(patch.title).trim().slice(0, 80);
      }
      if (patch.branch !== undefined) {
        const trimmedBranch = String(patch.branch).trim().slice(0, 120);
        if (trimmedBranch) {
          target.branch = trimmedBranch;
        }
      }
      if (patch.photoUrl !== undefined) {
        const raw = String(patch.photoUrl || '').trim();
        if (!raw) {
          target.photoUrl = '';
        } else {
          const clean = sanitizeImageUrl(raw);
          if (!clean) {
            throw new Error('Please upload or provide a valid profile photo.');
          }
          target.photoUrl = clean;
        }
      }
      if (patch.whatsapp !== undefined) {
        target.whatsapp = String(patch.whatsapp).trim().slice(0, 40);
      }
      if (patch.whatsappLink !== undefined) {
        target.whatsappLink = sanitizeWhatsAppUrl(String(patch.whatsappLink), target.whatsapp);
      } else if (patch.whatsapp !== undefined) {
        target.whatsappLink = sanitizeWhatsAppUrl('', target.whatsapp);
      }
      target.updatedAt = new Date().toISOString();
      await this.persist(db);
      return toPublicUser(target);
    });
  }

  async changeOwnPassword(
    userId: string,
    currentPassword: string,
    newPassword: string
  ): Promise<void> {
    const passCheck = validatePasswordStrength(newPassword);
    if (!passCheck.valid) {
      throw new Error(passCheck.error);
    }

    return this.runSerialized(async (db) => {
      const user = db.users.find((u) => u.id === userId);
      if (!user) {
        throw new Error('User record not found.');
      }
      const ok = await verifyPassword(currentPassword, user.passwordHash);
      if (!ok) {
        throw new Error('Current password is incorrect.');
      }
      user.passwordHash = await hashPassword(newPassword);
      user.updatedAt = new Date().toISOString();
      await this.persist(db);
    });
  }

  async recordUserActivity(
    userId: string,
    event: 'login' | 'heartbeat' | 'logout'
  ): Promise<PortalUserPublic | null> {
    return this.runSerialized(async (db) => {
      const user = db.users.find((u) => u.id === userId);
      if (!user || !user.active) {
        return null;
      }

      const nowMs = Date.now();
      const nowIso = new Date(nowMs).toISOString();

      if (event === 'login') {
        user.lastLoginAt = nowIso;
        user.sessionStartedAt = nowIso;
        user.lastActiveAt = nowIso;
        user.loggedOutAt = undefined;
      } else if (event === 'heartbeat') {
        const lastActiveMs = user.lastActiveAt ? Date.parse(user.lastActiveAt) : Number.NaN;
        const loggedOutMs = user.loggedOutAt ? Date.parse(user.loggedOutAt) : Number.NaN;
        const wasOffline =
          !Number.isFinite(lastActiveMs) ||
          !user.sessionStartedAt ||
          (Number.isFinite(loggedOutMs) && loggedOutMs >= lastActiveMs) ||
          nowMs - lastActiveMs > USER_ACTIVE_THRESHOLD_MS;

        if (wasOffline) {
          user.sessionStartedAt = nowIso;
        }
        user.lastActiveAt = nowIso;
        user.loggedOutAt = undefined;
      } else if (event === 'logout') {
        user.loggedOutAt = nowIso;
      }

      await this.persist(db);
      return toPublicUser(user);
    });
  }

  // Site Settings (Full Website Content & Appearance)
  async getSiteSettings(): Promise<SiteSettings> {
    const db = await this.ensureInitialized();
    return normalizeSiteSettings(db.siteSettings);
  }

  async updateSiteSettings(
    patch: Partial<SiteSettings> & { resetToDefaults?: boolean },
    updatedBy: string
  ): Promise<SiteSettings> {
    if (patch.resetToDefaults) {
      return this.runSerialized(async (db) => {
        const nextSettings: SiteSettings = normalizeSiteSettings({
          ...DEFAULT_SITE_SETTINGS,
          updatedAt: new Date().toISOString(),
          updatedBy,
        });
        db.siteSettings = nextSettings;
        await this.persist(db);
        return nextSettings;
      });
    }

    if (patch.heroBackgroundUrl !== undefined) {
      const heroUrl = sanitizeImageUrl(String(patch.heroBackgroundUrl || ''));
      if (!heroUrl) {
        throw new Error('Please upload or provide a valid heading background image.');
      }
    }

    if (patch.logoUrl !== undefined && String(patch.logoUrl).trim() !== '') {
      const logoUrl = sanitizeImageUrl(String(patch.logoUrl || ''));
      if (!logoUrl) {
        throw new Error('Please upload or provide a valid company logo image.');
      }
    }

    if (patch.websiteUrl !== undefined && String(patch.websiteUrl).trim() !== '') {
      if (!sanitizeSafeWebUrl(String(patch.websiteUrl), false)) {
        throw new Error('Website URL must start with http:// or https://.');
      }
    }

    if (patch.facebookUrl !== undefined && String(patch.facebookUrl).trim() !== '') {
      if (!sanitizeSafeWebUrl(String(patch.facebookUrl), false)) {
        throw new Error('Facebook URL must start with http:// or https://.');
      }
    }

    if (patch.catalogPdfUrl !== undefined && String(patch.catalogPdfUrl).trim() !== '') {
      if (!sanitizeSafeWebUrl(String(patch.catalogPdfUrl), true)) {
        throw new Error('Catalog PDF URL must be an https:// link or a /assets/ or /uploads/ path.');
      }
    }

    return this.runSerialized(async (db) => {
      const current = normalizeSiteSettings(db.siteSettings);
      const { resetToDefaults: _ignored, ...restPatch } = patch;
      const merged: Partial<SiteSettings> = {
        ...current,
        ...restPatch,
        updatedAt: new Date().toISOString(),
        updatedBy,
      };
      const nextSettings = normalizeSiteSettings(merged);
      db.siteSettings = nextSettings;
      await this.persist(db);
      return nextSettings;
    });
  }

  // Catalog (Inventory & Branches)
  async getInventory(): Promise<MachineryItem[]> {
    const db = await this.ensureInitialized();
    return db.inventory;
  }

  async getBranches(): Promise<BranchLocation[]> {
    const db = await this.ensureInitialized();
    return db.branches;
  }

  private sanitizeMachineryInput(input: Partial<MachineryItem>, fallbackId?: string): MachineryItem {
    const name = (input.name || '').trim();
    const model = (input.model || '').trim();
    if (!name || !model) {
      throw new Error('Equipment name and model code are required.');
    }

    const validCategories = new Set([
      'tractors',
      'loaders',
      'tillage',
      'planting',
      'sprayers',
      'harvesting',
      'trailers',
      'feed',
    ]);
    const category = validCategories.has(String(input.category))
      ? (input.category as MachineryItem['category'])
      : 'tractors';

    const categoryLabels: Record<string, string> = {
      tractors: 'Tractors',
      loaders: 'Loaders & Excavators',
      tillage: 'Tillage & Implements',
      planting: 'Planting & Seeding',
      sprayers: 'Sprayers & Spreaders',
      harvesting: 'Harvesters & Haymaking',
      trailers: 'Trailers, Engines & Pumps',
      feed: 'Feed, Mills & Threshers',
    };

    const images = Array.isArray(input.images)
      ? input.images.map((u) => sanitizeImageUrl(String(u))).filter((u): u is string => Boolean(u))
      : [];

    if (images.length === 0) {
      throw new Error('At least one valid equipment photo is required.');
    }

    const priceBWP = Number(input.priceBWP);
    if (!Number.isFinite(priceBWP) || priceBWP < 0) {
      throw new Error('Price in BWP must be a valid non-negative number.');
    }

    const year = Number(input.year) || new Date().getFullYear();
    const slug = `${model}-${name}`
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 48);

    const id = fallbackId || `${slug || 'machinery'}-${crypto.randomBytes(2).toString('hex')}`;

    const stockStatus = input.stockStatus || 'In Stock - Mmamashia';
    const condition = input.condition === 'Certified Pre-Owned' ? 'Certified Pre-Owned' : 'Brand New';

    const specRows = Array.isArray(input.specRows)
      ? input.specRows
          .map((row) => ({
            label: String(row?.label || '').trim().slice(0, 80),
            value: String(row?.value || '').trim().slice(0, 160),
          }))
          .filter((row) => row.label && row.value)
      : undefined;

    const variants = Array.isArray(input.variants)
      ? input.variants
          .map((variant) => {
            const variantModel = String(variant?.model || '').trim().slice(0, 60);
            const rawSpecs = variant?.specs && typeof variant.specs === 'object' ? variant.specs : {};
            const cleanSpecs: Record<string, string> = {};
            for (const [k, v] of Object.entries(rawSpecs)) {
              const key = String(k).trim().slice(0, 80);
              const val = String(v ?? '').trim().slice(0, 120);
              if (key && val) {
                cleanSpecs[key] = val;
              }
            }
            return { model: variantModel, specs: cleanSpecs };
          })
          .filter((v) => v.model && Object.keys(v.specs).length > 0)
      : undefined;

    return {
      id,
      name,
      model,
      category,
      categoryLabel: input.categoryLabel?.trim() || categoryLabels[category] || 'Tractors',
      condition,
      year,
      priceBWP: Math.round(priceBWP),
      isPriceOnRequest: Boolean(input.isPriceOnRequest),
      hpRating: input.hpRating ? Number(input.hpRating) : undefined,
      hpRequired: input.hpRequired?.trim() || undefined,
      workingWidth: input.workingWidth?.trim() || undefined,
      capacity: input.capacity?.trim() || undefined,
      stockStatus,
      location: input.location?.trim() || 'No 4, Lot 28, Mmamashia, Botswana',
      images,
      featured: Boolean(input.featured),
      tagline: input.tagline?.trim() || 'Agricultural Machinery & Farming Implements — RY AGRI Botswana',
      shortDescription: input.shortDescription?.trim() || `${name} (${model}) ready for dispatch across Botswana.`,
      overview: input.overview?.trim() || input.shortDescription?.trim() || `${name} supplied and serviced by RY AGRI Botswana.`,
      keyFeatures: Array.isArray(input.keyFeatures)
        ? input.keyFeatures.map((f) => String(f).trim()).filter(Boolean)
        : [],
      idealFor: input.idealFor?.trim() || 'Commercial and emerging farms across Botswana',
      suitableCrops: Array.isArray(input.suitableCrops)
        ? input.suitableCrops.map((c) => String(c).trim()).filter(Boolean)
        : undefined,
      specs: {
        ...(input.specs || {}),
        warranty: input.specs?.warranty?.trim() || '1 Year RY AGRI Botswana Dealer Warranty',
      },
      specRows: specRows && specRows.length > 0 ? specRows : undefined,
      variants: variants && variants.length > 0 ? variants : undefined,
    };
  }

  async createMachinery(input: Partial<MachineryItem>): Promise<MachineryItem> {
    return this.runSerialized(async (db) => {
      const item = this.sanitizeMachineryInput(input);
      db.inventory.unshift(item);
      await this.persist(db);
      return item;
    });
  }

  async updateMachinery(id: string, input: Partial<MachineryItem>): Promise<MachineryItem> {
    return this.runSerialized(async (db) => {
      const index = db.inventory.findIndex((item) => item.id === id);
      if (index === -1) {
        throw new Error('Machinery listing not found.');
      }
      const existing = db.inventory[index];
      const merged: Partial<MachineryItem> = {
        ...existing,
        ...input,
        specs: {
          ...existing.specs,
          ...(input.specs || {}),
        },
      };
      const updated = this.sanitizeMachineryInput(merged, existing.id);
      db.inventory[index] = updated;
      await this.persist(db);
      return updated;
    });
  }

  async deleteMachinery(id: string): Promise<void> {
    return this.runSerialized(async (db) => {
      const index = db.inventory.findIndex((item) => item.id === id);
      if (index === -1) {
        throw new Error('Machinery listing not found.');
      }
      db.inventory.splice(index, 1);
      await this.persist(db);
    });
  }

  async updateBranch(index: number, patch: Partial<BranchLocation>): Promise<BranchLocation> {
    return this.runSerialized(async (db) => {
      if (!Number.isInteger(index) || index < 0 || index >= db.branches.length) {
        throw new Error('Branch index not found.');
      }
      const existing = db.branches[index];
      const updated: BranchLocation = {
        name: patch.name !== undefined ? patch.name.trim() || existing.name : existing.name,
        address: patch.address !== undefined ? patch.address.trim() : existing.address,
        phone: patch.phone !== undefined ? patch.phone.trim() : existing.phone,
        mobile: patch.mobile !== undefined ? patch.mobile.trim() : existing.mobile,
        whatsapp: patch.whatsapp !== undefined ? patch.whatsapp.trim() : existing.whatsapp,
        email: patch.email !== undefined ? patch.email.trim() : existing.email,
        hours: patch.hours !== undefined ? patch.hours.trim() : existing.hours,
        facilities: patch.facilities !== undefined ? patch.facilities.trim() : existing.facilities,
        isHQ: typeof patch.isHQ === 'boolean' ? patch.isHQ : existing.isHQ,
      };
      db.branches[index] = updated;
      await this.persist(db);
      return updated;
    });
  }

  // Customer Inquiries & Service Requests
  private assertCanAssistInquiry(record: CustomerInquiryRecord, actingUser: PortalUserPublic): void {
    if (record.preferredSalesId && record.preferredSalesId !== actingUser.id) {
      throw new PortalAccessError(
        `This individual quote request is directed exclusively to ${
          record.preferredSalesName || 'the chosen sales consultant'
        }.`,
        403
      );
    }
    if (record.takenById && record.takenById !== actingUser.id) {
      throw new PortalAccessError(
        `This customer is already taken by ${record.takenByName || 'another team member'}. Only ${
          record.takenByName || 'they'
        } can assist this customer.`,
        403
      );
    }
  }

  async listInquiries(): Promise<CustomerInquiryRecord[]> {
    const db = await this.ensureInitialized();
    return [...db.inquiries].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  async listInquiriesForUser(actingUser: PortalUserPublic): Promise<CustomerInquiryRecord[]> {
    const all = await this.listInquiries();
    if (isAdminRole(actingUser.role)) {
      return all;
    }
    return all.filter(
      (inq) =>
        !inq.preferredSalesId ||
        inq.preferredSalesId === actingUser.id ||
        inq.takenById === actingUser.id
    );
  }

  async findInquiryById(id: string): Promise<CustomerInquiryRecord | null> {
    const db = await this.ensureInitialized();
    return db.inquiries.find((item) => item.id === id) ?? null;
  }

  async assertUserCanAssistInquiry(
    id: string,
    actingUser: PortalUserPublic
  ): Promise<CustomerInquiryRecord> {
    const db = await this.ensureInitialized();
    const record = db.inquiries.find((item) => item.id === id);
    if (!record) {
      throw new PortalAccessError('Customer inquiry not found.', 404);
    }
    this.assertCanAssistInquiry(record, actingUser);
    return record;
  }

  async createInquiry(input: InquiryFormData): Promise<CustomerInquiryRecord> {
    const fullName = (input.fullName || '').trim();
    const phone = (input.phone || '').trim();
    const district = (input.district || '').trim();
    if (fullName.length < 2 || phone.length < 6 || !district) {
      throw new Error('Full name, phone number, and district are required.');
    }

    return this.runSerialized(async (db) => {
      const matched = input.machineryId
        ? db.inventory.find((item) => item.id === input.machineryId)
        : undefined;
      const preferredRep = input.preferredSalesId
        ? db.users.find((u) => u.active && u.id === input.preferredSalesId)
        : undefined;

      const now = new Date().toISOString();
      const refNum = crypto.randomInt(1000, 9999);
      const record: CustomerInquiryRecord = {
        id: crypto.randomUUID(),
        referenceId: `RY-BW-${new Date().getFullYear()}-${refNum}`,
        fullName: fullName.slice(0, 120),
        phone: phone.slice(0, 40),
        email: (input.email || '').trim().slice(0, 120),
        district: district.slice(0, 100),
        farmingType: input.farmingType || 'Commercial Arable',
        machineryId: matched?.id || input.machineryId || '',
        machineryName: matched?.name || (input.machineryName || '').trim().slice(0, 140),
        preferredSalesId: preferredRep?.id || '',
        preferredSalesName: preferredRep?.displayName || '',
        inquiryType: input.inquiryType || 'Instant Price Quote',
        notes: (input.notes || '').trim().slice(0, 2000),
        status: 'New',
        assignedTo: preferredRep?.displayName || '',
        takenById: preferredRep?.id || '',
        takenByName: preferredRep?.displayName || '',
        takenByUsername: preferredRep?.username || '',
        takenAt: preferredRep ? now : undefined,
        internalNotes: '',
        sentQuotes: [],
        createdAt: now,
        updatedAt: now,
      };
      db.inquiries.unshift(record);
      await this.persist(db);
      return record;
    });
  }

  async claimInquiry(
    id: string,
    actingUser: PortalUserPublic
  ): Promise<CustomerInquiryRecord> {
    return this.runSerialized(async (db) => {
      const record = db.inquiries.find((item) => item.id === id);
      if (!record) {
        throw new PortalAccessError('Customer inquiry not found.', 404);
      }
      this.assertCanAssistInquiry(record, actingUser);

      if (!record.takenById) {
        const now = new Date().toISOString();
        record.takenById = actingUser.id;
        record.takenByName = actingUser.displayName;
        record.takenByUsername = actingUser.username;
        record.takenAt = now;
        record.assignedTo = actingUser.displayName;
        record.updatedAt = now;
        await this.persist(db);
      }
      return record;
    });
  }

  async updateInquiry(
    id: string,
    patch: { status?: InquiryStatus; assignedTo?: string; internalNotes?: string; email?: string },
    actingUser?: PortalUserPublic
  ): Promise<CustomerInquiryRecord> {
    const validStatuses = new Set<InquiryStatus>(['New', 'Contacted', 'Quoted', 'Won', 'Archived']);
    return this.runSerialized(async (db) => {
      const record = db.inquiries.find((item) => item.id === id);
      if (!record) {
        throw new PortalAccessError('Customer inquiry not found.', 404);
      }

      if (actingUser) {
        this.assertCanAssistInquiry(record, actingUser);
        if (!record.takenById) {
          const now = new Date().toISOString();
          record.takenById = actingUser.id;
          record.takenByName = actingUser.displayName;
          record.takenByUsername = actingUser.username;
          record.takenAt = now;
          record.assignedTo = actingUser.displayName;
        }
      }

      if (patch.status && validStatuses.has(patch.status)) {
        record.status = patch.status;
      }
      if (patch.assignedTo !== undefined && !record.takenById) {
        record.assignedTo = patch.assignedTo.trim().slice(0, 80);
      }
      if (patch.internalNotes !== undefined) {
        record.internalNotes = patch.internalNotes.trim().slice(0, 2000);
      }
      if (patch.email !== undefined) {
        record.email = patch.email.trim().slice(0, 120);
      }
      record.updatedAt = new Date().toISOString();
      await this.persist(db);
      return record;
    });
  }

  async addSentQuoteToInquiry(
    id: string,
    quote: SentQuoteRecord,
    actingUser?: PortalUserPublic
  ): Promise<CustomerInquiryRecord> {
    return this.runSerialized(async (db) => {
      const record = db.inquiries.find((item) => item.id === id);
      if (!record) {
        throw new PortalAccessError('Customer inquiry not found.', 404);
      }

      if (actingUser) {
        this.assertCanAssistInquiry(record, actingUser);
        if (!record.takenById) {
          const now = new Date().toISOString();
          record.takenById = actingUser.id;
          record.takenByName = actingUser.displayName;
          record.takenByUsername = actingUser.username;
          record.takenAt = now;
          record.assignedTo = actingUser.displayName;
        }
      }

      if (!Array.isArray(record.sentQuotes)) {
        record.sentQuotes = [];
      }
      record.sentQuotes.unshift(quote);
      if (record.status === 'New' || record.status === 'Contacted') {
        record.status = 'Quoted';
      }
      if (quote.recipientEmail && !record.email) {
        record.email = quote.recipientEmail;
      }
      record.updatedAt = new Date().toISOString();
      await this.persist(db);
      return record;
    });
  }

  async listServiceRequests(): Promise<ServiceRequestRecord[]> {
    const db = await this.ensureInitialized();
    return [...db.serviceRequests].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  async createServiceRequest(input: ServiceRequestPayload): Promise<ServiceRequestRecord> {
    const name = (input.name || '').trim();
    const phone = (input.phone || '').trim();
    const district = (input.district || '').trim();
    if (name.length < 2 || phone.length < 6 || !district) {
      throw new Error('Contact name, phone number, and district are required.');
    }

    return this.runSerialized(async (db) => {
      const now = new Date().toISOString();
      const refNum = crypto.randomInt(1000, 9999);
      const record: ServiceRequestRecord = {
        id: crypto.randomUUID(),
        referenceId: `RY-SRV-${new Date().getFullYear()}-${refNum}`,
        name: name.slice(0, 120),
        phone: phone.slice(0, 40),
        district: district.slice(0, 100),
        machineModel: (input.machineModel || '').trim().slice(0, 120),
        serviceType: (input.serviceType || 'Scheduled Field Service').trim().slice(0, 140),
        description: (input.description || '').trim().slice(0, 2000),
        status: 'New',
        assignedTechnician: '',
        internalNotes: '',
        createdAt: now,
        updatedAt: now,
      };
      db.serviceRequests.unshift(record);
      await this.persist(db);
      return record;
    });
  }

  async updateServiceRequest(
    id: string,
    patch: { status?: ServiceRequestStatus; assignedTechnician?: string; internalNotes?: string }
  ): Promise<ServiceRequestRecord> {
    const validStatuses = new Set<ServiceRequestStatus>(['New', 'Dispatched', 'Completed', 'Cancelled']);
    return this.runSerialized(async (db) => {
      const record = db.serviceRequests.find((item) => item.id === id);
      if (!record) {
        throw new Error('Service request not found.');
      }
      if (patch.status && validStatuses.has(patch.status)) {
        record.status = patch.status;
      }
      if (patch.assignedTechnician !== undefined) {
        record.assignedTechnician = patch.assignedTechnician.trim().slice(0, 80);
      }
      if (patch.internalNotes !== undefined) {
        record.internalNotes = patch.internalNotes.trim().slice(0, 2000);
      }
      record.updatedAt = new Date().toISOString();
      await this.persist(db);
      return record;
    });
  }

  async listReviews(): Promise<CustomerReview[]> {
    const db = await this.ensureInitialized();
    const list = Array.isArray(db.reviews) ? db.reviews : [];
    return [...list].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  async createReview(input: ReviewSubmissionPayload): Promise<CustomerReview> {
    const author = (input.author || '').trim();
    const location = (input.location || '').trim();
    const text = (input.text || '').trim();
    const equipmentPurchased = (input.equipmentPurchased || '').trim().slice(0, 140);
    const parsedRating = Number(input.rating);
    const rating = Number.isFinite(parsedRating)
      ? Math.min(5, Math.max(1, Math.round(parsedRating)))
      : 5;

    if (author.length < 2) {
      throw new Error('Please enter your name or farm name.');
    }
    if (location.length < 2) {
      throw new Error('Please enter your village, town, or district.');
    }
    if (text.length < 5) {
      throw new Error('Please write a short review (at least 5 characters).');
    }

    return this.runSerialized(async (db) => {
      if (!Array.isArray(db.reviews)) {
        db.reviews = [];
      }
      const review: CustomerReview = {
        id: crypto.randomUUID(),
        author: author.slice(0, 100),
        location: location.slice(0, 120),
        equipmentPurchased: equipmentPurchased || undefined,
        rating,
        text: text.slice(0, 1200),
        createdAt: new Date().toISOString(),
      };
      db.reviews.unshift(review);
      await this.persist(db);
      return review;
    });
  }

  async deleteReview(id: string): Promise<void> {
    return this.runSerialized(async (db) => {
      if (!Array.isArray(db.reviews)) return;
      const before = db.reviews.length;
      db.reviews = db.reviews.filter((r) => r.id !== id);
      if (db.reviews.length === before) {
        throw new Error('Customer review not found.');
      }
      await this.persist(db);
    });
  }
}
