/** Backend JWT used by the same-origin API proxy for authenticated mutations. */
export function backendAuthHeaders(): Record<string, string> {
  if (typeof window === 'undefined') return {};
  const token = window.localStorage.getItem('token');
  return token ? { Authorization: `Bearer ${token}` } : {};
}
