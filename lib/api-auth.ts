import "server-only";
import { createHash, timingSafeEqual } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { getSecrets } from "./env";

/**
 * Guards the public /api/v1/* endpoints.
 *  - Requires LEADPULSE_API_KEY, sent as `Authorization: Bearer <key>` or `x-api-key: <key>`.
 *  - Fixed-window rate limit per client IP (default 60 requests/minute, set with
 *    LEADPULSE_RATE_LIMIT_PER_MIN). Counted before the key check, which also slows key guessing.
 *
 * The limiter is in memory, so it is per server process. That is enough for one
 * Node server; a multi-instance deployment needs a shared store such as Redis.
 */

const WINDOW_MS = 60_000;

interface Bucket {
  count: number;
  resetAt: number;
}

// Kept on globalThis so dev-mode hot reloads don't reset the counters.
const store = globalThis as unknown as { __leadpulseRateLimit?: Map<string, Bucket> };
const buckets = (store.__leadpulseRateLimit ??= new Map<string, Bucket>());

function limitPerMinute(): number {
  const n = parseInt(process.env.LEADPULSE_RATE_LIMIT_PER_MIN ?? "", 10);
  return Number.isFinite(n) && n > 0 ? n : 60;
}

function clientIp(req: NextRequest): string {
  return (
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip") ||
    "local"
  );
}

function digest(value: string): Buffer {
  return createHash("sha256").update(value).digest();
}

function keysMatch(provided: string, expected: string): boolean {
  return timingSafeEqual(digest(provided), digest(expected));
}

function providedKey(req: NextRequest): string {
  const auth = req.headers.get("authorization") ?? "";
  if (auth.toLowerCase().startsWith("bearer ")) return auth.slice(7).trim();
  return (req.headers.get("x-api-key") ?? "").trim();
}

export type ApiGuardResult =
  | { ok: true; headers: Record<string, string> }
  | { ok: false; response: NextResponse };

export function guardPublicApi(req: NextRequest): ApiGuardResult {
  const limit = limitPerMinute();
  const now = Date.now();
  const ip = clientIp(req);

  let bucket = buckets.get(ip);
  if (!bucket || bucket.resetAt <= now) {
    bucket = { count: 0, resetAt: now + WINDOW_MS };
    buckets.set(ip, bucket);
  }
  bucket.count++;

  // Drop expired buckets now and then so the map can't grow without bound.
  if (buckets.size > 5000) {
    for (const [k, b] of buckets) if (b.resetAt <= now) buckets.delete(k);
  }

  const headers = {
    "X-RateLimit-Limit": String(limit),
    "X-RateLimit-Remaining": String(Math.max(0, limit - bucket.count)),
    "X-RateLimit-Reset": String(Math.ceil(bucket.resetAt / 1000)),
  };

  if (bucket.count > limit) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: "Rate limit exceeded. Try again later." },
        {
          status: 429,
          headers: { ...headers, "Retry-After": String(Math.ceil((bucket.resetAt - now) / 1000)) },
        }
      ),
    };
  }

  const expected = getSecrets().publicApiKey;
  if (!expected) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: "The public API is disabled. Set LEADPULSE_API_KEY on the server to enable it." },
        { status: 503, headers }
      ),
    };
  }

  const key = providedKey(req);
  if (!key || !keysMatch(key, expected)) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: "Missing or invalid API key. Send it as `Authorization: Bearer <key>`." },
        { status: 401, headers: { ...headers, "WWW-Authenticate": "Bearer" } }
      ),
    };
  }

  return { ok: true, headers };
}
