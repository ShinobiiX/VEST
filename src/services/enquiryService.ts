import {
  EnquiryType,
  PropertyEnquiryPayload,
  PropertyEnquiryResult,
} from '../types/property';

const LAST_SUBMIT_KEY = 'vest_enquiry_last_ts';
const COOLDOWN_MS = 4000;

export class EnquirySubmissionError extends Error {
  fieldErrors?: Record<string, string>;
  status?: number;

  constructor(message: string, options?: { fieldErrors?: Record<string, string>; status?: number }) {
    super(message);
    this.name = 'EnquirySubmissionError';
    this.fieldErrors = options?.fieldErrors;
    this.status = options?.status;
  }
}

export function validateEnquiryInput(input: {
  fullName: string;
  email: string;
  subject: string;
  message: string;
  phone?: string;
}): Record<string, string> {
  const errors: Record<string, string> = {};
  if (input.fullName.trim().length < 2) {
    errors.fullName = 'Please enter your full name.';
  }
  const emailRegex = /^[^\s@<>()[\]\\,;:'"]+@[^\s@<>()[\]\\,;:'"]+\.[^\s@<>()[\]\\,;:'"]{2,}$/;
  if (!emailRegex.test(input.email.trim())) {
    errors.email = 'Please enter a valid email address.';
  }
  if (input.phone && input.phone.trim().length > 0 && input.phone.trim().length < 7) {
    errors.phone = 'Please enter a valid phone number or leave it blank.';
  }
  if (input.subject.trim().length < 3) {
    errors.subject = 'Please include a brief enquiry subject.';
  }
  if (input.message.trim().length < 12) {
    errors.message = 'Please share at least a short message (12+ characters).';
  }
  return errors;
}

function resolveEndpoint(enquiryType: EnquiryType): string {
  const override = (import.meta.env.VITE_ENQUIRY_ENDPOINT as string | undefined)?.trim();
  if (override) return override;
  return enquiryType === 'contact' ? '/api/contact' : '/api/marketplace-enquiry';
}

export async function submitPropertyEnquiry(
  payload: PropertyEnquiryPayload
): Promise<PropertyEnquiryResult> {
  if (payload.honeypot && payload.honeypot.trim().length > 0) {
    throw new EnquirySubmissionError('Submission rejected. Please refresh and try again.');
  }

  try {
    const lastTs = Number(window.sessionStorage.getItem(LAST_SUBMIT_KEY) || '0');
    if (Date.now() - lastTs < COOLDOWN_MS) {
      throw new EnquirySubmissionError(
        'Please wait a few seconds before sending another enquiry.'
      );
    }
  } catch (err) {
    if (err instanceof EnquirySubmissionError) throw err;
  }

  const enquiryType: EnquiryType = payload.enquiryType ?? 'contact';
  const endpoint = resolveEndpoint(enquiryType);

  let response: Response;
  try {
    response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        ...payload,
        enquiryType,
        sourceUrl:
          payload.sourceUrl ||
          (typeof window !== 'undefined' ? window.location.href : undefined),
      }),
    });
  } catch {
    throw new EnquirySubmissionError(
      'Unable to reach the enquiry server. Please check your connection and try again.'
    );
  }

  const data = (await response.json().catch(() => null)) as {
    ok?: boolean;
    referenceId?: string;
    notificationSent?: boolean;
    confirmationSent?: boolean;
    brevoMessageId?: string;
    message?: string;
    error?: string;
    fieldErrors?: Record<string, string>;
  } | null;

  if (!response.ok || !data?.ok || !data.notificationSent) {
    throw new EnquirySubmissionError(
      data?.error ||
        `Unable to send your enquiry right now (status ${response.status}). Please try again later.`,
      {
        fieldErrors: data?.fieldErrors,
        status: response.status,
      }
    );
  }

  try {
    window.sessionStorage.setItem(LAST_SUBMIT_KEY, String(Date.now()));
  } catch {
    // ignore storage restrictions
  }

  return {
    ok: true,
    referenceId: data.referenceId || 'VEST-RECEIVED',
    notificationSent: true,
    confirmationSent: Boolean(data.confirmationSent),
    brevoMessageId: data.brevoMessageId,
    mode: 'api',
    message:
      data.message ||
      'Thank you for your enquiry. Our team will review your message and respond shortly.',
  };
}
