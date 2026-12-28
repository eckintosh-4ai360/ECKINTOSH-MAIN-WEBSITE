import { query } from './db';
import type { InquiryNotification } from './mailer';

const SETTINGS_KEY = 'sms';
const REQUEST_TIMEOUT_MS = 15_000;
const MNOTIFY_QUICK_SMS_URL = 'https://api.mnotify.com/api/sms/quick';

/**
 * mNotify SMS alert settings, edited from the admin Settings panel and stored
 * in `app_settings`. `apiKey` never leaves the server: the admin API returns
 * `SmsSettingsPublic` instead.
 */
export interface SmsSettings {
  enabled: boolean;
  apiKey: string;
  senderId: string;
  /** International form without the plus, e.g. 233531152121. */
  adminPhones: string[];
}

export type SmsSettingsPublic = Omit<SmsSettings, 'apiKey'> & {
  apiKeySet: boolean;
};

/** A problem with what the admin typed: shown to them as-is, with a 400. */
export class SmsSettingsError extends Error {}

const DEFAULT_SETTINGS: SmsSettings = {
  enabled: false,
  apiKey: '',
  senderId: '',
  adminPhones: [],
};

// Networks reject sender IDs over 11 characters, and most reject symbols.
const SENDER_ID_PATTERN = /^[A-Za-z0-9 ]{1,11}$/;

/**
 * Turns a phone number as typed into 233XXXXXXXXX, so every spelling of the
 * same number is stored once. Local Ghana numbers (024..., 24...) get the
 * country code; other international numbers pass through. Returns '' for
 * anything unusable.
 */
export function toInternationalNumber(raw: string): string {
  let digits = raw.replace(/\D/g, '');
  if (digits.startsWith('00')) digits = digits.slice(2);
  // "+233 024..." - the country code typed in front of the local leading 0.
  if (digits.length === 13 && digits.startsWith('2330')) return `233${digits.slice(4)}`;
  if (digits.length === 10 && digits.startsWith('0')) return `233${digits.slice(1)}`;
  if (digits.length === 9) return `233${digits}`;
  if (digits.length >= 11 && digits.length <= 15) return digits;
  return '';
}

/** mNotify's own examples address Ghana numbers in the local 0XXXXXXXXX form. */
function toMnotifyRecipient(international: string): string {
  return /^233\d{9}$/.test(international) ? `0${international.slice(3)}` : international;
}

function splitPhones(value: unknown): string[] {
  const list = Array.isArray(value) ? value : String(value || '').split(/[,\n;]/);
  return list.map((entry) => String(entry).trim()).filter(Boolean);
}

/** Lenient: used on stored values, so it drops bad entries instead of failing. */
function normalize(stored: unknown): SmsSettings {
  const raw = (stored && typeof stored === 'object' ? stored : {}) as Record<string, unknown>;
  const phones = splitPhones(raw.adminPhones).map(toInternationalNumber).filter(Boolean);
  return {
    enabled: Boolean(raw.enabled),
    apiKey: String(raw.apiKey || '').trim(),
    senderId: String(raw.senderId || '').trim(),
    adminPhones: [...new Set(phones)],
  };
}

export function toPublicSmsSettings(settings: SmsSettings): SmsSettingsPublic {
  const { apiKey, ...rest } = settings;
  return { ...rest, apiKeySet: Boolean(apiKey) };
}

export async function loadSmsSettings(): Promise<SmsSettings> {
  const result = await query<{ value: unknown }>('select value from app_settings where key = $1', [SETTINGS_KEY]);
  return result.rowCount ? normalize(result.rows[0].value) : { ...DEFAULT_SETTINGS };
}

/**
 * Saves the panel's values, rejecting a malformed sender ID or phone number
 * rather than silently dropping it. A blank `apiKey` means "keep the stored
 * one", so the admin can change numbers without retyping the secret.
 */
export async function saveSmsSettings(input: unknown): Promise<SmsSettings> {
  const raw = (input && typeof input === 'object' ? input : {}) as Record<string, unknown>;

  const senderId = String(raw.senderId || '').trim();
  if (senderId && !SENDER_ID_PATTERN.test(senderId)) {
    throw new SmsSettingsError('Sender ID must be 1-11 letters or numbers (spaces allowed, no symbols).');
  }

  const typedPhones = splitPhones(raw.adminPhones);
  const unusable = typedPhones.filter((phone) => !toInternationalNumber(phone));
  if (unusable.length) {
    throw new SmsSettingsError(
      `Not a valid phone number: ${unusable.join(', ')}. Use a format like 0531152121 or +233531152121.`
    );
  }

  const incoming = normalize({ ...raw, senderId, adminPhones: typedPhones });
  if (!incoming.apiKey) {
    incoming.apiKey = (await loadSmsSettings()).apiKey;
  }

  const result = await query<{ value: unknown }>(
    `
      insert into app_settings (key, value, updated_at)
      values ($1, $2::jsonb, now())
      on conflict (key)
      do update set value = excluded.value, updated_at = now()
      returning value
    `,
    [SETTINGS_KEY, JSON.stringify(incoming)]
  );
  return normalize(result.rows[0].value);
}

export function describeSmsConfigurationGap(settings: SmsSettings): string | null {
  if (!settings.apiKey) return 'Add your mNotify API key.';
  if (!settings.senderId) return 'Add the Sender ID approved on your mNotify account.';
  if (!settings.adminPhones.length) return 'Add the admin phone number that should receive alerts.';
  return null;
}

/**
 * Keeps a value inside the GSM character set. One accented letter or curly
 * quote switches the whole text to Unicode, which cuts a page from 160
 * characters to 70 and can triple what the alert costs.
 */
function gsmSafe(value: string): string {
  return value
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/\u2026/g, '...')
    .replace(/[^\x20-\x7E]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function clip(value: string, max: number): string {
  return value.length > max ? `${value.slice(0, max - 3).trimEnd()}...` : value;
}

/** Demo buttons: "Request a demo" in the navbar, "Request a demo & quote" on a system. */
function isDemoRequest(inquiry: InquiryNotification): boolean {
  const openedFrom = /^Opened from: (.*)$/m.exec(inquiry.notes)?.[1] || '';
  return /demo|deployment enquiry/i.test(openedFrom);
}

/**
 * The alert is a prompt to call back, not the full record (that is in the
 * admin inbox and the email), so it stays around one SMS page.
 */
export function renderInquirySms(inquiry: InquiryNotification): string {
  const name = clip(gsmSafe(inquiry.fullName), 40);
  const organization = clip(gsmSafe(inquiry.organization), 40);
  const lines = [
    isDemoRequest(inquiry) ? 'New demo request' : 'New project inquiry',
    organization ? `${name} (${organization})` : name,
    clip(gsmSafe(inquiry.projectType), 50),
    inquiry.timeline && `Timeline: ${clip(gsmSafe(inquiry.timeline), 30)}`,
    `Call: ${gsmSafe(inquiry.phone)}`,
    clip(gsmSafe(inquiry.email), 60),
  ];
  return lines.filter(Boolean).join('\n');
}

type MnotifyReply = {
  status?: unknown;
  code?: unknown;
  message?: unknown;
  summary?: {
    total_sent?: unknown;
    total_rejected?: unknown;
    credit_left?: unknown;
  } | null;
};

async function readReply(response: Response): Promise<MnotifyReply> {
  const text = await response.text();
  try {
    const parsed = JSON.parse(text);
    return parsed && typeof parsed === 'object' ? parsed : { message: String(parsed) };
  } catch {
    return { message: text.slice(0, 200) };
  }
}

function replyMessage(response: Response, reply: MnotifyReply): string {
  const message = typeof reply.message === 'string' ? reply.message.trim() : '';
  const code = reply.code !== undefined && String(reply.code) !== '2000' ? ` (code ${reply.code})` : '';
  return `${message || `HTTP ${response.status}`}${code}`;
}

function asNumber(value: unknown): number | undefined {
  const number = typeof value === 'string' && value.trim() ? Number(value) : value;
  return typeof number === 'number' && Number.isFinite(number) ? number : undefined;
}

export interface SmsDelivery {
  /** mNotify credit left after this send, when it reports it. */
  creditLeft?: number;
}

/** Throws with mNotify's own reason, which is what the admin needs to see. */
async function deliver(settings: SmsSettings, message: string): Promise<SmsDelivery> {
  let response: Response;
  try {
    response = await fetch(`${MNOTIFY_QUICK_SMS_URL}?key=${encodeURIComponent(settings.apiKey)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        recipient: settings.adminPhones.map(toMnotifyRecipient),
        sender: settings.senderId,
        message,
        is_schedule: false,
        schedule_date: '',
      }),
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
  } catch (error) {
    // Deliberately not echoing the error: its text can carry the request URL,
    // and with it the API key.
    const timedOut = error instanceof Error && error.name === 'TimeoutError';
    throw new Error(
      timedOut
        ? `mNotify did not respond within ${REQUEST_TIMEOUT_MS / 1000} seconds.`
        : "Could not reach mNotify. Check the server's internet connection and try again."
    );
  }

  const reply = await readReply(response);
  const accepted =
    response.ok &&
    String(reply.status).toLowerCase() === 'success' &&
    (reply.code === undefined || String(reply.code) === '2000');
  if (!accepted) {
    throw new Error(`mNotify rejected the SMS: ${replyMessage(response, reply)}`);
  }

  // A "success" reply can still mean every number was refused.
  const sent = asNumber(reply.summary?.total_sent);
  const rejected = asNumber(reply.summary?.total_rejected) ?? 0;
  if (sent === 0) {
    throw new Error(
      'mNotify accepted the request but sent to no numbers. Check the admin phone number and that your Sender ID is approved.'
    );
  }
  if (rejected > 0) {
    console.warn(`[sms] mNotify refused ${rejected} of ${settings.adminPhones.length} number(s).`);
  }

  console.log(`[sms] mNotify accepted an SMS to ${sent ?? settings.adminPhones.length} number(s).`);
  return { creditLeft: asNumber(reply.summary?.credit_left) };
}

/**
 * Best-effort SMS alert for a new inquiry. Never throws: an empty SMS balance
 * or a revoked key must not stop the inquiry being captured.
 */
export async function smsNewInquiry(inquiry: InquiryNotification): Promise<void> {
  try {
    const settings = await loadSmsSettings();
    if (!settings.enabled || describeSmsConfigurationGap(settings)) return;
    await deliver(settings, renderInquirySms(inquiry));
  } catch (error) {
    console.error('[sms] Failed to send inquiry alert:', error instanceof Error ? error.message : error);
  }
}

/**
 * Test send from the Settings panel. Throws, so the admin sees why it failed.
 * Ignores `enabled`, and reports it back, for the same reason the email test
 * does: credentials can be proven before alerts are switched on.
 */
export async function sendTestSms(): Promise<{ recipients: string[]; enabled: boolean } & SmsDelivery> {
  const settings = await loadSmsSettings();
  const gap = describeSmsConfigurationGap(settings);
  if (gap) throw new SmsSettingsError(gap);

  const delivery = await deliver(
    settings,
    'Eckintosh website: test SMS. Demo request and project inquiry alerts will arrive on this number.'
  );
  return { recipients: settings.adminPhones, enabled: settings.enabled, ...delivery };
}
