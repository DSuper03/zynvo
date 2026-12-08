import { getCloudflareContext } from "@opennextjs/cloudflare";

export interface RateLimitOptions {
  windowMs: number;
  max: number;
}
export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  resetAtMs: number;
}
export interface RateLimiter {
  check(identifier: string): Promise<RateLimitResult>;
  reset(identifier: string): void;
}

/** Cloudflare Rate Limiting binding is configured per policy in wrangler.jsonc. */
export function createRateLimiter(options: RateLimitOptions, bindingName = "MUTATION_LIMITER"): RateLimiter {
  return {
    async check(identifier) {
      const binding = (getCloudflareContext().env as unknown as Record<string, unknown>)[bindingName] as
        | { limit(input: { key: string }): Promise<{ success: boolean }> }
        | undefined;
      if (!binding) {
        // Local Next dev has no Worker binding; preserve usability while
        // production requests are enforced by Cloudflare's shared binding.
        return { allowed: true, remaining: options.max, resetAtMs: Date.now() + options.windowMs };
      }
      const result = await binding.limit({ key: identifier });
      return {
        allowed: result.success,
        remaining: result.success ? options.max - 1 : 0,
        resetAtMs: Date.now() + options.windowMs,
      };
    },
    reset() {
      // Cloudflare rate-limit bindings do not expose a reset operation.
    },
  };
}

export const authLimiter = createRateLimiter({ windowMs: 60_000, max: 10 }, "AUTH_LIMITER");
export const registrationLimiter = createRateLimiter({ windowMs: 60_000, max: 20 }, "REGISTRATION_LIMITER");
export const clubCreationLimiter = createRateLimiter({ windowMs: 60_000, max: 10 }, "CLUB_LIMITER");
export const adminLimiter = createRateLimiter({ windowMs: 60_000, max: 30 }, "ADMIN_LIMITER");
export const defaultMutationLimiter = createRateLimiter({ windowMs: 60_000, max: 60 }, "MUTATION_LIMITER");

export function resolveRateLimiter(method: string, apiPath: string): RateLimiter | null {
  const lower = apiPath.toLowerCase();
  if (lower.includes('/auth/') || lower.includes('/syncwithclerk') || lower.includes('/clerklogin') || lower.includes('/forgot') || lower.includes('/reset-password') || lower.includes('/resend') || lower.includes('/verify')) return authLimiter;
  if (lower.includes('/admin/') || lower.includes('/v2/admin')) return adminLimiter;
  if (lower.includes('/register') || lower.includes('/tickets') || lower.includes('/booking')) return registrationLimiter;
  if (method === 'POST' && (lower.includes('/clubs') || lower.includes('/club'))) return clubCreationLimiter;
  if (method !== 'GET' && method !== 'HEAD') return defaultMutationLimiter;
  return null;
}
