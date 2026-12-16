import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';

export const MAX_UPLOAD_BYTES = 8 * 1024 * 1024; // 8MB
export const MAX_QUOTE_BYTES = 10 * 1024 * 1024; // 10MB

export function detectImageExtension(buffer: Buffer): '.png' | '.jpg' | '.webp' | null {
  if (buffer.length < 12) {
    return null;
  }
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return '.png';
  }
  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return '.jpg';
  }
  // WEBP: RIFF .... WEBP
  if (
    buffer[0] === 0x52 &&
    buffer[1] === 0x49 &&
    buffer[2] === 0x46 &&
    buffer[3] === 0x46 &&
    buffer[8] === 0x57 &&
    buffer[9] === 0x45 &&
    buffer[10] === 0x42 &&
    buffer[11] === 0x50
  ) {
    return '.webp';
  }
  return null;
}

export function detectQuoteExtension(
  buffer: Buffer
): { ext: '.pdf' | '.png' | '.jpg' | '.webp'; contentType: string } | null {
  if (
    buffer.length >= 5 &&
    buffer[0] === 0x25 && // %
    buffer[1] === 0x50 && // P
    buffer[2] === 0x44 && // D
    buffer[3] === 0x46 && // F
    buffer[4] === 0x2d // -
  ) {
    return { ext: '.pdf', contentType: 'application/pdf' };
  }
  const imgExt = detectImageExtension(buffer);
  if (imgExt === '.png') return { ext: '.png', contentType: 'image/png' };
  if (imgExt === '.jpg') return { ext: '.jpg', contentType: 'image/jpeg' };
  if (imgExt === '.webp') return { ext: '.webp', contentType: 'image/webp' };
  return null;
}

export async function saveUploadedImage(
  uploadDir: string,
  base64Payload: string
): Promise<{ publicUrl: string; sizeBytes: number }> {
  if (typeof base64Payload !== 'string' || !base64Payload.trim()) {
    throw new Error('Image data is required.');
  }

  let rawBase64 = base64Payload.trim();
  const dataUrlPrefix = /^data:(image\/(?:png|jpeg|jpg|webp));base64,(.+)$/i;
  const match = rawBase64.match(dataUrlPrefix);
  if (rawBase64.startsWith('data:')) {
    if (!match) {
      throw new Error('Only PNG, JPEG, and WEBP image uploads are supported.');
    }
    rawBase64 = match[2];
  }

  // Quick size sanity bound before full decode
  if (rawBase64.length > MAX_UPLOAD_BYTES * 1.45) {
    throw new Error('Image exceeds the 8MB maximum file size.');
  }

  const buffer = Buffer.from(rawBase64, 'base64');
  if (buffer.length === 0 || buffer.length > MAX_UPLOAD_BYTES) {
    throw new Error('Image must be a valid file under 8MB.');
  }

  const ext = detectImageExtension(buffer);
  if (!ext) {
    throw new Error('Unsupported or corrupted image file. Please upload a valid PNG, JPG, or WEBP photo.');
  }

  const resolvedUploadDir = path.resolve(uploadDir);
  await fs.mkdir(resolvedUploadDir, { recursive: true });

  const safeFilename = `${crypto.randomUUID()}${ext}`;
  const targetPath = path.resolve(resolvedUploadDir, safeFilename);
  if (!targetPath.startsWith(resolvedUploadDir + path.sep)) {
    throw new Error('Invalid upload target path.');
  }

  await fs.writeFile(targetPath, buffer);
  return {
    publicUrl: `/uploads/${safeFilename}`,
    sizeBytes: buffer.length,
  };
}

export async function saveUploadedQuoteFile(
  uploadDir: string,
  base64Payload: string,
  originalFileName?: string
): Promise<{
  publicUrl: string;
  fileName: string;
  sizeBytes: number;
  contentType: string;
  buffer: Buffer;
}> {
  if (typeof base64Payload !== 'string' || !base64Payload.trim()) {
    throw new Error('Please upload a quotation file (PDF, PNG, JPG, or WEBP).');
  }

  let rawBase64 = base64Payload.trim();
  const dataUrlPrefix =
    /^data:(application\/pdf|image\/(?:png|jpeg|jpg|webp));base64,(.+)$/i;
  const match = rawBase64.match(dataUrlPrefix);
  if (rawBase64.startsWith('data:')) {
    if (!match) {
      throw new Error('Quotation uploads must be a PDF, PNG, JPG, or WEBP file.');
    }
    rawBase64 = match[2];
  }

  if (rawBase64.length > MAX_QUOTE_BYTES * 1.45) {
    throw new Error('Quotation file exceeds the 10MB maximum upload limit.');
  }

  const buffer = Buffer.from(rawBase64, 'base64');
  if (buffer.length === 0 || buffer.length > MAX_QUOTE_BYTES) {
    throw new Error('Quotation file must be a valid non-empty PDF or image under 10MB.');
  }

  const detected = detectQuoteExtension(buffer);
  if (!detected) {
    throw new Error(
      'Invalid or unsupported quotation file format. Please upload a valid PDF, PNG, JPG, or WEBP.'
    );
  }

  const quotesDir = path.resolve(uploadDir, 'quotes');
  await fs.mkdir(quotesDir, { recursive: true });

  const safeStoredName = `${crypto.randomUUID()}${detected.ext}`;
  const targetPath = path.resolve(quotesDir, safeStoredName);
  if (!targetPath.startsWith(quotesDir + path.sep)) {
    throw new Error('Invalid quote target path.');
  }

  await fs.writeFile(targetPath, buffer);

  const cleanedOriginal = String(originalFileName || `RY-AGRI-Quote${detected.ext}`)
    .replace(/[\r\n\0/\\]+/g, ' ')
    .trim()
    .slice(0, 120);
  const displayName = cleanedOriginal || `RY-AGRI-Quote${detected.ext}`;

  return {
    publicUrl: `/uploads/quotes/${safeStoredName}`,
    fileName: displayName,
    sizeBytes: buffer.length,
    contentType: detected.contentType,
    buffer,
  };
}

export function sanitizeImageUrl(rawUrl: string): string | null {
  if (typeof rawUrl !== 'string') {
    return null;
  }
  const trimmed = rawUrl.trim();
  if (!trimmed || trimmed.length > 2048 || /[\s\u0000-\u001f]/.test(trimmed)) {
    return null;
  }

  if (trimmed.startsWith('/assets/') || trimmed.startsWith('/uploads/')) {
    if (trimmed.includes('..') || trimmed.includes('\\')) {
      return null;
    }
    return trimmed;
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

export function sanitizeSafeWebUrl(rawUrl: string, allowRelativeAssets = false): string | null {
  if (typeof rawUrl !== 'string') {
    return null;
  }
  const trimmed = rawUrl.trim();
  if (!trimmed || trimmed.length > 2048 || /[\s\u0000-\u001f]/.test(trimmed)) {
    return null;
  }
  if (allowRelativeAssets && (trimmed.startsWith('/assets/') || trimmed.startsWith('/uploads/'))) {
    if (trimmed.includes('..') || trimmed.includes('\\')) {
      return null;
    }
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

export function sanitizeWhatsAppUrl(rawLink?: string, rawPhone?: string): string {
  const link = (rawLink || '').trim();
  if (link) {
    try {
      const parsed = new URL(link);
      const host = parsed.hostname.toLowerCase();
      if (
        parsed.protocol === 'https:' &&
        (host === 'wa.me' || host === 'api.whatsapp.com' || host === 'whatsapp.com' || host === 'www.whatsapp.com')
      ) {
        return parsed.toString();
      }
    } catch {
      // Fall back to phone digits if link wasn't a valid URL
    }
  }
  const rawDigits = (rawPhone || '').replace(/\D/g, '');
  const digits = rawDigits.length === 8 ? `267${rawDigits}` : rawDigits;
  if (digits.length >= 7) {
    return `https://wa.me/${digits}`;
  }
  return '';
}
