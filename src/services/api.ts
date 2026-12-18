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
  SiteSettings,
} from '../types';

export interface PortalSession {
  token: string;
  user: PortalUserPublic;
}

async function parseJsonResponse<T>(res: Response): Promise<T> {
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const fallbackMessage =
      res.status === 404
        ? 'Portal API endpoint not found (404). Ensure the /api serverless functions and vercel.json are deployed.'
        : `Request failed (${res.status})`;
    const message =
      typeof (data as { error?: unknown }).error === 'string'
        ? (data as { error: string }).error
        : fallbackMessage;
    throw new Error(message);
  }
  return data as T;
}

function authHeaders(token: string): Record<string, string> {
  return {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`,
  };
}

// --- Public Storefront APIs ---
export async function fetchCatalog(): Promise<{
  inventory: MachineryItem[];
  branches: BranchLocation[];
  salesTeam: SalesRepPublic[];
  siteSettings: SiteSettings;
  reviews: CustomerReview[];
}> {
  const res = await fetch('/api/catalog');
  return parseJsonResponse(res);
}

export async function submitInquiry(
  payload: InquiryFormData
): Promise<{ ok: boolean; referenceId: string; createdAt: string; assignedTo?: string }> {
  const res = await fetch('/api/inquiries', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return parseJsonResponse(res);
}

export async function submitServiceRequest(
  payload: ServiceRequestPayload
): Promise<{ ok: boolean; referenceId: string; createdAt: string }> {
  const res = await fetch('/api/service-requests', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return parseJsonResponse(res);
}

export async function submitCustomerReview(
  payload: ReviewSubmissionPayload
): Promise<{ ok: boolean; review: CustomerReview }> {
  const res = await fetch('/api/reviews', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return parseJsonResponse(res);
}

export async function deleteCustomerReview(token: string, id: string): Promise<{ ok: boolean }> {
  const res = await fetch(`/api/portal/reviews/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  });
  return parseJsonResponse(res);
}

// --- Portal Auth APIs (Registered Users Only) ---
export async function fetchAuthStatus(): Promise<{
  loginOnly: boolean;
  portalConfigured: boolean;
  authMode?: 'environment' | 'database' | 'unconfigured';
  smtpConfigured?: boolean;
}> {
  const res = await fetch('/api/auth/status');
  return parseJsonResponse(res);
}

export async function loginPortal(payload: {
  username: string;
  password: string;
}): Promise<PortalSession> {
  const res = await fetch('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return parseJsonResponse(res);
}

export async function changeOwnPassword(
  token: string,
  payload: { currentPassword: string; newPassword: string }
): Promise<{ ok: boolean }> {
  const res = await fetch('/api/auth/change-password', {
    method: 'POST',
    headers: authHeaders(token),
    body: JSON.stringify(payload),
  });
  return parseJsonResponse(res);
}

export async function updateOwnProfile(
  token: string,
  patch: {
    displayName?: string;
    title?: string;
    branch?: string;
    photoUrl?: string;
    whatsapp?: string;
    whatsappLink?: string;
  }
): Promise<{ user: PortalUserPublic }> {
  const res = await fetch('/api/portal/me', {
    method: 'PATCH',
    headers: authHeaders(token),
    body: JSON.stringify(patch),
  });
  return parseJsonResponse(res);
}

export async function sendPortalHeartbeat(
  token: string
): Promise<{ ok: boolean; user?: PortalUserPublic }> {
  const res = await fetch('/api/portal/heartbeat', {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
  });
  return parseJsonResponse(res);
}

export async function logoutPortal(token: string): Promise<{ ok: boolean }> {
  const res = await fetch('/api/portal/logout', {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
  });
  return parseJsonResponse(res);
}

// --- Customer Requests CRM & Quote Sending ---
export async function fetchPortalRequests(token: string): Promise<{
  inquiries: CustomerInquiryRecord[];
  serviceRequests: ServiceRequestRecord[];
  smtpConfigured?: boolean;
}> {
  const res = await fetch('/api/portal/requests', {
    headers: { Authorization: `Bearer ${token}` },
  });
  return parseJsonResponse(res);
}

export async function claimCustomerInquiry(
  token: string,
  id: string
): Promise<{ inquiry: CustomerInquiryRecord }> {
  const res = await fetch(`/api/portal/inquiries/${encodeURIComponent(id)}/claim`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
  });
  return parseJsonResponse(res);
}

export async function updateInquiryRecord(
  token: string,
  id: string,
  patch: { status?: InquiryStatus; assignedTo?: string; internalNotes?: string; email?: string }
): Promise<{ inquiry: CustomerInquiryRecord }> {
  const res = await fetch(`/api/portal/inquiries/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    headers: authHeaders(token),
    body: JSON.stringify(patch),
  });
  return parseJsonResponse(res);
}

export async function sendCustomerQuote(
  token: string,
  inquiryId: string,
  payload: {
    fileName: string;
    fileData: string;
    deliveryMethod: 'email' | 'whatsapp';
    recipientEmail?: string;
    subject?: string;
    message?: string;
  }
): Promise<{
  ok: boolean;
  emailSent: boolean;
  deliveryNote: string;
  quoteRecord: SentQuoteRecord;
  inquiry: CustomerInquiryRecord;
}> {
  const res = await fetch(`/api/portal/inquiries/${encodeURIComponent(inquiryId)}/send-quote`, {
    method: 'POST',
    headers: authHeaders(token),
    body: JSON.stringify(payload),
  });
  return parseJsonResponse(res);
}

export async function updateServiceRequestRecord(
  token: string,
  id: string,
  patch: { status?: ServiceRequestStatus; assignedTechnician?: string; internalNotes?: string }
): Promise<{ serviceRequest: ServiceRequestRecord }> {
  const res = await fetch(`/api/portal/service-requests/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    headers: authHeaders(token),
    body: JSON.stringify(patch),
  });
  return parseJsonResponse(res);
}

// --- Machinery, Pictures & Website Settings ---
export async function uploadMachineryImage(
  token: string,
  imageData: string
): Promise<{ publicUrl: string; sizeBytes: number }> {
  const res = await fetch('/api/portal/upload-image', {
    method: 'POST',
    headers: authHeaders(token),
    body: JSON.stringify({ imageData }),
  });
  return parseJsonResponse(res);
}

export async function updateSiteSettings(
  token: string,
  patch: Partial<SiteSettings> & { resetToDefaults?: boolean }
): Promise<{ siteSettings: SiteSettings }> {
  const res = await fetch('/api/portal/site-settings', {
    method: 'PUT',
    headers: authHeaders(token),
    body: JSON.stringify(patch),
  });
  return parseJsonResponse(res);
}

export async function createMachineryItem(
  token: string,
  payload: Partial<MachineryItem>
): Promise<{ item: MachineryItem }> {
  const res = await fetch('/api/portal/inventory', {
    method: 'POST',
    headers: authHeaders(token),
    body: JSON.stringify(payload),
  });
  return parseJsonResponse(res);
}

export async function updateMachineryItem(
  token: string,
  id: string,
  payload: Partial<MachineryItem>
): Promise<{ item: MachineryItem }> {
  const res = await fetch(`/api/portal/inventory/${encodeURIComponent(id)}`, {
    method: 'PUT',
    headers: authHeaders(token),
    body: JSON.stringify(payload),
  });
  return parseJsonResponse(res);
}

export async function deleteMachineryItem(token: string, id: string): Promise<{ ok: boolean }> {
  const res = await fetch(`/api/portal/inventory/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  });
  return parseJsonResponse(res);
}

// --- Branches (Admin) ---
export async function updateBranchItem(
  token: string,
  index: number,
  patch: Partial<BranchLocation>
): Promise<{ branch: BranchLocation }> {
  const res = await fetch(`/api/portal/branches/${index}`, {
    method: 'PUT',
    headers: authHeaders(token),
    body: JSON.stringify(patch),
  });
  return parseJsonResponse(res);
}

// --- Staff & Sales Team Management (Admin) ---
export async function fetchStaffAccounts(
  token: string
): Promise<{ users: PortalUserPublic[] }> {
  const res = await fetch('/api/portal/staff', {
    headers: { Authorization: `Bearer ${token}` },
  });
  return parseJsonResponse(res);
}

export async function createStaffAccount(
  token: string,
  payload: {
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
  }
): Promise<{ user: PortalUserPublic }> {
  const res = await fetch('/api/portal/staff', {
    method: 'POST',
    headers: authHeaders(token),
    body: JSON.stringify(payload),
  });
  return parseJsonResponse(res);
}

export async function updateStaffAccount(
  token: string,
  id: string,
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
  }
): Promise<{ user: PortalUserPublic }> {
  const res = await fetch(`/api/portal/staff/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    headers: authHeaders(token),
    body: JSON.stringify(patch),
  });
  return parseJsonResponse(res);
}

export async function deleteStaffAccount(token: string, id: string): Promise<{ ok: boolean }> {
  const res = await fetch(`/api/portal/staff/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  });
  return parseJsonResponse(res);
}
