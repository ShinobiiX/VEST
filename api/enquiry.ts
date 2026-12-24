import type { IncomingMessage, ServerResponse } from 'node:http';
import {
  dispatchEnquiryEmails,
  getMissingBrevoEnvKeys,
  readBrevoConfig,
  validateAndNormalizeEnquiry,
} from '../src/lib/brevo';
import type { EnquiryKind } from '../src/lib/emailTemplates';

const MAX_BODY_BYTES = 32 * 1024; // 32 KB limit
const RATE_WINDOW_MS = 60 * 1000;
const RATE_MAX_REQUESTS = 8;

// Best-effort warm-instance sliding-window throttle.
// On multi-instance serverless platforms (e.g., Vercel), pair with an external store
// such as Upstash Redis or Vercel KV for strict distributed rate limiting.
const ipBuckets = new Map<string, number[]>();

interface ApiRequest extends IncomingMessage {
  body?: unknown;
}

interface ApiResponse extends ServerResponse {
  status?: (code: number) => ApiResponse;
  json?: (payload: unknown) => void;
}

function sendJson(res: ApiResponse, statusCode: number, payload: unknown) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');

  if (typeof res.status === 'function' && typeof res.json === 'function') {
    res.status(statusCode).json(payload);
    return;
  }

  res.statusCode = statusCode;
  res.end(JSON.stringify(payload));
}

function getClientIp(req: IncomingMessage): string {
  const fwd = req.headers['x-forwarded-for'];
  if (typeof fwd === 'string' && fwd.length > 0) {
    return fwd.split(',')[0].trim();
  }
  const realIp = req.headers['x-real-ip'];
  if (typeof realIp === 'string' && realIp.length > 0) {
    return realIp.trim();
  }
  return req.socket?.remoteAddress || 'unknown';
}

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const recent = (ipBuckets.get(ip) || []).filter((ts) => now - ts < RATE_WINDOW_MS);
  if (recent.length >= RATE_MAX_REQUESTS) {
    ipBuckets.set(ip, recent);
    return true;
  }
  recent.push(now);
  ipBuckets.set(ip, recent);

  // Periodic lightweight cleanup to keep memory bounded
  if (ipBuckets.size > 500) {
    for (const [key, timestamps] of ipBuckets.entries()) {
      const alive = timestamps.filter((ts) => now - ts < RATE_WINDOW_MS);
      if (alive.length === 0) ipBuckets.delete(key);
      else ipBuckets.set(key, alive);
    }
  }
  return false;
}

async function readJsonBody(req: ApiRequest): Promise<unknown> {
  if (req.body !== undefined && req.body !== null) {
    if (typeof req.body === 'string') {
      if (Buffer.byteLength(req.body, 'utf8') > MAX_BODY_BYTES) {
        throw new Error('PAYLOAD_TOO_LARGE');
      }
      return JSON.parse(req.body);
    }
    return req.body;
  }

  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    let total = 0;

    req.on('data', (chunk: Buffer) => {
      total += chunk.length;
      if (total > MAX_BODY_BYTES) {
        reject(new Error('PAYLOAD_TOO_LARGE'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });

    req.on('end', () => {
      if (chunks.length === 0) {
        resolve({});
        return;
      }
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString('utf8')));
      } catch {
        reject(new Error('INVALID_JSON'));
      }
    });

    req.on('error', reject);
  });
}

export async function handleEnquiryRequest(
  req: ApiRequest,
  res: ApiResponse,
  defaultKind: EnquiryKind = 'contact'
) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return sendJson(res, 405, {
      ok: false,
      error: 'Method not allowed. Use POST.',
    });
  }

  const contentType = String(req.headers['content-type'] || '');
  if (!contentType.includes('application/json')) {
    return sendJson(res, 415, {
      ok: false,
      error: 'Content-Type must be application/json.',
    });
  }

  const ip = getClientIp(req);
  if (isRateLimited(ip)) {
    return sendJson(res, 429, {
      ok: false,
      error: 'Too many requests. Please wait a minute before submitting again.',
    });
  }

  let parsedBody: unknown;
  try {
    parsedBody = await readJsonBody(req);
  } catch (err) {
    if (err instanceof Error && err.message === 'PAYLOAD_TOO_LARGE') {
      return sendJson(res, 413, {
        ok: false,
        error: 'Request payload is too large.',
      });
    }
    return sendJson(res, 400, {
      ok: false,
      error: 'Invalid JSON request body.',
    });
  }

  const validated = validateAndNormalizeEnquiry(parsedBody, defaultKind);
  if (!validated.ok) {
    return sendJson(res, 400, {
      ok: false,
      error: validated.error,
      fieldErrors: validated.fieldErrors,
    });
  }

  const config = readBrevoConfig(process.env);
  if (!config) {
    const missing = getMissingBrevoEnvKeys(process.env);
    console.error(
      JSON.stringify({
        service: 'vest-brevo',
        event: 'missing-config',
        missingKeys: missing,
        timestamp: new Date().toISOString(),
      })
    );
    return sendJson(res, 503, {
      ok: false,
      error:
        'Email delivery service is not configured yet. Please configure the required Brevo environment variables on the server.',
    });
  }

  const result = await dispatchEnquiryEmails(validated.data, config);
  if (!result.ok) {
    return sendJson(res, 502, {
      ok: false,
      referenceId: result.referenceId,
      notificationSent: false,
      confirmationSent: false,
      error: result.error || 'Failed to deliver enquiry email.',
    });
  }

  return sendJson(res, 200, {
    ok: true,
    referenceId: result.referenceId,
    notificationSent: result.notificationSent,
    confirmationSent: result.confirmationSent,
    brevoMessageId: result.brevoMessageId,
    message:
      validated.data.enquiryType === 'contact'
        ? 'Thank you for contacting VEST. Your enquiry has been received and our team will respond shortly.'
        : 'Thank you for your interest in this property. Our team will review your enquiry and get back to you.',
  });
}

export default async function handler(req: ApiRequest, res: ApiResponse) {
  return handleEnquiryRequest(req, res, 'contact');
}
