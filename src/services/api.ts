import type {
  BranchLocation,
  CustomerInquiryRecord,
  InquiryFormData,
  InquiryStatus,
  MachineryItem,
  PortalRole,
  PortalUserPublic,
  ServiceRequestPayload,
  ServiceRequestRecord,
  ServiceRequestStatus,
} from '../types';

export interface PortalSession {
  token: string;
  user: PortalUserPublic;
}

async function parseJsonResponse<T>(res: Response): Promise<T> {
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const message =
      typeof (data as { error?: unknown }).error === 'string'
        ? (data as { error: string }).error
        : `Request failed (${res.status})`;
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
}> {
  const res = await fetch('/api/catalog');
  return parseJsonResponse(res);
}

export async function submitInquiry(
  payload: InquiryFormData
): Promise<{ ok: boolean; referenceId: string; createdAt: string }> {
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

// --- Portal Auth APIs ---
export async function fetchAuthStatus(): Promise<{
  needsBootstrap: boolean;
  envAdminConfigured: boolean;
}> {
  const res = await fetch('/api/auth/status');
  return parseJsonResponse(res);
}

export async function bootstrapOwnerAccount(payload: {
  username: string;
  displayName: string;
  password: string;
}): Promise<PortalSession> {
  const res = await fetch('/api/auth/bootstrap', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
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

// --- Customer Requests CRM ---
export async function fetchPortalRequests(token: string): Promise<{
  inquiries: CustomerInquiryRecord[];
  serviceRequests: ServiceRequestRecord[];
}> {
  const res = await fetch('/api/portal/requests', {
    headers: { Authorization: `Bearer ${token}` },
  });
  return parseJsonResponse(res);
}

export async function updateInquiryRecord(
  token: string,
  id: string,
  patch: { status?: InquiryStatus; assignedTo?: string; internalNotes?: string }
): Promise<{ inquiry: CustomerInquiryRecord }> {
  const res = await fetch(`/api/portal/inquiries/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    headers: authHeaders(token),
    body: JSON.stringify(patch),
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

// --- Machinery & Picture Management ---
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

// --- Branches (Owner) ---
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

// --- Staff Management (Owner) ---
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
