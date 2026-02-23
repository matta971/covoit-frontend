import type { AuthTokenView, BookingRequestView, RideView, UserView } from '../types';

const BASE_URL = 'http://localhost:8080';

let _accessToken: string | null = null;

export function setAccessToken(token: string | null) {
  _accessToken = token;
}

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    public readonly errorCode: string,
    message: string,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((_accessToken) ? { Authorization: `Bearer ${_accessToken}` } : {}),
    ...(options.headers as Record<string, string> ?? {}),
  };

  const res = await fetch(`${BASE_URL}${path}`, { ...options, headers });

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new ApiError(
      res.status,
      body.errorCode ?? 'ERROR',
      body.message ?? res.statusText,
    );
  }

  if (res.status === 204) return undefined as T;
  return res.json() as Promise<T>;
}

// ── Auth ─────────────────────────────────────────────────────────────────────

export const authApi = {
  register: (data: {
    email: string;
    password: string;
    displayName: string;
    phoneDialCode: string;
    phoneNumber: string;
  }) =>
    request<AuthTokenView>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  login: (data: { email: string; password: string }) =>
    request<AuthTokenView>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  refresh: (refreshToken: string) =>
    request<AuthTokenView>('/api/auth/refresh', {
      method: 'POST',
      body: JSON.stringify({ refreshToken }),
    }),

  logout: (refreshToken: string) =>
    request<void>('/api/auth/logout', {
      method: 'POST',
      body: JSON.stringify({ refreshToken }),
    }),

  logoutAll: () => request<void>('/api/auth/logout-all', { method: 'POST' }),

  me: () => request<UserView>('/api/me'),
};

// ── Rides ─────────────────────────────────────────────────────────────────────

export const ridesApi = {
  search: (params: { from?: string; to?: string; date?: string }) => {
    const qs = new URLSearchParams(
      Object.fromEntries(
        Object.entries(params).filter(([, v]) => v !== undefined && v !== ''),
      ) as Record<string, string>,
    ).toString();
    return request<RideView[]>(`/api/rides${qs ? `?${qs}` : ''}`);
  },

  findById: (id: string) => request<RideView>(`/api/rides/${id}`),

  publish: (data: {
    from: string;
    to: string;
    departureTime: string;
    totalSeats: number;
  }) =>
    request<RideView>('/api/rides', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  cancel: (id: string) =>
    request<void>(`/api/rides/${id}/cancel`, { method: 'POST' }),

  myRides: () => request<RideView[]>('/api/driver/me/rides'),
};

// ── Bookings ──────────────────────────────────────────────────────────────────

export const bookingsApi = {
  request: (rideId: string) =>
    request<BookingRequestView>(`/api/rides/${rideId}/booking-requests`, {
      method: 'POST',
    }),

  myBookings: () => request<BookingRequestView[]>('/api/me/bookings'),

  cancel: (id: string) =>
    request<void>(`/api/booking-requests/${id}/cancel`, { method: 'POST' }),

  driverBookings: () =>
    request<BookingRequestView[]>('/api/driver/me/booking-requests'),

  accept: (id: string) =>
    request<void>(`/api/driver/me/booking-requests/${id}/accept`, {
      method: 'POST',
    }),

  reject: (id: string) =>
    request<void>(`/api/driver/me/booking-requests/${id}/reject`, {
      method: 'POST',
    }),
};
