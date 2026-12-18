export interface AuthUser {
  id: number;
  fullName: string;
  email: string;
  phone: string;
}

export interface AuthAttemptLog {
  id: number;
  attemptType: 'register' | 'login';
  success: boolean;
  statusReason: string;
  createdAt: string;
}

export interface SavedBookingItem {
  id: number;
  bookingCode: string;
  customerName?: string;
  customerPhone?: string;
  vehicleId: number;
  vehicleName: string;
  priceMode: 'starting_estimate' | 'call_me';
  dailyRate: number;
  startDate: string;
  pickupTime: string;
  durationDays: number;
  passengerCount: number;
  tripDestination: string;
  pickupRegion: string;
  pickupAddress: string;
  dropoffRegion: string;
  dropoffAddress: string;
  locationFee: number;
  estimatedTotal: number;
  status: string;
  createdAt: string;
  whatsappUrl?: string;
}

export class ApiRequestError extends Error {
  status: number;
  retryAfterSeconds: number;
  lockedUntil: number;
  remainingAttempts: number | null;

  constructor(
    message: string,
    options: {
      status: number;
      retryAfterSeconds?: number;
      lockedUntil?: number;
      remainingAttempts?: number | null;
    },
  ) {
    super(message);
    this.name = 'ApiRequestError';
    this.status = options.status;
    this.retryAfterSeconds = options.retryAfterSeconds || 0;
    this.lockedUntil = options.lockedUntil || 0;
    this.remainingAttempts =
      typeof options.remainingAttempts === 'number' ? options.remainingAttempts : null;
  }
}

// Keep Bearer session token strictly in JS memory (never localStorage/sessionStorage)
let inMemoryBearerToken: string | null = null;

export function setMemoryBearerToken(token: string | null): void {
  inMemoryBearerToken = token;
}

export function getMemoryBearerToken(): string | null {
  return inMemoryBearerToken;
}

async function requestJson<T>(
  url: string,
  options: {
    method?: string;
    body?: unknown;
  } = {},
): Promise<T> {
  const headers: Record<string, string> = {};
  if (options.body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }
  if (inMemoryBearerToken) {
    headers['Authorization'] = `Bearer ${inMemoryBearerToken}`;
  }

  const response = await fetch(url, {
    method: options.method || 'GET',
    headers,
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
  });

  const payload = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new ApiRequestError(
      typeof payload.error === 'string'
        ? payload.error
        : 'Terjadi kesalahan saat menghubungi server.',
      {
        status: response.status,
        retryAfterSeconds:
          typeof payload.retryAfterSeconds === 'number' ? payload.retryAfterSeconds : 0,
        lockedUntil: typeof payload.lockedUntil === 'number' ? payload.lockedUntil : 0,
        remainingAttempts:
          typeof payload.remainingAttempts === 'number' ? payload.remainingAttempts : null,
      },
    );
  }

  return payload as T;
}

export async function registerUser(payload: {
  fullName: string;
  email: string;
  phone: string;
  password: string;
}): Promise<{ token: string; user: AuthUser }> {
  const res = await requestJson<{ token: string; user: AuthUser }>('/api/auth/register', {
    method: 'POST',
    body: payload,
  });
  setMemoryBearerToken(res.token);
  return res;
}

export async function loginUser(payload: {
  identifier: string;
  password: string;
}): Promise<{ token: string; user: AuthUser }> {
  const res = await requestJson<{ token: string; user: AuthUser }>('/api/auth/login', {
    method: 'POST',
    body: payload,
  });
  setMemoryBearerToken(res.token);
  return res;
}

export async function logoutUser(): Promise<void> {
  try {
    if (inMemoryBearerToken) {
      await requestJson('/api/auth/logout', { method: 'POST' });
    }
  } finally {
    setMemoryBearerToken(null);
  }
}

export async function fetchMyBookings(): Promise<SavedBookingItem[]> {
  const res = await requestJson<{ bookings: SavedBookingItem[] }>('/api/bookings/my');
  return res.bookings;
}

export async function fetchAuthAttempts(): Promise<AuthAttemptLog[]> {
  const res = await requestJson<{ attempts: AuthAttemptLog[] }>('/api/auth/attempts');
  return res.attempts;
}

export async function submitBookingToServer(payload: {
  customerName: string;
  customerPhone: string;
  vehicleId: number;
  startDate: string;
  pickupTime: string;
  durationDays: number;
  passengerCount: number;
  tripDestination: string;
  pickupRegion: 'Malang Kota' | 'Kota Batu' | 'Lainnya';
  pickupAddress: string;
  pickupLat: number;
  pickupLng: number;
  pickupPhotoName?: string;
  dropoffRegion: 'Malang Kota' | 'Kota Batu' | 'Lainnya';
  dropoffAddress: string;
  dropoffLat: number;
  dropoffLng: number;
  dropoffPhotoName?: string;
  notes?: string;
}): Promise<{ booking: SavedBookingItem; whatsappUrl: string }> {
  return requestJson<{ booking: SavedBookingItem; whatsappUrl: string }>('/api/bookings', {
    method: 'POST',
    body: payload,
  });
}

export async function cancelMyBooking(bookingId: number): Promise<void> {
  await requestJson(`/api/bookings/${bookingId}/cancel`, {
    method: 'PATCH',
  });
}
