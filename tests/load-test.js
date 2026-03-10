/**
 * Library Management System — k6 Load Test
 *
 * Simulates 200 virtual users running the complete user journey:
 *   1. List all books (paginated)
 *   2. Search for a book by title / author / genre
 *   3. View a specific book
 *   4. Borrow a book
 *   5. Check the user's active borrows
 *   6. Return the borrowed book
 *   7. Check borrow history
 *
 * Run:
 *   k6 run tests/load-test.js
 *
 * Run with a specific base URL:
 *   k6 run -e BASE_URL=http://localhost:3000 tests/load-test.js
 *
 * Run with summary output to file:
 *   k6 run --out json=results.json tests/load-test.js
 */

import http from 'k6/http';
import { check, group, sleep } from 'k6';
import { Rate, Trend, Counter } from 'k6/metrics';

// ---------------------------------------------------------------------------
// Custom metrics
// ---------------------------------------------------------------------------
const errorRate      = new Rate('error_rate');
const borrowDuration = new Trend('borrow_book_duration', true);
const returnDuration = new Trend('return_book_duration', true);
const searchDuration = new Trend('search_duration', true);
const borrowFailures = new Counter('borrow_failures');

// ---------------------------------------------------------------------------
// Test configuration
// ---------------------------------------------------------------------------
export const options = {
  scenarios: {
    user_journey: {
      executor: 'ramping-vus',
      startVUs: 0,
      stages: [
        { duration: '30s', target: 50  },  // ramp up to 50 VUs
        { duration: '30s', target: 200 },  // ramp up to 200 VUs
        { duration: '2m',  target: 200 },  // hold at 200 VUs
        { duration: '30s', target: 0   },  // ramp down
      ],
      gracefulRampDown: '15s',
    },
  },

  thresholds: {
    http_req_duration:                          ['p(95)<500'],
    'http_req_duration{name:list_books}':       ['p(99)<600'],
    'http_req_duration{name:search_books}':     ['p(99)<600'],
    'http_req_duration{name:borrow_book}':      ['p(99)<800'],
    'http_req_duration{name:return_book}':      ['p(99)<800'],
    error_rate:                                 ['rate<0.05'],
    borrow_book_duration:                       ['p(95)<800'],
    return_book_duration:                       ['p(95)<800'],
    search_duration:                            ['p(95)<600'],
    http_req_failed:                            ['rate<0.05'],
  },
};

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
const BASE_URL = __ENV.BASE_URL || 'http://localhost:3000';
const HEADERS  = { 'Content-Type': 'application/json' };

function parseJson(res) {
  try { return res.json(); } catch { return null; }
}

function assertOk(res, name) {
  const ok = check(res, {
    [`${name}: status 2xx`]:      (r) => r.status >= 200 && r.status < 300,
    [`${name}: success flag true`]: (r) => parseJson(r)?.success === true,
  });
  errorRate.add(!ok);
  return ok;
}

function randomItem(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

const SEARCH_TERMS = [
  { field: 'title',  value: 'Clean'      },
  { field: 'author', value: 'Martin'     },
  { field: 'genre',  value: 'Technology' },
  { field: 'title',  value: 'Pragmatic'  },
  { field: 'author', value: 'Fowler'     },
  { field: 'genre',  value: 'Fiction'    },
];

// ---------------------------------------------------------------------------
// setup() — runs once before all VUs start; discovers real IDs from the API
// ---------------------------------------------------------------------------
export function setup() {
  const usersRes = http.get(`${BASE_URL}/api/users`, { tags: { name: 'setup_users' } });
  if (usersRes.status !== 200) {
    console.error(`Setup failed — could not fetch users (${usersRes.status}). Is the server running?`);
    return { userIds: [], bookIds: [] };
  }

  const userIds = (parseJson(usersRes)?.data || []).map((u) => u._id).filter(Boolean);

  const booksRes = http.get(`${BASE_URL}/api/books?limit=50`, { tags: { name: 'setup_books' } });
  const bookIds  = (parseJson(booksRes)?.data?.data || []).map((b) => b._id).filter(Boolean);

  console.log(`✅ Setup: ${userIds.length} users, ${bookIds.length} books loaded`);
  return { userIds, bookIds };
}

// ---------------------------------------------------------------------------
// default() — the user journey executed by every VU on every iteration
// ---------------------------------------------------------------------------
export default function (data) {
  const { userIds, bookIds } = data;

  if (!userIds.length || !bookIds.length) {
    console.error('No seed data — aborting iteration');
    return;
  }

  const userId = randomItem(userIds);
  let borrowRecordId = null;

  // 1. List books -------------------------------------------------------
  group('1. List books (paginated)', () => {
    const page = Math.floor(Math.random() * 3) + 1;
    const res = http.get(`${BASE_URL}/api/books?page=${page}&limit=10`, {
      headers: HEADERS,
      tags: { name: 'list_books' },
    });
    assertOk(res, 'list_books');
    sleep(0.5);
  });

  // 2. Search -----------------------------------------------------------
  group('2. Search books', () => {
    const term = randomItem(SEARCH_TERMS);
    const url  = `${BASE_URL}/api/books/search?${term.field}=${encodeURIComponent(term.value)}&page=1&limit=5`;

    const start = Date.now();
    const res   = http.get(url, { headers: HEADERS, tags: { name: 'search_books' } });
    searchDuration.add(Date.now() - start);

    assertOk(res, 'search_books');
    sleep(0.3);
  });

  // 3. View book --------------------------------------------------------
  group('3. View a book', () => {
    const res = http.get(`${BASE_URL}/api/books/${randomItem(bookIds)}`, {
      headers: HEADERS,
      tags: { name: 'get_book' },
    });
    assertOk(res, 'get_book');
    sleep(0.2);
  });

  // 4. Borrow -----------------------------------------------------------
  group('4. Borrow a book', () => {
    const bookId    = randomItem(bookIds);
    const borrowDays = Math.floor(Math.random() * 14) + 1;
    const payload   = JSON.stringify({ userId, borrowDays });

    const start = Date.now();
    const res   = http.post(`${BASE_URL}/api/books/${bookId}/borrow`, payload, {
      headers: HEADERS,
      tags: { name: 'borrow_book' },
    });
    borrowDuration.add(Date.now() - start);

    const body = parseJson(res);

    if (res.status === 201 && body?.data?._id) {
      borrowRecordId = body.data._id;
      check(res, {
        'borrow: record has dueDate':    () => !!body?.data?.dueDate,
        'borrow: record has borrowedAt': () => !!body?.data?.borrowedAt,
        'borrow: status is active':      () => body?.data?.status === 'active',
      });
      errorRate.add(false);
    } else if (res.status === 422) {
      // Book already borrowed by another VU — expected under load
      borrowFailures.add(1);
    } else {
      check(res, { 'borrow: unexpected error': () => false });
      errorRate.add(true);
    }

    sleep(0.5);
  });

  // 5. Active borrows ---------------------------------------------------
  group('5. Check active borrows', () => {
    const res = http.get(`${BASE_URL}/api/users/${userId}/borrows`, {
      headers: HEADERS,
      tags: { name: 'get_active_borrows' },
    });
    assertOk(res, 'get_active_borrows');
    sleep(0.3);
  });

  // 6. Return -----------------------------------------------------------
  group('6. Return the book', () => {
    if (!borrowRecordId) return; // book was unavailable — skip

    const start = Date.now();
    const res   = http.patch(`${BASE_URL}/api/borrows/${borrowRecordId}/return`, null, {
      headers: HEADERS,
      tags: { name: 'return_book' },
    });
    returnDuration.add(Date.now() - start);

    const body = parseJson(res);
    assertOk(res, 'return_book');
    check(res, {
      'return: status is returned':  () => body?.data?.status === 'returned',
      'return: has returnedAt (UTC)': () => !!body?.data?.returnedAt,
    });
    sleep(0.3);
  });

  // 7. History ----------------------------------------------------------
  group('7. View borrow history', () => {
    const res = http.get(`${BASE_URL}/api/users/${userId}/history?page=1&limit=5`, {
      headers: HEADERS,
      tags: { name: 'get_borrow_history' },
    });
    assertOk(res, 'get_borrow_history');
    sleep(0.2);
  });

  sleep(Math.random() * 2 + 1); // 1–3s think time between journeys
}

// ---------------------------------------------------------------------------
// teardown()
// ---------------------------------------------------------------------------
export function teardown(data) {
  console.log(`\n📊 Load test complete — ${data.userIds.length} users | ${data.bookIds.length} books\n`);
}
