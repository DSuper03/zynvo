import 'server-only';

const DEFAULT_BACKEND_BASE_URL =
  'https://zynvo-backend-worker.anirbanghosh060.workers.dev';

export function getBackendBaseUrl(): string {
  return (process.env.BACKEND_BASE_URL?.trim() || DEFAULT_BACKEND_BASE_URL)
    .replace(/\/$/, '');
}
