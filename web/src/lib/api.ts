export const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api';

export type ApiError = { message?: string | string[]; statusCode?: number; error?: string };

export async function api<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = typeof window !== 'undefined' ? localStorage.getItem('humenex_token') : null;
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> || {}),
  };
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const msg = Array.isArray(data?.message) ? data.message.join(', ') : (data?.message || data?.error || 'Request failed');
    throw new Error(msg);
  }
  return data as T;
}

export function setToken(token: string) {
  if (typeof window !== 'undefined') localStorage.setItem('humenex_token', token);
}
export function clearToken() {
  if (typeof window !== 'undefined') localStorage.removeItem('humenex_token');
}
export function getToken() {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('humenex_token');
}
