import { createHmac } from 'crypto';
import type express from 'express';
import { clientIp } from './clientIp';
import { query } from './db';

/**
 * Limits password guessing on the admin login.
 *
 * Counted per connection rather than per account, so a stranger cannot lock
 * the real admin out by typing wrong passwords. The count lives in
 * `app_settings` so it holds across every serverless instance, under a keyed
 * hash so the address itself is never stored.
 */

const MAX_ATTEMPTS = 5;
const KEY_PREFIX = 'login-attempts:';

function attemptKey(req: express.Request): string {
  const secret = process.env.JWT_SECRET || process.env.DATABASE_URL || '';
  return KEY_PREFIX + createHmac('sha256', secret).update(clientIp(req)).digest('hex');
}

/**
 * Call before checking the password: counting first means a burst of parallel
 * guesses cannot slip past the limit. Returns how many minutes to wait, or 0
 * when the attempt may go ahead.
 */
export async function countLoginAttempt(req: express.Request): Promise<number> {
  await query(
    `delete from app_settings where key like '${KEY_PREFIX}%' and created_at <= now() - interval '15 minutes'`
  );
  const result = await query<{ attempts: number; minutes: number }>(
    `
      insert into app_settings (key, value)
      values ($1, '1'::jsonb)
      on conflict (key)
      do update set value = to_jsonb(app_settings.value::int + 1), updated_at = now()
      returning
        value::int as attempts,
        greatest(1, ceil(extract(epoch from created_at + interval '15 minutes' - now()) / 60))::int as minutes
    `,
    [attemptKey(req)]
  );
  const { attempts, minutes } = result.rows[0];
  return attempts > MAX_ATTEMPTS ? minutes : 0;
}

export async function clearLoginAttempts(req: express.Request): Promise<void> {
  await query('delete from app_settings where key = $1', [attemptKey(req)]);
}
