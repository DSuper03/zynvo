import { getCloudflareContext } from '@opennextjs/cloudflare';

/**
 * Read a server value from the Cloudflare Worker environment when deployed.
 * The process.env fallback keeps local Next.js development working.
 */
export function getRuntimeEnv(name: string): string | undefined {
  try {
    const env = getCloudflareContext().env as unknown as Record<string, unknown>;
    const value = env[name];
    if (typeof value === 'string' && value.length > 0) return value;
  } catch {
    // No Worker context is available during local Next.js execution.
  }

  const localValue = process.env[name];
  return localValue || undefined;
}
