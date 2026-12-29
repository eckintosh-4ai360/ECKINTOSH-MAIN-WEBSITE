import type express from 'express';
import { query } from './db';
import type { InquiryNotification } from './mailer';

/**
 * Spam protection for the public inquiry form.
 *
 * Nothing here needs a schema change, and no IP address is ever stored: the
 * per-visitor limit lives in memory, while the limits that protect the SMS
 * balance are counted from the inquiries table, so they hold across every
 * serverless instance.
 */

const HOUR_MS = 60 * 60 * 1000;

// Generous on purpose: mobile networks put many people behind one address.
const MAX_ATTEMPTS_PER_IP_PER_HOUR = 10;
const MAX_PER_CONTACT_PER_HOUR = 3;

// Past these, inquiries are still saved to the admin inbox; only alerts stop.
const MAX_SMS_PER_HOUR = 10;
const MAX_SMS_PER_DAY = 30;
const MAX_EMAILS_PER_HOUR = 30;

const MAX_LENGTHS: Record<keyof Omit<InquiryNotification, 'id'>, number> = {
  projectType: 150,
  timeline: 100,
  budget: 150,
  fullName: 100,
  organization: 150,
  phone: 40,
  email: 254,
  notes: 5000,
};

const FIELD_NAMES: Record<keyof typeof MAX_LENGTHS, string> = {
  projectType: 'project type',
  timeline: 'timeline',
  budget: 'budget',
  fullName: 'name',
  organization: 'organization',
  phone: 'phone number',
  email: 'email address',
  notes: 'message',
};

/** Shown to the visitor as-is, with the given status. */
export class InquiryRejected extends Error {
  constructor(
    readonly status: 400 | 429,
    message: string
  ) {
    super(message);
  }
}

/** Trusts the proxy header only on Vercel, which overwrites whatever the client sent. */
function clientIp(req: express.Request): string {
  const forwarded = process.env.VERCEL ? req.get('x-real-ip') : undefined;
  return forwarded || req.socket.remoteAddress || 'unknown';
}

const attemptsByIp = new Map<string, number[]>();

function limitByIp(ip: string) {
  const cutoff = Date.now() - HOUR_MS;
  if (attemptsByIp.size > 1000) {
    for (const [key, times] of attemptsByIp) {
      if (times[times.length - 1] <= cutoff) attemptsByIp.delete(key);
    }
  }

  const recent = (attemptsByIp.get(ip) || []).filter((time) => time > cutoff);
  if (recent.length >= MAX_ATTEMPTS_PER_IP_PER_HOUR) {
    throw new InquiryRejected(429, 'Too many requests from your connection. Please message us on WhatsApp instead.');
  }
  attemptsByIp.set(ip, [...recent, Date.now()]);
}

function validate(inquiry: InquiryNotification) {
  if (!inquiry.fullName || !inquiry.phone || !inquiry.email) {
    throw new InquiryRejected(400, 'Name, phone, and email are required.');
  }
  for (const key of Object.keys(MAX_LENGTHS) as (keyof typeof MAX_LENGTHS)[]) {
    if (inquiry[key].length > MAX_LENGTHS[key]) {
      throw new InquiryRejected(400, `Your ${FIELD_NAMES[key]} is too long. Please shorten it.`);
    }
  }
  if (/https?:\/\/|www\./i.test(inquiry.fullName)) {
    throw new InquiryRejected(400, 'Please enter your name without a web address.');
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(inquiry.email)) {
    throw new InquiryRejected(400, 'Please enter a valid email address.');
  }
  const digits = inquiry.phone.replace(/\D/g, '').length;
  if (digits < 7 || digits > 15) {
    throw new InquiryRejected(400, 'Please enter a valid phone number.');
  }
}

async function limitByContact(inquiry: InquiryNotification) {
  const result = await query<{ count: number }>(
    `
      select count(*)::int as count
      from inquiries
      where created_at > now() - interval '1 hour'
        and (lower(email) = lower($1) or regexp_replace(phone, '[^0-9]', '', 'g') = $2)
    `,
    [inquiry.email, inquiry.phone.replace(/\D/g, '')]
  );
  if (result.rows[0].count >= MAX_PER_CONTACT_PER_HOUR) {
    throw new InquiryRejected(429, 'We already have your request and will be in touch. For anything urgent, message us on WhatsApp.');
  }
}

/** Throws `InquiryRejected` when a submission should not be saved. */
export async function guardInquiry(req: express.Request, inquiry: InquiryNotification): Promise<void> {
  limitByIp(clientIp(req));

  // Hidden from people, so only a script fills it in. Answered with an error
  // rather than a fake success: if a browser ever autofills it, that person
  // still learns their request was not sent.
  if (req.body?.referralCode) {
    throw new InquiryRejected(400, 'Your request could not be sent. Please message us on WhatsApp instead.');
  }

  validate(inquiry);
  await limitByContact(inquiry);
}

/**
 * Which alerts may still go out, counting the inquiry just saved. Never
 * throws: if the count fails, email still goes out and the paid SMS does not.
 */
export async function allowedAlerts(): Promise<{ email: boolean; sms: boolean }> {
  try {
    const result = await query<{ hour: number; day: number }>(`
      select
        count(*) filter (where created_at > now() - interval '1 hour')::int as hour,
        count(*)::int as day
      from inquiries
      where created_at > now() - interval '1 day'
    `);
    const { hour, day } = result.rows[0];
    const allowed = {
      email: hour <= MAX_EMAILS_PER_HOUR,
      sms: hour <= MAX_SMS_PER_HOUR && day <= MAX_SMS_PER_DAY,
    };
    if (!allowed.email || !allowed.sms) {
      console.warn(`[inquiries] Alerts limited after ${hour} inquiries this hour, ${day} today.`, allowed);
    }
    return allowed;
  } catch (error) {
    console.error('[inquiries] Could not check alert limits:', error);
    return { email: true, sms: false };
  }
}
