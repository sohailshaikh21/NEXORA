// NEXORA API client — sab screens isi se backend se baat karenge
export const API_BASE = 'http://127.0.0.1:8765';

async function request<T = any>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(API_BASE + path, options);
  const text = await res.text();
  let data: any = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = text;
  }
  if (!res.ok) {
    throw new Error(
      `API ${options?.method || 'GET'} ${path} failed (${res.status}): ` +
        (typeof data === 'string' ? data : JSON.stringify(data))
    );
  }
  return data as T;
}

const jsonHeaders = { 'Content-Type': 'application/json' };

export const api = {
  get: <T = any>(path: string) => request<T>(path),

  post: <T = any>(path: string, body?: any) =>
    request<T>(path, {
      method: 'POST',
      headers: jsonHeaders,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    }),

  put: <T = any>(path: string, body?: any) =>
    request<T>(path, {
      method: 'PUT',
      headers: jsonHeaders,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    }),

  patch: <T = any>(path: string, body?: any) =>
    request<T>(path, {
      method: 'PATCH',
      headers: jsonHeaders,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    }),

  del: <T = any>(path: string) => request<T>(path, { method: 'DELETE' }),
};