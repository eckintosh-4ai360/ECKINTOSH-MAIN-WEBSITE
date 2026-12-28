import { apiRequest } from './api';

/**
 * Admin-facing shape of the mNotify SMS alert settings. The API key is never
 * sent to the browser: `apiKeySet` only reports whether one is stored, and an
 * empty `apiKey` on save keeps the existing key.
 */
export interface SmsSettings {
  enabled: boolean;
  senderId: string;
  /** Stored as 233XXXXXXXXX. */
  adminPhones: string[];
  apiKeySet: boolean;
}

export interface SmsSettingsInput {
  enabled: boolean;
  senderId: string;
  adminPhones: string[];
  apiKey?: string;
}

export async function loadSmsSettings(): Promise<SmsSettings> {
  return apiRequest<SmsSettings>('/api/admin/settings/sms');
}

export async function saveSmsSettings(input: SmsSettingsInput): Promise<SmsSettings> {
  return apiRequest<SmsSettings>('/api/admin/settings/sms', {
    method: 'PUT',
    body: JSON.stringify(input),
  });
}

export interface SmsTestResult {
  recipients: string[];
  /** False when the key works but alerts are still switched off. */
  enabled: boolean;
  /** mNotify credit left after the test, when it reports it. */
  creditLeft?: number;
}

export async function sendTestSms(): Promise<SmsTestResult> {
  const result = await apiRequest<{ ok: boolean } & SmsTestResult>('/api/admin/settings/sms/test', {
    method: 'POST',
  });
  return { recipients: result.recipients, enabled: result.enabled, creditLeft: result.creditLeft };
}

/** 233531152121 -> +233 53 115 2121, for display only. */
export function formatPhone(international: string): string {
  const match = /^233(\d{2})(\d{3})(\d{4})$/.exec(international);
  return match ? `+233 ${match[1]} ${match[2]} ${match[3]}` : `+${international}`;
}
