/** ImageKit URLs rewritten to WebP. Other hosts are left unchanged. */
export function asWebp(url: string): string {
  const value = url.trim();
  if (!/^https?:\/\//i.test(value)) return url;
  let parsed: URL;
  try {
    parsed = new URL(value);
  } catch {
    return url;
  }
  if (parsed.hostname !== 'ik.imagekit.io') return url;
  if (parsed.pathname.includes('/tr:') || parsed.searchParams.has('tr')) return url;
  const parts = parsed.pathname.split('/');
  if (parts.length < 3 || !parts[2]) return url;
  parts.splice(2, 0, 'tr:f-webp,q-75');
  parsed.pathname = parts.join('/');
  return parsed.toString();
}
