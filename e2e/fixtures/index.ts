import { test as base, expect, APIRequestContext } from '@playwright/test';
import { DATA, TestData, UserData, RideView, BookingRequestView } from './data';

const API = process.env.PW_API_BASE_URL ?? 'http://localhost:8080';

// ─── seedDb ───────────────────────────────────────────────────────────────────

interface DbSeed {
  /** Wipe all tables and re-create the default role */
  reset(): Promise<void>;
  /**
   * Reset + bulk-insert via JdbcTemplate.
   * Pass partial overrides to skip collections, e.g. { rides: [], bookings: [] }
   */
  prepare(overrides?: Partial<TestData>): Promise<void>;
}

function buildSeedPayload(data: TestData) {
  return {
    users: [...data.drivers, ...data.passengers].map((u) => ({
      id: u.id, email: u.email, password: u.password,
      displayName: `${u.firstName} ${u.lastName}`,
      phoneDialCode: u.phoneDialCode, phoneNumber: u.phoneNumber,
    })),
    rides: data.rides.map((r) => ({
      id: r.id, driverEmail: r.driverEmail,
      from: r.from, to: r.to, departureTime: r.departureTime, totalSeats: r.totalSeats,
    })),
    bookings: data.bookings.map((b) => ({
      id: b.id, rideId: b.rideId, passengerEmail: b.passengerEmail, status: b.status,
    })),
  };
}

// ─── api ─────────────────────────────────────────────────────────────────────

export interface AuthenticatedApi {
  getRides(params?: { from?: string; to?: string; date?: string }): Promise<RideView[]>;
  getRide(rideId: string): Promise<RideView>;
  getMyRides(): Promise<RideView[]>;
  createRide(data: { from: string; to: string; departureTime: string; totalSeats: number }): Promise<RideView>;
  bookRide(rideId: string): Promise<BookingRequestView>;
  getMyBookings(): Promise<BookingRequestView[]>;
  cancelBooking(bookingRequestId: string): Promise<void>;
  getIncomingBookings(): Promise<BookingRequestView[]>;
  acceptBooking(bookingRequestId: string): Promise<void>;
  rejectBooking(bookingRequestId: string): Promise<void>;
}

async function buildApiClient(request: APIRequestContext, user: UserData): Promise<AuthenticatedApi> {
  const res = await request.post(`${API}/api/auth/login`, {
    data: { email: user.email, password: user.password },
  });
  if (!res.ok()) throw new Error(`Login failed for ${user.email}: ${res.status()}`);
  const { accessToken } = await res.json();
  const headers = { Authorization: `Bearer ${accessToken}` };

  async function call<T>(method: 'get' | 'post', url: string, data?: unknown): Promise<T> {
    const r = await request[method](url, { headers, ...(data !== undefined ? { data } : {}) });
    if (!r.ok()) throw new Error(`${method.toUpperCase()} ${url} → ${r.status()} ${await r.text()}`);
    const text = await r.text();
    return (text ? JSON.parse(text) : undefined) as T;
  }

  return {
    getRides: (p = {}) => {
      const qs = new URLSearchParams(p as Record<string, string>).toString();
      return call<RideView[]>('get', `${API}/api/rides${qs ? `?${qs}` : ''}`);
    },
    getRide:             (id) => call<RideView>('get',  `${API}/api/rides/${id}`),
    getMyRides:          ()   => call<RideView[]>('get', `${API}/api/driver/me/rides`),
    createRide:          (d)  => call<RideView>('post', `${API}/api/rides`, d),
    bookRide:            (id) => call<BookingRequestView>('post', `${API}/api/rides/${id}/booking-requests`),
    getMyBookings:       ()   => call<BookingRequestView[]>('get', `${API}/api/me/bookings`),
    cancelBooking:       (id) => call<void>('post', `${API}/api/booking-requests/${id}/cancel`),
    getIncomingBookings: ()   => call<BookingRequestView[]>('get', `${API}/api/driver/me/booking-requests`),
    acceptBooking:       (id) => call<void>('post', `${API}/api/driver/me/booking-requests/${id}/accept`),
    rejectBooking:       (id) => call<void>('post', `${API}/api/driver/me/booking-requests/${id}/reject`),
  };
}

// ─── Fixtures ─────────────────────────────────────────────────────────────────

// Worker-scoped: created once per worker process (DATA is a static import)
type WorkerFixtures = {
  testData: TestData;
};

// Test-scoped: created fresh for every test
type TestFixtures = {
  seedDb: DbSeed;
  api: { as(user: UserData): Promise<AuthenticatedApi> };
  /** Log in via the UI as the given user, lands on /search */
  login(user: UserData): Promise<void>;
  /** Log out via the UI, lands on /login */
  logout(): Promise<void>;
};

export const test = base.extend<TestFixtures, WorkerFixtures>({
  testData: [async ({}, use) => { await use(DATA); }, { scope: 'worker' }],

  seedDb: async ({ request }, use) => {
    await use({
      async reset() {
        const res = await request.post(`${API}/api/test-support/reset`);
        if (!res.ok()) throw new Error(`DB reset failed: ${res.status()}`);
      },
      async prepare(overrides = {}) {
        const res0 = await request.post(`${API}/api/test-support/reset`);
        if (!res0.ok()) throw new Error(`DB reset failed: ${res0.status()}`);
        const res = await request.post(`${API}/api/test-support/seed/dataset`, {
          data: buildSeedPayload({ ...DATA, ...overrides }),
        });
        if (!res.ok()) throw new Error(`Seed failed: ${res.status()} — ${await res.text()}`);
      },
    });
  },

  api: async ({ request }, use) => {
    await use({ as: (user) => buildApiClient(request, user) });
  },

  // Closes over `page` — no need to pass it manually in tests
  login: async ({ page, request }, use) => {
    const resolvedUsers = new Map<string, UserData>();

    async function ensureUser(user: UserData): Promise<UserData> {
      const cached = resolvedUsers.get(user.email);
      if (cached) return cached;

      const loginRes = await request.post(`${API}/api/auth/login`, {
        data: { email: user.email, password: user.password },
      });

      if (loginRes.ok()) {
        resolvedUsers.set(user.email, user);
        return user;
      }

      const uniqueSuffix = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      const ensuredUser: UserData = {
        ...user,
        email: `${user.role}-${uniqueSuffix}@test.com`,
        phoneNumber: `6${Date.now().toString().slice(-8)}`,
      };

      const registerRes = await request.post(`${API}/api/auth/register`, {
        data: {
          email: ensuredUser.email,
          password: ensuredUser.password,
          displayName: `${ensuredUser.firstName} ${ensuredUser.lastName}`,
          phoneDialCode: ensuredUser.phoneDialCode,
          phoneNumber: ensuredUser.phoneNumber,
        },
      });

      if (!registerRes.ok()) {
        throw new Error(`Register failed for ${ensuredUser.email}: ${registerRes.status()} ${await registerRes.text()}`);
      }

      resolvedUsers.set(user.email, ensuredUser);
      return ensuredUser;
    }

    await use(async (user: UserData) => {
      const ensuredUser = await ensureUser(user);
      await page.goto('/auth/login');
      await page.getByTestId('input-email').fill(ensuredUser.email);
      await page.getByTestId('input-password').fill(ensuredUser.password);
      await page.getByTestId('btn-login').click();
      await page.waitForURL('**/search', { timeout: 10_000 });
    });
  },

  logout: async ({ page }, use) => {
    await use(async () => {
      await page.goto('/me');
      await page.getByTestId('btn-logout').click();
      await page.waitForURL('**/login', { timeout: 8_000 });
    });
  },
});

export { expect };
export type { TestData, UserData, RideData, BookingData, RideView, BookingRequestView } from './data';
export type { DbSeed };
