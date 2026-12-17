// In-memory JWT token holder (never persisted in localStorage/sessionStorage)
let adminAccessToken: string | null = null;

export function setAdminToken(token: string | null): void {
  adminAccessToken = token;
}

export function getAdminToken(): string | null {
  return adminAccessToken;
}

export async function apiRequest<T>(
  url: string,
  options: RequestInit = {},
  authenticated = false,
): Promise<T> {
  const headers = new Headers(options.headers);
  if (!(options.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  if (authenticated && adminAccessToken) {
    headers.set('Authorization', `Bearer ${adminAccessToken}`);
  }

  const response = await fetch(url, {
    ...options,
    headers,
  });

  const text = await response.text();
  let data: Record<string, unknown> = {};
  if (text) {
    try {
      data = JSON.parse(text) as Record<string, unknown>;
    } catch {
      data = { error: text };
    }
  }

  if (!response.ok) {
    const message =
      typeof data.error === 'string' && data.error
        ? data.error
        : `Permintaan gagal (${response.status})`;
    throw new Error(message);
  }

  return data as T;
}
