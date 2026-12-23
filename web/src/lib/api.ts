export const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api';

export type ApiError = { message?: string | string[]; statusCode?: number; error?: string };

export function getToken() {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('humenex_token');
}
export function getRefreshToken() {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('humenex_refresh_token');
}
export function setSession(accessToken: string, refreshToken?: string) {
  if (typeof window === 'undefined') return;
  localStorage.setItem('humenex_token', accessToken);
  if (refreshToken) localStorage.setItem('humenex_refresh_token', refreshToken);
}
export function clearSession() {
  if (typeof window === 'undefined') return;
  localStorage.removeItem('humenex_token');
  localStorage.removeItem('humenex_refresh_token');
  localStorage.removeItem('humenex_user');
  localStorage.removeItem('humenex_tenant');
}

async function refreshAccessToken(): Promise<string | null> {
  const refreshToken = getRefreshToken();
  if (!refreshToken) return null;
  const res = await fetch(`${API_BASE}/auth/refresh`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refreshToken }),
  });
  if (!res.ok) return null;
  const data = await res.json().catch(() => null);
  if (data?.accessToken) {
    setSession(data.accessToken, data.refreshToken);
    if (data.user) localStorage.setItem('humenex_user', JSON.stringify(data.user));
    if (data.tenant) localStorage.setItem('humenex_tenant', JSON.stringify(data.tenant));
    return data.accessToken as string;
  }
  return null;
}

export async function api<T>(path: string, options: RequestInit = {}, retry = true): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> || {}),
  };
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });
  if (res.status === 401 && retry && !path.startsWith('/auth/')) {
    const next = await refreshAccessToken();
    if (next) return api<T>(path, options, false);
    clearSession();
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const msg = Array.isArray(data?.message) ? data.message.join(', ') : (data?.message || data?.error || 'Request failed');
    throw new Error(msg);
  }
  return data as T;
}
