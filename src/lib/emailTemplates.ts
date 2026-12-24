export type EnquiryKind = 'contact' | 'property' | 'investment' | 'listing';

export interface NormalizedEnquiry {
  enquiryType: EnquiryKind;
  referenceId: string;
  submittedAt: string;
  fullName: string;
  email: string;
  phone?: string;
  subject: string;
  message: string;
  topic?: string;
  propertyId?: string;
  propertySlug?: string;
  propertyName?: string;
  propertyReference?: string;
  propertyCategory?: string;
  sourceUrl?: string;
  extraFields?: Record<string, string>;
}

const KIND_CONFIG: Record<
  EnquiryKind,
  { badge: string; title: string; accent: string; sourceLabel: string }
> = {
  contact: {
    badge: 'CONTACT ENQUIRY',
    title: 'New Contact Enquiry',
    accent: '#00B8FF',
    sourceLabel: 'VEST Website Contact Form',
  },
  property: {
    badge: 'PROPERTY ENQUIRY',
    title: 'New Property Enquiry',
    accent: '#00B8FF',
    sourceLabel: 'VEST Marketplace Property Form',
  },
  investment: {
    badge: 'INVESTMENT ENQUIRY',
    title: 'New Investment Enquiry',
    accent: '#38BDF8',
    sourceLabel: 'VEST Marketplace Investment Form',
  },
  listing: {
    badge: 'LISTING ENQUIRY',
    title: 'New Listing Enquiry',
    accent: '#0A6CFF',
    sourceLabel: 'VEST Marketplace Listing Form',
  },
};

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function sanitizeHeaderText(value: string, maxLen = 180): string {
  return value.replace(/[\r\n\0]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, maxLen);
}

export function sanitizeHttpUrl(raw?: string): string | undefined {
  if (!raw) return undefined;
  try {
    const parsed = new URL(raw);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString();
    }
    return undefined;
  } catch {
    return undefined;
  }
}

export function formatSubmissionTimestamp(iso: string): string {
  try {
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return iso;
    return `${date.toISOString().replace('T', ' ').slice(0, 19)} UTC`;
  } catch {
    return iso;
  }
}

export function buildNotificationSubject(enquiry: NormalizedEnquiry): string {
  const safeName = sanitizeHeaderText(enquiry.fullName, 80);
  const safeProperty = sanitizeHeaderText(
    enquiry.propertyName || enquiry.subject || 'Listing',
    90
  );

  switch (enquiry.enquiryType) {
    case 'property':
      return `[VEST Marketplace] New Property Enquiry — ${safeProperty}`;
    case 'investment':
      return `[VEST Marketplace] New Investment Enquiry — ${safeProperty}`;
    case 'listing':
      return `[VEST Marketplace] New Listing Enquiry — ${safeProperty}`;
    default:
      return `[VEST] New Contact Enquiry — ${safeName}`;
  }
}

export function buildConfirmationSubject(enquiry: NormalizedEnquiry): string {
  if (enquiry.enquiryType !== 'contact' && enquiry.propertyName) {
    return `[VEST] Enquiry Received — ${sanitizeHeaderText(enquiry.propertyName, 90)}`;
  }
  return "[VEST] We've Received Your Enquiry";
}

function renderShell(options: {
  preheader: string;
  badge: string;
  accent: string;
  heading: string;
  subheading: string;
  bodyHtml: string;
  footerNote: string;
}): string {
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="color-scheme" content="dark" />
    <meta name="supported-color-schemes" content="dark" />
    <title>${escapeHtml(options.heading)}</title>
  </head>
  <body style="margin:0;padding:0;background-color:#020408;color:#F4F7FF;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;-webkit-font-smoothing:antialiased;">
    <div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;">${escapeHtml(options.preheader)}</div>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#020408;width:100%;margin:0;padding:28px 12px;">
      <tr>
        <td align="center">
          <table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:600px;background-color:#061126;border:1px solid #163970;border-radius:18px;overflow:hidden;">
            <!-- Top Accent Rule -->
            <tr>
              <td style="height:3px;background:linear-gradient(90deg,#0A6CFF 0%,${options.accent} 55%,#8ED8FF 100%);font-size:0;line-height:0;">&nbsp;</td>
            </tr>

            <!-- Header Brand Bar -->
            <tr>
              <td style="padding:26px 28px 20px 28px;border-bottom:1px solid #102B57;background-color:#040B18;">
                <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                  <tr>
                    <td align="left" valign="middle">
                      <table role="presentation" cellpadding="0" cellspacing="0" border="0">
                        <tr>
                          <td align="center" valign="middle" style="width:32px;height:32px;border-radius:8px;background-color:#0A2558;border:1px solid #00B8FF;color:#F4F7FF;font-size:15px;font-weight:700;letter-spacing:0.04em;">V</td>
                          <td style="padding-left:10px;">
                            <div style="font-size:15px;font-weight:700;letter-spacing:0.18em;color:#F4F7FF;line-height:1.1;">VEST</div>
                            <div style="font-size:10px;letter-spacing:0.14em;color:#7E8FA8;text-transform:uppercase;margin-top:2px;">Vinci&apos;s Estate</div>
                          </td>
                        </tr>
                      </table>
                    </td>
                    <td align="right" valign="middle">
                      <span style="display:inline-block;padding:6px 12px;border-radius:999px;background-color:#0A2558;border:1px solid ${options.accent};color:#8ED8FF;font-size:10px;font-weight:600;letter-spacing:0.14em;text-transform:uppercase;">${escapeHtml(options.badge)}</span>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>

            <!-- Title Block -->
            <tr>
              <td style="padding:28px 28px 10px 28px;">
                <h1 style="margin:0;font-size:24px;line-height:1.2;font-weight:700;color:#F4F7FF;letter-spacing:-0.02em;">${escapeHtml(options.heading)}</h1>
                <p style="margin:8px 0 0 0;font-size:14px;line-height:1.6;color:#9EB3D1;">${escapeHtml(options.subheading)}</p>
              </td>
            </tr>

            <!-- Body Content -->
            <tr>
              <td style="padding:18px 28px 28px 28px;">
                ${options.bodyHtml}
              </td>
            </tr>

            <!-- Footer -->
            <tr>
              <td style="padding:20px 28px;border-top:1px solid #102B57;background-color:#030812;">
                <p style="margin:0;font-size:11px;line-height:1.6;color:#7E8FA8;">${escapeHtml(options.footerNote)}</p>
                <p style="margin:8px 0 0 0;font-size:10px;letter-spacing:0.12em;color:#526582;text-transform:uppercase;">VEST &middot; Vinci&apos;s Estate &middot; Layer 1 Real Estate Protocol</p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

function renderDetailRow(label: string, value: string, isAccent = false): string {
  return `<tr>
    <td style="padding:10px 14px;border-bottom:1px solid #102B57;font-size:11px;font-weight:600;letter-spacing:0.1em;text-transform:uppercase;color:#7E8FA8;width:36%;vertical-align:top;">${escapeHtml(label)}</td>
    <td style="padding:10px 14px;border-bottom:1px solid #102B57;font-size:13px;line-height:1.5;color:${isAccent ? '#00B8FF' : '#F4F7FF'};vertical-align:top;word-break:break-word;">${escapeHtml(value)}</td>
  </tr>`;
}

export function buildNotificationEmail(enquiry: NormalizedEnquiry): {
  subject: string;
  htmlContent: string;
  textContent: string;
} {
  const cfg = KIND_CONFIG[enquiry.enquiryType];
  const timestamp = formatSubmissionTimestamp(enquiry.submittedAt);
  const safeSourceUrl = sanitizeHttpUrl(enquiry.sourceUrl);
  const rows: string[] = [];

  rows.push(renderDetailRow('Reference ID', enquiry.referenceId, true));
  rows.push(renderDetailRow('Source', cfg.sourceLabel));
  rows.push(renderDetailRow('Submitted', timestamp));
  rows.push(renderDetailRow('Full Name', enquiry.fullName));
  rows.push(renderDetailRow('Email', enquiry.email));
  if (enquiry.phone) rows.push(renderDetailRow('Phone', enquiry.phone));
  if (enquiry.topic) rows.push(renderDetailRow('Enquiry Topic', enquiry.topic));
  rows.push(renderDetailRow('Subject', enquiry.subject));

  if (enquiry.enquiryType !== 'contact') {
    if (enquiry.propertyName) rows.push(renderDetailRow('Listing / Property', enquiry.propertyName, true));
    if (enquiry.propertyReference) rows.push(renderDetailRow('Listing Reference', enquiry.propertyReference));
    if (enquiry.propertyCategory) rows.push(renderDetailRow('Category', enquiry.propertyCategory));
    rows.push(renderDetailRow('Enquiry Type', cfg.badge));
  }

  if (enquiry.extraFields) {
    for (const [k, v] of Object.entries(enquiry.extraFields)) {
      if (v) rows.push(renderDetailRow(k, v));
    }
  }

  const sourceLinkHtml = safeSourceUrl
    ? `<tr>
        <td style="padding:10px 14px;font-size:11px;font-weight:600;letter-spacing:0.1em;text-transform:uppercase;color:#7E8FA8;width:36%;vertical-align:top;">Listing URL</td>
        <td style="padding:10px 14px;font-size:13px;vertical-align:top;word-break:break-all;">
          <a href="${escapeHtml(safeSourceUrl)}" style="color:#00B8FF;text-decoration:underline;">${escapeHtml(safeSourceUrl)}</a>
        </td>
      </tr>`
    : '';

  const messageHtml = escapeHtml(enquiry.message).replace(/\n/g, '<br />');

  const bodyHtml = `
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#040B18;border:1px solid #163970;border-radius:12px;overflow:hidden;margin-bottom:18px;">
      ${rows.join('\n')}
      ${sourceLinkHtml}
    </table>

    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#030812;border:1px solid #163970;border-left:3px solid ${cfg.accent};border-radius:10px;">
      <tr>
        <td style="padding:16px 18px;">
          <div style="font-size:10px;font-weight:700;letter-spacing:0.14em;text-transform:uppercase;color:#8ED8FF;margin-bottom:8px;">Message</div>
          <div style="font-size:14px;line-height:1.65;color:#E6EEFF;">${messageHtml}</div>
        </td>
      </tr>
    </table>

    <p style="margin:18px 0 0 0;font-size:12px;line-height:1.5;color:#9EB3D1;">
      Reply directly to this email to respond to <strong style="color:#F4F7FF;">${escapeHtml(enquiry.fullName)}</strong> (${escapeHtml(enquiry.email)}).
    </p>
  `;

  const htmlContent = renderShell({
    preheader: `${cfg.title} from ${enquiry.fullName}${enquiry.propertyName ? ` — ${enquiry.propertyName}` : ''}`,
    badge: cfg.badge,
    accent: cfg.accent,
    heading: cfg.title,
    subheading:
      enquiry.enquiryType === 'contact'
        ? 'A visitor submitted a new enquiry via the VEST website contact form.'
        : 'A visitor submitted a new marketplace enquiry requiring team review.',
    bodyHtml,
    footerNote: `Automated notification generated by the VEST transactional email service. Reference: ${enquiry.referenceId}.`,
  });

  const textLines = [
    `VEST — ${cfg.title}`,
    `Reference: ${enquiry.referenceId}`,
    `Source: ${cfg.sourceLabel}`,
    `Submitted: ${timestamp}`,
    `Full Name: ${enquiry.fullName}`,
    `Email: ${enquiry.email}`,
    enquiry.phone ? `Phone: ${enquiry.phone}` : '',
    enquiry.topic ? `Topic: ${enquiry.topic}` : '',
    `Subject: ${enquiry.subject}`,
    enquiry.propertyName ? `Property / Listing: ${enquiry.propertyName}` : '',
    enquiry.propertyReference ? `Listing Reference: ${enquiry.propertyReference}` : '',
    enquiry.propertyCategory ? `Category: ${enquiry.propertyCategory}` : '',
    safeSourceUrl ? `Source URL: ${safeSourceUrl}` : '',
    '',
    'Message:',
    enquiry.message,
  ].filter(Boolean);

  return {
    subject: buildNotificationSubject(enquiry),
    htmlContent,
    textContent: textLines.join('\n'),
  };
}

export function buildConfirmationEmail(enquiry: NormalizedEnquiry): {
  subject: string;
  htmlContent: string;
  textContent: string;
} {
  const isMarketplace = enquiry.enquiryType !== 'contact';
  const cfg = KIND_CONFIG[enquiry.enquiryType];
  const timestamp = formatSubmissionTimestamp(enquiry.submittedAt);

  const summaryRows: string[] = [
    renderDetailRow('Reference ID', enquiry.referenceId, true),
    renderDetailRow('Received', timestamp),
  ];

  if (isMarketplace && enquiry.propertyName) {
    summaryRows.push(renderDetailRow('Property / Listing', enquiry.propertyName));
  }
  if (isMarketplace && enquiry.propertyReference) {
    summaryRows.push(renderDetailRow('Listing Reference', enquiry.propertyReference));
  }
  if (enquiry.subject) {
    summaryRows.push(renderDetailRow('Subject', enquiry.subject));
  }

  const bodyHtml = `
    <p style="margin:0 0 16px 0;font-size:14px;line-height:1.7;color:#E6EEFF;">
      Hello <strong style="color:#F4F7FF;">${escapeHtml(enquiry.fullName)}</strong>,
    </p>
    <p style="margin:0 0 18px 0;font-size:14px;line-height:1.7;color:#C4D4EB;">
      Thank you for contacting <strong style="color:#F4F7FF;">VEST (Vinci&apos;s Estate)</strong>. Your ${
        isMarketplace ? 'marketplace enquiry' : 'enquiry'
      }${
        isMarketplace && enquiry.propertyName
          ? ` regarding <strong style="color:#8ED8FF;">${escapeHtml(enquiry.propertyName)}</strong>`
          : ''
      } has been successfully received. Our team will review the details and follow up with you shortly.
    </p>

    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#040B18;border:1px solid #163970;border-radius:12px;overflow:hidden;margin-bottom:20px;">
      ${summaryRows.join('\n')}
    </table>

    <p style="margin:0;font-size:12px;line-height:1.65;color:#7E8FA8;">
      Please keep your reference ID for follow-up correspondence. If you did not submit this enquiry, you can safely disregard this email.
    </p>
  `;

  const htmlContent = renderShell({
    preheader: `Thank you for contacting VEST. Reference ${enquiry.referenceId}.`,
    badge: 'ENQUIRY RECEIVED',
    accent: cfg.accent,
    heading: 'We Have Received Your Enquiry',
    subheading: "Thank you for reaching out to Vinci's Estate.",
    bodyHtml,
    footerNote:
      'This confirmation was sent automatically after your enquiry was delivered to our team.',
  });

  const textLines = [
    `Hello ${enquiry.fullName},`,
    '',
    `Thank you for contacting VEST (Vinci's Estate). Your enquiry${
      isMarketplace && enquiry.propertyName ? ` regarding ${enquiry.propertyName}` : ''
    } has been successfully received.`,
    'Our team will review your message and get back to you shortly.',
    '',
    `Reference ID: ${enquiry.referenceId}`,
    `Received: ${timestamp}`,
    isMarketplace && enquiry.propertyName ? `Property / Listing: ${enquiry.propertyName}` : '',
    isMarketplace && enquiry.propertyReference ? `Listing Reference: ${enquiry.propertyReference}` : '',
    `Subject: ${enquiry.subject}`,
  ].filter(Boolean);

  return {
    subject: buildConfirmationSubject(enquiry),
    htmlContent,
    textContent: textLines.join('\n'),
  };
}
