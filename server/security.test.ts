import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { createDatabase } from './db.ts';
import { createApiHandler } from './app.ts';
import { getTomorrowIso } from '../src/utils/bookingLogic.ts';

async function startTestServer() {
  const db = createDatabase(':memory:');
  const handler = createApiHandler({
    db,
    sessionSecret: 'test-session-secret-32-bytes-minimum',
  });
  const server = http.createServer(handler);
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const address = server.address();
  if (!address || typeof address === 'string') {
    throw new Error('Failed to bind test server');
  }
  const baseUrl = `http://127.0.0.1:${address.port}`;
  return {
    db,
    baseUrl,
    close: () =>
      new Promise<void>((resolve, reject) => {
        server.close((err) => {
          db.close();
          if (err) reject(err);
          else resolve();
        });
      }),
  };
}

async function apiJson(
  baseUrl: string,
  path: string,
  options: { method?: string; body?: unknown; token?: string } = {},
) {
  const headers: Record<string, string> = {};
  if (options.body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }
  if (options.token) {
    headers['Authorization'] = `Bearer ${options.token}`;
  }
  const res = await fetch(`${baseUrl}${path}`, {
    method: options.method || 'GET',
    headers,
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
  });
  const data = await res.json();
  return { status: res.status, headers: res.headers, data };
}

test('Registration, Login, and SQL injection attempts are safely persisted and blocked', async () => {
  const srv = await startTestServer();
  try {
    // Register valid user
    const reg = await apiJson(srv.baseUrl, '/api/auth/register', {
      method: 'POST',
      body: {
        fullName: 'Budi Santoso',
        email: 'budi@sahabatholiday.com',
        phone: '081234567890',
        password: 'Password123',
      },
    });
    assert.equal(reg.status, 201);
    assert.ok(reg.data.token);
    assert.equal(reg.data.user.email, 'budi@sahabatholiday.com');

    // Attempt classic SQL injection on login identifier
    const sqliLogin = await apiJson(srv.baseUrl, '/api/auth/login', {
      method: 'POST',
      body: {
        identifier: "' OR '1'='1' --",
        password: "' OR '1'='1' --",
      },
    });
    assert.equal(sqliLogin.status, 401);

    // Attempt SQL injection in registration name (should not break SQL, stored literally if valid or rejected cleanly)
    const sqliReg = await apiJson(srv.baseUrl, '/api/auth/register', {
      method: 'POST',
      body: {
        fullName: "Test'); DROP TABLE users; --",
        email: 'test2@sahabatholiday.com',
        phone: '081299998888',
        password: 'Password123',
      },
    });
    assert.equal(sqliReg.status, 201);

    // Confirm users table still intact and has 2 users
    const countRow = srv.db.prepare('SELECT COUNT(*) as total FROM users').get() as { total: number };
    assert.equal(countRow.total, 2);

    // Confirm auth_attempt_logs persisted registration and login attempts
    const logsCount = srv.db
      .prepare('SELECT COUNT(*) as total FROM auth_attempt_logs')
      .get() as { total: number };
    assert.equal(logsCount.total, 3);
  } finally {
    await srv.close();
  }
});

test('Login rate limiter enforces cooldown wait after 5 failed attempts', async () => {
  const srv = await startTestServer();
  try {
    await apiJson(srv.baseUrl, '/api/auth/register', {
      method: 'POST',
      body: {
        fullName: 'Sari Indah',
        email: 'sari@sahabatholiday.com',
        phone: '081344556677',
        password: 'Password123',
      },
    });

    // Attempts 1..4 fail with 401 and decreasing remainingAttempts
    for (let i = 1; i <= 4; i++) {
      const failRes = await apiJson(srv.baseUrl, '/api/auth/login', {
        method: 'POST',
        body: {
          identifier: 'sari@sahabatholiday.com',
          password: 'WrongPassword1',
        },
      });
      assert.equal(failRes.status, 401);
      assert.equal(failRes.data.remainingAttempts, 5 - i);
    }

    // Attempt 5 triggers lockout (429 + retryAfterSeconds)
    const fifthRes = await apiJson(srv.baseUrl, '/api/auth/login', {
      method: 'POST',
      body: {
        identifier: 'sari@sahabatholiday.com',
        password: 'WrongPassword1',
      },
    });
    assert.equal(fifthRes.status, 429);
    assert.ok(fifthRes.data.retryAfterSeconds >= 50);

    // Even with the CORRECT password, user must wait while locked out
    const lockedCorrectRes = await apiJson(srv.baseUrl, '/api/auth/login', {
      method: 'POST',
      body: {
        identifier: 'sari@sahabatholiday.com',
        password: 'Password123',
      },
    });
    assert.equal(lockedCorrectRes.status, 429);
    assert.ok(lockedCorrectRes.data.retryAfterSeconds > 0);
  } finally {
    await srv.close();
  }
});

test('Booking creation computes price server-side and enforces per-user ownership on history & cancel', async () => {
  const srv = await startTestServer();
  try {
    const userA = await apiJson(srv.baseUrl, '/api/auth/register', {
      method: 'POST',
      body: {
        fullName: 'User A',
        email: 'usera@sahabatholiday.com',
        phone: '081200000001',
        password: 'Password123',
      },
    });
    const userB = await apiJson(srv.baseUrl, '/api/auth/register', {
      method: 'POST',
      body: {
        fullName: 'User B',
        email: 'userb@sahabatholiday.com',
        phone: '081200000002',
        password: 'Password123',
      },
    });

    const tomorrow = getTomorrowIso();

    // User A creates a booking for Toyota Avanza (dailyRate 550000 * 2 + Batu 250000 = 1350000)
    // Even if tampered estimatedTotal is passed, server ignores it
    const bookingRes = await apiJson(srv.baseUrl, '/api/bookings', {
      method: 'POST',
      token: userA.data.token,
      body: {
        customerName: 'User A',
        customerPhone: '081200000001',
        vehicleId: 1,
        startDate: tomorrow,
        pickupTime: '08:00',
        durationDays: 2,
        passengerCount: 4,
        tripDestination: 'Kota Batu',
        pickupRegion: 'Malang Kota',
        pickupAddress: 'Stasiun Malang Kota Baru',
        pickupLat: -7.9773,
        pickupLng: 112.6368,
        dropoffRegion: 'Kota Batu',
        dropoffAddress: 'Jatim Park 2',
        dropoffLat: -7.8891,
        dropoffLng: 112.5297,
        estimatedTotal: 1,
      },
    });

    assert.equal(bookingRes.status, 201);
    assert.equal(bookingRes.data.booking.estimatedTotal, 1350000);
    assert.match(bookingRes.data.booking.bookingCode, /^SH-\d{8}-[A-F0-9]{4}$/);

    // Unauthenticated access to /api/bookings/my is rejected with 401
    const unauthMy = await apiJson(srv.baseUrl, '/api/bookings/my');
    assert.equal(unauthMy.status, 401);

    // User A sees their booking; User B sees 0 bookings
    const myA = await apiJson(srv.baseUrl, '/api/bookings/my', { token: userA.data.token });
    assert.equal(myA.status, 200);
    assert.equal(myA.data.bookings.length, 1);

    const myB = await apiJson(srv.baseUrl, '/api/bookings/my', { token: userB.data.token });
    assert.equal(myB.status, 200);
    assert.equal(myB.data.bookings.length, 0);

    // User B cannot cancel User A's booking (404)
    const cancelByB = await apiJson(
      srv.baseUrl,
      `/api/bookings/${bookingRes.data.booking.id}/cancel`,
      { method: 'PATCH', token: userB.data.token },
    );
    assert.equal(cancelByB.status, 404);

    // User A can cancel their own booking
    const cancelByA = await apiJson(
      srv.baseUrl,
      `/api/bookings/${bookingRes.data.booking.id}/cancel`,
      { method: 'PATCH', token: userA.data.token },
    );
    assert.equal(cancelByA.status, 200);
    assert.equal(cancelByA.data.status, 'cancelled');
  } finally {
    await srv.close();
  }
});
