import {
  EnquiryKind,
  NormalizedEnquiry,
  buildConfirmationEmail,
  buildNotificationEmail,
  sanitizeHeaderText,
  sanitizeHttpUrl,
} from './emailTemplates';

export const BREVO_SMTP_ENDPOINT = 'https://api.brevo.com/v3/smtp/email';

export type ServerEnv = Record<string, string | undefined>;

const VALID_KINDS: EnquiryKind[] = ['contact', 'property', 'investment', 'listing'];
const EMAIL_REGEX = /^[^\s@<>()[\]\\,;:'"]+@[^\s@<>()[\]\\,;:'"]+\.[^\s@<>()[\]\\,;:'"]{2,}$/;

// Safely access Node.js process.env without requiring @types/node in the Vite browser tsconfig
function getRuntimeEnv(): ServerEnv {
  const g = globalThis as unknown as { process?: { env?: ServerEnv } };
  return g.process?.env ?? {};
}

export interface BrevoConfig {
  apiKey: string;
  senderEmail: string;
  senderName: string;
  notificationEmail: string;
  notificationEmails: string[];
}

export interface BrevoSendResult {
  ok: boolean;
  messageId?: string;
  statusCode?: number;
  error?: string;
}

export interface EnquiryDeliveryResult {
  ok: boolean;
  referenceId: string;
  notificationSent: boolean;
  confirmationSent: boolean;
  brevoMessageId?: string;
  confirmationMessageId?: string;
  error?: string;
}

function stripWrappingQuotes(value: string): string {
  const t = value.trim();
  if ((t.startsWith('"') && t.endsWith('"')) || (t.startsWith("'") && t.endsWith("'"))) {
    return t.slice(1, -1).trim();
  }
  return t;
}

export function readBrevoConfig(env: ServerEnv = getRuntimeEnv()): BrevoConfig | null {
  const apiKey = stripWrappingQuotes(env.BREVO_API_KEY || '');
  const senderEmail = stripWrappingQuotes(env.BREVO_SENDER_EMAIL || '');
  const senderName =
    sanitizeHeaderText(stripWrappingQuotes(env.BREVO_SENDER_NAME || 'VEST'), 80) || 'VEST';
  const rawNotifications = stripWrappingQuotes(env.VEST_NOTIFICATION_EMAIL || '');

  const notificationEmails = rawNotifications
    .split(',')
    .map((addr) => addr.trim())
    .filter((addr) => addr.length > 0);

  if (!apiKey || !senderEmail || notificationEmails.length === 0) {
    return null;
  }

  if (!EMAIL_REGEX.test(senderEmail)) {
    return null;
  }

  if (!notificationEmails.every((addr) => EMAIL_REGEX.test(addr))) {
    return null;
  }

  return {
    apiKey,
    senderEmail,
    senderName,
    notificationEmail: notificationEmails[0],
    notificationEmails,
  };
}

export function getMissingBrevoEnvKeys(env: ServerEnv = getRuntimeEnv()): string[] {
  const missing: string[] = [];
  if (!env.BREVO_API_KEY?.trim()) missing.push('BREVO_API_KEY');
  if (!env.BREVO_SENDER_EMAIL?.trim()) missing.push('BREVO_SENDER_EMAIL');
  if (!env.VEST_NOTIFICATION_EMAIL?.trim()) missing.push('VEST_NOTIFICATION_EMAIL');
  return missing;
}

function makeReferenceId(kind: EnquiryKind): string {
  const prefix = kind === 'contact' ? 'VEST-CON' : 'VEST-MKT';
  const bytes = new Uint8Array(3);
  globalThis.crypto.getRandomValues(bytes);
  const rand = Array.from(bytes, (b) => b.toString(16).padStart(2, '0'))
    .join('')
    .toUpperCase();
  const stamp = Date.now().toString(36).toUpperCase().slice(-4);
  return `${prefix}-${stamp}-${rand}`;
}

function cleanText(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  // Remove ASCII control characters except newlines/tabs for message bodies
  return value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim().slice(0, maxLen);
}

export function validateAndNormalizeEnquiry(
  raw: unknown,
  defaultKind: EnquiryKind = 'contact'
): { ok: true; data: NormalizedEnquiry } | { ok: false; fieldErrors: Record<string, string>; error: string } {
  if (!raw || typeof raw !== 'object') {
    return {
      ok: false,
      fieldErrors: {},
      error: 'Invalid enquiry payload.',
    };
  }

  const input = raw as Record<string, unknown>;

  // Honeypot spam trap
  if (typeof input.honeypot === 'string' && input.honeypot.trim().length > 0) {
    return {
      ok: false,
      fieldErrors: {},
      error: 'Submission rejected by spam protection.',
    };
  }

  // Optional form start timestamp check against instant bot posts
  if (typeof input.startedAt === 'number' && Number.isFinite(input.startedAt)) {
    const elapsed = Date.now() - input.startedAt;
    if (elapsed >= 0 && elapsed < 700) {
      return {
        ok: false,
        fieldErrors: {},
        error: 'Submission sent too quickly. Please review your details and try again.',
      };
    }
  }

  const requestedKind =
    typeof input.enquiryType === 'string' && VALID_KINDS.includes(input.enquiryType as EnquiryKind)
      ? (input.enquiryType as EnquiryKind)
      : defaultKind;

  const fullName = sanitizeHeaderText(cleanText(input.fullName, 120), 120);
  const email = sanitizeHeaderText(cleanText(input.email, 254), 254).toLowerCase();
  const phone = sanitizeHeaderText(cleanText(input.phone, 32), 32);
  const subject = sanitizeHeaderText(cleanText(input.subject, 160), 160);
  const message = cleanText(input.message, 4000);
  const topic = sanitizeHeaderText(cleanText(input.topic, 80), 80);

  const fieldErrors: Record<string, string> = {};

  if (fullName.length < 2) {
    fieldErrors.fullName = 'Please enter your full name (at least 2 characters).';
  }
  if (!EMAIL_REGEX.test(email)) {
    fieldErrors.email = 'Please enter a valid email address.';
  }
  if (phone.length > 0 && phone.length < 7) {
    fieldErrors.phone = 'Please enter a valid phone number or leave it blank.';
  }
  if (subject.length < 3) {
    fieldErrors.subject = 'Please include a brief enquiry subject.';
  }
  if (message.length < 12) {
    fieldErrors.message = 'Please share a message of at least 12 characters.';
  }

  if (Object.keys(fieldErrors).length > 0) {
    return {
      ok: false,
      fieldErrors,
      error: 'Please correct the highlighted fields and try again.',
    };
  }

  const propertyId = sanitizeHeaderText(cleanText(input.propertyId, 100), 100) || undefined;
  const propertySlug = sanitizeHeaderText(cleanText(input.propertySlug, 120), 120) || undefined;
  const propertyName = sanitizeHeaderText(cleanText(input.propertyName, 140), 140) || undefined;
  const propertyReference =
    sanitizeHeaderText(cleanText(input.propertyReference, 64), 64) || undefined;
  const propertyCategory =
    sanitizeHeaderText(cleanText(input.propertyCategory, 80), 80) || undefined;
  const sourceUrl = sanitizeHttpUrl(
    typeof input.sourceUrl === 'string' ? cleanText(input.sourceUrl, 500) : undefined
  );

  // Sanitize optional form-specific extra fields (flat string key/value pairs)
  let extraFields: Record<string, string> | undefined;
  if (input.extraFields && typeof input.extraFields === 'object' && !Array.isArray(input.extraFields)) {
    const cleaned: Record<string, string> = {};
    let count = 0;
    for (const [k, v] of Object.entries(input.extraFields as Record<string, unknown>)) {
      if (count >= 12) break;
      if (typeof v === 'string' || typeof v === 'number') {
        const key = sanitizeHeaderText(cleanText(k, 60), 60);
        const val = cleanText(String(v), 300);
        if (key && val) {
          cleaned[key] = val;
          count++;
        }
      }
    }
    if (count > 0) extraFields = cleaned;
  }

  const referenceId =
    typeof input.referenceId === 'string' && /^VEST-[A-Z0-9-]{6,24}$/.test(input.referenceId.trim())
      ? input.referenceId.trim()
      : makeReferenceId(requestedKind);

  return {
    ok: true,
    data: {
      enquiryType: requestedKind,
      referenceId,
      submittedAt: new Date().toISOString(),
      fullName,
      email,
      phone: phone || undefined,
      subject,
      message,
      topic: topic || undefined,
      propertyId,
      propertySlug,
      propertyName,
      propertyReference,
      propertyCategory,
      sourceUrl,
      extraFields,
    },
  };
}

export async function sendBrevoEmail(params: {
  config: BrevoConfig;
  toEmail: string | string[];
  toName?: string;
  subject: string;
  htmlContent: string;
  textContent: string;
  replyToEmail?: string;
  replyToName?: string;
  tags?: string[];
  fetchImpl?: typeof fetch;
}): Promise<BrevoSendResult> {
  const f = params.fetchImpl ?? fetch;
  const recipients = Array.isArray(params.toEmail) ? params.toEmail : [params.toEmail];

  const body: Record<string, unknown> = {
    sender: {
      name: sanitizeHeaderText(params.config.senderName, 80) || 'VEST',
      email: params.config.senderEmail,
    },
    to: recipients.map((email) => ({
      email,
      ...(params.toName ? { name: sanitizeHeaderText(params.toName, 80) } : {}),
    })),
    subject: sanitizeHeaderText(params.subject, 180),
    htmlContent: params.htmlContent,
    textContent: params.textContent,
    ...(params.tags && params.tags.length > 0 ? { tags: params.tags } : {}),
  };

  if (params.replyToEmail && EMAIL_REGEX.test(params.replyToEmail)) {
    body.replyTo = {
      email: params.replyToEmail,
      ...(params.replyToName ? { name: sanitizeHeaderText(params.replyToName, 80) } : {}),
    };
  }

  try {
    const response = await f(BREVO_SMTP_ENDPOINT, {
      method: 'POST',
      headers: {
        accept: 'application/json',
        'content-type': 'application/json',
        'api-key': params.config.apiKey,
      },
      body: JSON.stringify(body),
    });

    const json = (await response.json().catch(() => ({}))) as {
      messageId?: string;
      message?: string;
      code?: string;
    };

    if (!response.ok) {
      return {
        ok: false,
        statusCode: response.status,
        error: json.message || `Brevo API error (${response.status}).`,
      };
    }

    return {
      ok: true,
      statusCode: response.status,
      messageId: json.messageId,
    };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Network error calling Brevo API.',
    };
  }
}

function logDeliveryEvent(event: {
  role: 'notification' | 'confirmation';
  enquiryType: EnquiryKind;
  referenceId: string;
  timestamp: string;
  ok: boolean;
  messageId?: string;
  statusCode?: number;
  error?: string;
}) {
  // Structured log intentionally omits API keys and personal visitor data (name/email/phone/message)
  const entry = JSON.stringify({
    service: 'vest-brevo',
    ...event,
  });
  if (event.ok) {
    console.info(entry);
  } else {
    console.error(entry);
  }
}

export async function dispatchEnquiryEmails(
  enquiry: NormalizedEnquiry,
  config: BrevoConfig,
  fetchImpl?: typeof fetch
): Promise<EnquiryDeliveryResult> {
  const notification = buildNotificationEmail(enquiry);

  // Step 1: Always deliver internal VEST team notification first (supports multiple recipients)
  const notifResult = await sendBrevoEmail({
    config,
    toEmail: config.notificationEmails,
    toName: 'VEST Team',
    subject: notification.subject,
    htmlContent: notification.htmlContent,
    textContent: notification.textContent,
    replyToEmail: enquiry.email,
    replyToName: enquiry.fullName,
    tags: ['vest-enquiry', `type-${enquiry.enquiryType}`, 'team-notification'],
    fetchImpl,
  });

  logDeliveryEvent({
    role: 'notification',
    enquiryType: enquiry.enquiryType,
    referenceId: enquiry.referenceId,
    timestamp: enquiry.submittedAt,
    ok: notifResult.ok,
    messageId: notifResult.messageId,
    statusCode: notifResult.statusCode,
    error: notifResult.error,
  });

  if (!notifResult.ok) {
    // Do NOT send visitor confirmation when team notification failed
    return {
      ok: false,
      referenceId: enquiry.referenceId,
      notificationSent: false,
      confirmationSent: false,
      error: 'Unable to deliver your enquiry at this time. Please try again later.',
    };
  }

  // Step 2: Send branded visitor confirmation email only after team notification succeeds
  const confirmation = buildConfirmationEmail(enquiry);
  const confirmResult = await sendBrevoEmail({
    config,
    toEmail: enquiry.email,
    toName: enquiry.fullName,
    subject: confirmation.subject,
    htmlContent: confirmation.htmlContent,
    textContent: confirmation.textContent,
    replyToEmail: config.notificationEmail,
    replyToName: config.senderName,
    tags: ['vest-enquiry', `type-${enquiry.enquiryType}`, 'visitor-confirmation'],
    fetchImpl,
  });

  logDeliveryEvent({
    role: 'confirmation',
    enquiryType: enquiry.enquiryType,
    referenceId: enquiry.referenceId,
    timestamp: enquiry.submittedAt,
    ok: confirmResult.ok,
    messageId: confirmResult.messageId,
    statusCode: confirmResult.statusCode,
    error: confirmResult.error,
  });

  return {
    ok: true,
    referenceId: enquiry.referenceId,
    notificationSent: true,
    confirmationSent: confirmResult.ok,
    brevoMessageId: notifResult.messageId,
    confirmationMessageId: confirmResult.messageId,
  };
}
