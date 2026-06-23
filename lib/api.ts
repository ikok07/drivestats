import { API_BASE_URL } from '~/lib/constants';
import { getToken, getRefreshToken, saveToken, saveRefreshToken, clearAll } from '~/lib/secureStorage';

let isRefreshing = false;
let refreshQueue: Array<(token: string | null) => void> = [];

async function refreshAccessToken(): Promise<string | null> {
  const refreshToken = await getRefreshToken();
  if (!refreshToken) return null;

  const res = await fetch(`${API_BASE_URL}/api/v1/auth/refresh`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refreshToken }),
  });

  if (!res.ok) {
    await clearAll();
    return null;
  }

  const data = await res.json();
  await saveToken(data.data.accessToken);
  await saveRefreshToken(data.data.refreshToken);
  return data.data.accessToken;
}

export async function request<T>(
  endpoint: string,
  options?: RequestInit,
): Promise<T> {
  const token = await getToken();

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options?.headers,
    },
  });

  if (response.status === 401) {
    // Never attempt token refresh for auth endpoints — just surface the error directly
    const isAuthEndpoint = endpoint.startsWith('/api/v1/auth/');
    if (isAuthEndpoint) {
      const body = await tryParseError(response);
      throw new Error(body);
    }

    if (isRefreshing) {
      // Queue concurrent requests until refresh completes
      return new Promise((resolve, reject) => {
        refreshQueue.push(async (newToken) => {
          if (!newToken) { reject(new Error('Session expired')); return; }
          const retry = await fetch(`${API_BASE_URL}${endpoint}`, {
            ...options,
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${newToken}`,
              ...options?.headers,
            },
          });
          resolve(retry.json() as T);
        });
      });
    }

    isRefreshing = true;
    const newToken = await refreshAccessToken().finally(() => {
      isRefreshing = false;
      refreshQueue.forEach((cb) => cb(newToken));
      refreshQueue = [];
    });

    if (!newToken) throw new Error('Session expired. Please sign in again.');

    const retry = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${newToken}`,
        ...options?.headers,
      },
    });

    if (!retry.ok) {
      const body = await tryParseError(retry);
      throw new Error(body);
    }
    return retry.json() as Promise<T>;
  }

  if (!response.ok) {
    const body = await tryParseError(response);
    throw new Error(body);
  }
  return response.json() as Promise<T>;
}

async function tryParseError(response: Response): Promise<string> {
  try {
    const body = await response.json();
    if (body?.error && typeof body.error === 'string') return body.error;
    if (body?.message && typeof body.message === 'string') return body.message;
  } catch {}
  return `Request failed (${response.status})`;
}
