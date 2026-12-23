export const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api';

export type ApiError = { message?: string | string[]; statusCode?: number; error?: string };

let sessionVersion = 0;

export function getToken() {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('humenex_token');
}
export function setSession(accessToken: string, _refreshToken?: string, user?: unknown, tenant?: unknown) {
  if (typeof window === 'undefined') return;
  sessionVersion += 1;
  localStorage.setItem('humenex_token', accessToken);
  // refresh token is stored in HttpOnly cookie by the API; do not persist it in localStorage
  if (user) localStorage.setItem('humenex_user', JSON.stringify(user));
  if (tenant) localStorage.setItem('humenex_tenant', JSON.stringify(tenant));
}
export function clearSession() {
  if (typeof window === 'undefined') return;
  sessionVersion += 1;
  localStorage.removeItem('humenex_token');
  localStorage.removeItem('humenex_refresh_token'); // legacy cleanup
  localStorage.removeItem('humenex_user');
  localStorage.removeItem('humenex_tenant');
}

let refreshPromise: Promise<string | null> | null = null;

async function refreshAccessToken(): Promise<string | null> {
  if (!refreshPromise) {
    const startedVersion = sessionVersion;
    const hadToken = !!getToken();
    refreshPromise = (async () => {
      try {
        const res = await fetch(`${API_BASE}/auth/refresh`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({}),
        });
        if (res.status === 401 || res.status === 403) {
          return null;
        }
        if (!res.ok) {
          throw new Error('refresh-failed-transient');
        }
        const data = await res.json().catch(() => null);
        if (data?.accessToken) {
          // Do not restore a session that was cleared/logged out while refresh was in flight.
          if (sessionVersion !== startedVersion || (!hadToken && !getToken())) return null;
          setSession(data.accessToken, undefined, data.user, data.tenant);
          return data.accessToken as string;
        }
        return null;
      } finally {
        refreshPromise = null;
      }
    })();
  }
  return refreshPromise;
}

function shouldAttemptRefresh(path: string) {
  return !path.startsWith('/auth/login') && !path.startsWith('/auth/register') && !path.startsWith('/auth/refresh') && !path.startsWith('/auth/logout');
}

export async function api<T>(path: string, options: RequestInit = {}, retry = true): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> || {}),
  };
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const res = await fetch(`${API_BASE}${path}`, { ...options, headers, credentials: 'include' });
  if (res.status === 401 && retry && shouldAttemptRefresh(path)) {
    try {
      const next = await refreshAccessToken();
      if (next) return api<T>(path, options, false);
      clearSession();
      if (typeof window !== 'undefined') window.location.href = '/login';
    } catch {
      // transient refresh error - keep session, let caller see original error
    }
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const msg = Array.isArray(data?.message) ? data.message.join(', ') : (data?.message || data?.error || 'Request failed');
    throw new Error(msg);
  }
  return data as T;
}

export async function logout() {
  try {
    await fetch(`${API_BASE}/auth/logout`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({}),
    });
  } finally {
    clearSession();
  }
}
