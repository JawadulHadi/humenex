/**
 * Browser API client for Humenex web.
 * Calls same-origin BFF routes (cookie session) and normalizes API errors.
 */
﻿export const API_BASE = process.env.NEXT_PUBLIC_API_BASE || '/api';

export type ApiError = { message?: string | string[]; statusCode?: number; error?: string };

export type SessionUser = { id: string; email: string; firstName: string; lastName: string; role: string; tenantId: string };
export type SessionTenant = { id: string; name: string; slug: string; planCode: string };
export type Session = { user: SessionUser; tenant: SessionTenant };

async function parseResponse(res: Response) {
  const text = await res.text();
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

export async function api<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> || {}),
  };

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
    credentials: 'include',
    cache: 'no-store',
  });

  // If session expired, attempt a single refresh via BFF cookie flow.
  if (res.status === 401 && !path.startsWith('/auth/')) {
    const refresh = await fetch(`${API_BASE}/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      cache: 'no-store',
    });
    if (refresh.ok) {
      const retry = await fetch(`${API_BASE}${path}`, {
        ...options,
        headers,
        credentials: 'include',
        cache: 'no-store',
      });
      const retryData = await parseResponse(retry);
      if (!retry.ok) {
        const msg = Array.isArray((retryData as any)?.message)
          ? (retryData as any).message.join(', ')
          : ((retryData as any)?.message || (retryData as any)?.error || 'Request failed');
        throw new Error(msg);
      }
      return retryData as T;
    }
  }

  const data = await parseResponse(res);
  if (!res.ok) {
    const msg = Array.isArray((data as any)?.message)
      ? (data as any).message.join(', ')
      : ((data as any)?.message || (data as any)?.error || 'Request failed');
    throw new Error(msg);
  }
  return data as T;
}

export async function getSession(): Promise<Session | null> {
  try {
    const res = await fetch(`${API_BASE}/auth/me`, {
      method: 'GET',
      credentials: 'include',
      cache: 'no-store',
    });
    if (!res.ok) return null;
    return (await res.json()) as Session;
  } catch {
    return null;
  }
}

export async function logout(): Promise<void> {
  try {
    await fetch(`${API_BASE}/auth/logout`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      cache: 'no-store',
    });
  } finally {
    // no-op: server-side cookies are the session boundary
  }
}
