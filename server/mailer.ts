import nodemailer from 'nodemailer';

function cleanEnv(raw?: string): string {
  const trimmed = (raw ?? '').trim();
  if (
    trimmed.length >= 2 &&
    ((trimmed.startsWith('"') && trimmed.endsWith('"')) ||
      (trimmed.startsWith("'") && trimmed.endsWith("'")))
  ) {
    return trimmed.slice(1, -1).trim();
  }
  return trimmed;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function getSmtpConfig() {
  const host = cleanEnv(process.env.SMTP_HOST);
  const port = Number(cleanEnv(process.env.SMTP_PORT) || '587');
  const secureRaw = cleanEnv(process.env.SMTP_SECURE).toLowerCase();
  const secure = secureRaw === 'true' || port === 465;
  const user = cleanEnv(process.env.SMTP_USER);
  const pass = cleanEnv(process.env.SMTP_PASS);
  const from = cleanEnv(process.env.SMTP_FROM) || user || 'Adminbw@ryagri.com';
  return { host, port, secure, user, pass, from };
}

export function isSmtpConfigured(): boolean {
  const cfg = getSmtpConfig();
  return Boolean(cfg.host && cfg.user && cfg.pass);
}

export interface SendQuotationEmailInput {
  to: string;
  customerName: string;
  referenceId: string;
  machineryName?: string;
  subject?: string;
  message?: string;
  attachmentFileName: string;
  attachmentContentType: string;
  attachmentBuffer: Buffer;
}

export async function sendQuotationEmail(
  input: SendQuotationEmailInput
): Promise<{ sent: boolean; messageId?: string; note: string }> {
  const to = input.to.replace(/[\r\n]+/g, '').trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(to)) {
    throw new Error('Customer does not have a valid email address on record.');
  }

  if (!isSmtpConfigured()) {
    return {
      sent: false,
      note: 'Quotation file uploaded and attached to customer record. Automated server email requires SMTP_HOST, SMTP_USER, and SMTP_PASS in hosting Environment Variables — use the Send via Email App or Send on WhatsApp button below to deliver immediately.',
    };
  }

  const cfg = getSmtpConfig();
  const transporter = nodemailer.createTransport({
    host: cfg.host,
    port: Number.isFinite(cfg.port) && cfg.port > 0 ? cfg.port : 587,
    secure: cfg.secure,
    auth: {
      user: cfg.user,
      pass: cfg.pass,
    },
  });

  const safeSubject = (
    input.subject ||
    `RY AGRI Botswana Official Quotation — ${input.referenceId}`
  )
    .replace(/[\r\n]+/g, ' ')
    .trim()
    .slice(0, 180);

  const bodyText =
    input.message?.trim() ||
    `Dear ${input.customerName},\n\nPlease find attached your official quotation from RY AGRI Botswana (${input.referenceId})${input.machineryName ? ` for ${input.machineryName}` : ''}.\n\nShould you require any adjustments or pro-forma invoice updates for bank, CEDA, or NDB processing, please reply to this email or contact us on WhatsApp (+267 74 448 655).\n\nKind regards,\nRY AGRI Botswana\nNo 4, Lot 28, Mmamashia, Botswana`;

  const htmlBody = `
    <div style="font-family: Arial, sans-serif; color: #111827; line-height: 1.6; max-width: 640px; margin: 0 auto;">
      <div style="background: #b91c1c; color: #ffffff; padding: 16px 20px; border-radius: 8px 8px 0 0;">
        <strong>RY AGRI BOTSWANA</strong> &middot; Official Machinery Quotation
      </div>
      <div style="border: 1px solid #e5e7eb; border-top: none; padding: 20px; border-radius: 0 0 8px 8px;">
        <p style="font-size: 13px; color: #6b7280; margin-top: 0;">
          Reference: <strong>${escapeHtml(input.referenceId)}</strong>
          ${input.machineryName ? ` &middot; Equipment: <strong>${escapeHtml(input.machineryName)}</strong>` : ''}
        </p>
        <div style="white-space: pre-wrap; font-size: 14px;">${escapeHtml(bodyText)}</div>
      </div>
    </div>
  `;

  const info = await transporter.sendMail({
    from: `"RY AGRI Botswana" <${cfg.from.replace(/[\r\n<>]+/g, '').trim()}>`,
    to,
    subject: safeSubject,
    text: bodyText,
    html: htmlBody,
    attachments: [
      {
        filename: input.attachmentFileName,
        content: input.attachmentBuffer,
        contentType: input.attachmentContentType,
      },
    ],
  });

  return {
    sent: true,
    messageId: info.messageId,
    note: `Quotation emailed directly to ${to} with attachment (${input.attachmentFileName}).`,
  };
}
