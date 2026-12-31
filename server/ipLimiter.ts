/**
 * Counts attempts per visitor in memory. Each serverless instance keeps its own
 * count, so this slows a flood down rather than capping it exactly. In exchange
 * no IP address is ever stored.
 */
export function createIpLimiter(maxAttempts: number, windowMs: number) {
  const attemptsByIp = new Map<string, number[]>();

  /** Records an attempt. Returns false once the visitor is over the limit. */
  return function allow(ip: string): boolean {
    const cutoff = Date.now() - windowMs;
    if (attemptsByIp.size > 1000) {
      for (const [key, times] of attemptsByIp) {
        if (times[times.length - 1] <= cutoff) attemptsByIp.delete(key);
      }
    }

    const recent = (attemptsByIp.get(ip) || []).filter((time) => time > cutoff);
    if (recent.length >= maxAttempts) return false;
    attemptsByIp.set(ip, [...recent, Date.now()]);
    return true;
  };
}
