# Fintrack — Personal Finance Tracker

A lightweight full-stack application for recording personal income and expenses, reviewing balances, and exploring recent cash flow.

> **Project status:** The frontend and backend source structure has been repaired and documented. A local end-to-end run with PostgreSQL is still required before describing this as production-ready.

## Features

- Account registration and sign-in using password hashing and JWT authentication.
- Create, read, update, and delete personal transactions.
- Separate income and expense entries.
- Transaction filtering by type.
- Balance, total income, and total expense summaries.
- Monthly income-versus-expense visualization.
- Expense totals grouped by category.
- User-scoped database queries.
- Responsive React interface.

## Technology

| Layer | Technologies |
|---|---|
| Frontend | React 18, Vite, React Router |
| API | Node.js, Express |
| Database | PostgreSQL, node-postgres |
| Authentication | JSON Web Tokens, bcryptjs |
| Requests and UI feedback | Axios, react-hot-toast |
| Charts | Custom lightweight CSS bar chart |

## Project structure

```text
.
├── backend/
│   ├── src/
│   │   ├── config/db.js
│   │   ├── middleware/auth.js
│   │   ├── routes/auth.js
│   │   ├── routes/transactions.js
│   │   └── server.js
│   ├── database.sql
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Dashboard.jsx
│   │   │   └── Navbar.jsx
│   │   ├── pages/
│   │   │   ├── Login.jsx
│   │   │   └── Register.jsx
│   │   ├── services/api.js
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── .github/workflows/ci.yml
└── README.md
```

## Requirements

- Node.js 20 or later
- npm
- PostgreSQL 14 or later

## Local setup

### 1. Create the database

Start PostgreSQL, then create the database:

```sql
CREATE DATABASE finance_tracker;
```

Apply the schema:

```bash
cd backend
psql -U postgres -d finance_tracker -f database.sql
```

Change the PostgreSQL username if your local setup uses a different account.

### 2. Configure and start the API

From the repository root:

```bash
cd backend
cp .env.example .env
```

Edit `backend/.env` with your local PostgreSQL credentials and a long, unique JWT secret. Never commit this file.

Install dependencies and start the API:

```bash
npm install
npm run dev
```

The API listens on `http://localhost:5000` by default. Check its health endpoint at [http://localhost:5000/health](http://localhost:5000/health).

### 3. Start the frontend

Open a second terminal at the repository root:

```bash
cd frontend
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173).

The frontend currently targets the local API at `http://localhost:5000/api`.

## API overview

| Method | Endpoint | Authentication | Purpose |
|---|---|---|---|
| GET | `/health` | No | API health check |
| POST | `/api/auth/register` | No | Create an account |
| POST | `/api/auth/login` | No | Sign in |
| GET | `/api/transactions` | Bearer token | List the signed-in user's transactions |
| GET | `/api/transactions/summary` | Bearer token | Retrieve totals and monthly/category summaries |
| POST | `/api/transactions` | Bearer token | Create a transaction |
| PUT | `/api/transactions/:id` | Bearer token | Update an owned transaction |
| DELETE | `/api/transactions/:id` | Bearer token | Delete an owned transaction |

## Validation and security notes

- Passwords are hashed with bcryptjs before storage.
- Protected API routes require a valid bearer token.
- SQL statements use parameterized values.
- Transaction reads and mutations are scoped to the authenticated user.
- Environment secrets are kept outside source control.

This is a portfolio/learning application, not a financial institution or production accounting system. Before deployment, add rate limiting, stronger input validation, security headers, HTTPS, robust migrations, automated API integration tests, backup procedures, and a production-grade secret-management strategy.

## Currency and data

The dashboard currently formats amounts as USD. The application does not currently provide multi-currency conversion. Users should enter amounts consistently in the same currency.

## Checks

The GitHub Actions workflow performs a frontend production build and JavaScript syntax checks for the backend. These automated checks do not replace a full local integration test with PostgreSQL.

## Roadmap

- Add automated API tests for authentication and transaction ownership.
- Add database migrations and seed data for development.
- Add configurable currency and date preferences.
- Add screenshot-based documentation after a verified local run.
- Add production deployment instructions only after deployment is tested.

---

Maintained by [Djelti Ilyes](https://github.com/User0Dmj).
