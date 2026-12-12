/**
 * Abuse protection. State is in memory: on serverless hosts it is per warm instance and resets on cold start,
 * so it is best-effort. Pair it with Vercel Firewall rate limiting and a spend limit at your AI provider.
 */
const hits = new Map<string, number[]>();
const MAX_PER_MIN = Number(process.env.RATE_LIMIT_PER_MIN) || 6;
const GLOBAL_PER_MIN = Number(process.env.GLOBAL_RATE_LIMIT_PER_MIN) || 120;
let gStart = 0, gCount = 0;

/**
 * Client identity. Forwarding headers are client-controlled unless a trusted proxy sets them, so we only read
 * the header named in CLIENT_IP_HEADER (default on Vercel: x-vercel-forwarded-for, set by the platform).
 * Without one, all clients share a single bucket, so spoofing a header can never bypass the limit.
 */
export function clientIp(req: Request): string {
  const h = process.env.CLIENT_IP_HEADER || (process.env.VERCEL ? "x-vercel-forwarded-for" : "");
  const v = h ? req.headers.get(h) : null;
  return v ? v.split(",")[0].trim().slice(0, 64) : "shared";
}

/** Returns 0 if allowed, else seconds to wait. Per-client limit plus a global ceiling across all clients. */
export function rateLimit(ip: string): number {
  const now = Date.now();
  const w = (hits.get(ip) ?? []).filter((t) => now - t < 60_000);
  if (w.length >= MAX_PER_MIN) { hits.set(ip, w); return Math.max(1, Math.ceil((60_000 - (now - w[0])) / 1000)); }
  if (now - gStart >= 60_000) { gStart = now; gCount = 0; }
  if (gCount >= GLOBAL_PER_MIN) return Math.max(1, Math.ceil((60_000 - (now - gStart)) / 1000));
  if (hits.size > 5000) for (const [k, v] of hits) if (!v.some((t) => now - t < 60_000)) hits.delete(k);
  if (hits.size > 10_000) return 60; // memory guard
  gCount++; w.push(now); hits.set(ip, w);
  return 0;
}

let day = "", used = 0;
/** Daily cap on provider calls (retries count) per server instance. Not shared across instances or restarts. */
export function takeLiveCall(): boolean {
  const d = new Date().toISOString().slice(0, 10);
  if (d !== day) { day = d; used = 0; }
  if (used >= (Number(process.env.AI_DAILY_LIMIT) || 200)) return false;
  used++; return true;
}
