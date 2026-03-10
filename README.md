# 📚 Library Management System API

A RESTful API for managing a library — built with **Node.js**, **TypeScript**, **MongoDB**, **Mongoose**, and **Joi** validation. Follows SRP, DRY, and easy-to-change principles throughout.

---

## 🏗️ Architecture

```
src/
├── config/                   # DB connection & env config
├── models/                   # Mongoose schemas (User, Book, BorrowRecord)
├── repositories/             # Data access layer (extends BaseRepository)
├── services/                 # Business logic (BookService, BorrowService)
├── controllers/              # HTTP layer — parse request, call service, respond
├── routes/                   # Express route definitions + validation wiring
├── middlewares/
│   ├── validators/
│   │   ├── validate.middleware.ts   # DRY validation factory
│   │   ├── book.validator.ts        # Joi schemas for books
│   │   ├── borrow.validator.ts      # Joi schemas for borrowing
│   │   └── param.validator.ts       # MongoDB ObjectId param schemas
│   ├── error.handler.ts
│   └── response.helper.ts
├── types/                    # Shared TypeScript interfaces
└── seeders/                  # DB seed script (5 users + 10 books)

tests/
└── load-test.js              # k6 load test — 200 VUs, full user journey
```

### Key Design Principles

| Principle | Where applied |
|-----------|--------------|
| **SRP** | Models own schema, repositories own queries, services own rules, controllers own HTTP |
| **DRY** | `BaseRepository` for pagination/CRUD; `validate()` factory for all Joi validation; `response.helper` for all responses |
| **Easy to change** | Constructor injection — swap any layer independently |

---

## 🚀 Getting Started

### Prerequisites
- Node.js ≥ 18
- MongoDB running locally (or set `MONGODB_URI` in `.env`)
- pnpm (`npm install -g pnpm`)
- k6 for load testing ([install guide](https://k6.io/docs/getting-started/installation/))

### Setup

```bash
pnpm install
cp .env.example .env     # edit if needed
pnpm seed                # seeds 5 users + 10 books
pnpm dev                 # starts on http://localhost:3000
```

---

## ✅ Request Validation

All endpoints are protected by **Joi** validation via a reusable `validate(schema, target)` middleware.

- **Body** validation on `POST`/`PUT` routes
- **Query** validation on paginated and search routes
- **Param** validation (MongoDB ObjectId format) on all `:id`, `:bookId`, `:recordId`, `:userId` params
- Invalid requests return `400` with all error messages joined:

```json
{
  "success": false,
  "message": "title is required; isbn must be a valid ISBN-10 or ISBN-13"
}
```

---

## 📡 API Reference

All responses use a consistent envelope:

```json
{ "success": true, "message": "...", "data": { ... } }
```

Paginated responses include a `pagination` block:

```json
{
  "data": { "data": [...], "pagination": { "total": 10, "page": 1, "limit": 10, "totalPages": 1, "hasNextPage": false, "hasPrevPage": false } }
}
```

---

### 📖 Books

| Method | Path | Description |
|--------|------|-------------|
| `POST` | `/api/books` | Create a book |
| `GET` | `/api/books?page=1&limit=10` | List all books (paginated) |
| `GET` | `/api/books/search?title=&author=&isbn=&genre=&page=1&limit=10` | Search books |
| `GET` | `/api/books/:id` | Get a book by ID |
| `PUT` | `/api/books/:id` | Update a book |
| `DELETE` | `/api/books/:id` | Delete a book |

**Create body:**
```json
{
  "title": "Clean Architecture",
  "author": "Robert C. Martin",
  "isbn": "978-0134494166",
  "genre": "Technology",
  "publisher": "Prentice Hall",
  "publicationYear": 2017,
  "description": "A guide to building maintainable software systems."
}
```

---

### 📤 Borrowing

| Method | Path | Description |
|--------|------|-------------|
| `POST` | `/api/books/:bookId/borrow` | Borrow a book |
| `PATCH` | `/api/borrows/:recordId/return` | Return a book |
| `GET` | `/api/books/:bookId/history?page=1&limit=10` | Book borrow history |

**Borrow body:**
```json
{ "userId": "<objectId>", "borrowDays": 14 }
```

Rules enforced:
- Book must be available (one borrower at a time)
- `borrowDays` must be 1–90
- `dueDate` auto-calculated as `borrowedAt + borrowDays` (UTC)
- Return sets `returnedAt` (UTC) and marks book available again

---

### 👤 Users

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/api/users` | List all users |
| `GET` | `/api/users/:id` | Get a user |
| `GET` | `/api/users/:userId/borrows` | Active borrows |
| `GET` | `/api/users/:userId/history?page=1&limit=10` | Borrow history |

---

### ❤️ Health
```
GET /health  →  { "status": "ok", "timestamp": "..." }
```

---

## 🌱 Seeded Data

`pnpm seed` populates:

**5 Users:**
| Name | Email | Phone |
|------|-------|-------|
| Alice Johnson | alice.johnson@example.com | +1-555-0101 |
| Bob Martinez | bob.martinez@example.com | +1-555-0102 |
| Clara Osei | clara.osei@example.com | — |
| David Kim | david.kim@example.com | +1-555-0104 |
| Evelyn Torres | evelyn.torres@example.com | — |

**10 Books** including 4 by Robert C. Martin, plus classics from Fowler, Hunt & Thomas, GoF, Harari, and Fitzgerald.

---

## ⚡ Load Testing with k6

The load test simulates **200 virtual users** running the complete user journey.

### User Journey (per VU)
1. List books (paginated, random page)
2. Search books (random field + term)
3. View a specific book
4. Borrow a book (1–14 day duration)
5. Check active borrows
6. Return the borrowed book
7. View borrow history

### Load Profile

| Stage | Duration | VUs |
|-------|----------|-----|
| Ramp up | 30s | 0 → 50 |
| Ramp up | 30s | 50 → 200 |
| Sustained | 2m | 200 |
| Ramp down | 30s | 200 → 0 |

### Thresholds

| Metric | Threshold |
|--------|-----------|
| `http_req_duration` p(95) | < 500ms |
| `error_rate` | < 5% |
| `http_req_failed` | < 5% |
| `borrow_book_duration` p(95) | < 800ms |
| `return_book_duration` p(95) | < 800ms |

### Running the test

```bash
# Start the API first
pnpm seed && pnpm dev

# In another terminal
k6 run tests/load-test.js

# Custom base URL
k6 run -e BASE_URL=http://localhost:3000 tests/load-test.js

# Save full results to JSON
k6 run --out json=results.json tests/load-test.js
```

The test auto-discovers real user and book IDs from the running API in `setup()` — no hardcoded IDs needed.

---

## 🕐 DateTime Notes

All `borrowedAt`, `dueDate`, and `returnedAt` fields are stored and returned in **UTC**. MongoDB `Date` objects are always UTC internally. No server-side timezone conversion is applied.

---

## 📦 Scripts

| Script | Description |
|--------|-------------|
| `pnpm dev` | Dev server with hot-reload |
| `pnpm build` | Compile TypeScript → `dist/` |
| `pnpm start` | Run compiled build |
| `pnpm seed` | Seed database |
