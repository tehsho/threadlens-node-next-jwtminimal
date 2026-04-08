# ThreadLens

ThreadLens is a prototype search application for large volumes of social-style messages and threaded discussions.

It supports:

- JWT login
- PostgreSQL full-text search
- pgvector semantic search
- hybrid search
- paging
- split backend + frontend architecture

## Architecture

### Backend
- Node.js
- Express
- TypeScript
- PostgreSQL
- pgvector
- JWT authentication

Responsibilities:
- authentication
- protected API endpoints
- search endpoints
- PostgreSQL access
- hybrid/full-text/vector search logic

### Frontend
- Next.js 14
- React
- TypeScript
- Tailwind CSS

Responsibilities:
- login page
- protected search page
- calling backend APIs
- displaying paged search results

## Search model

The application supports three search modes:

### 1. Messages
Search only individual messages.

Use when you want:
- a specific reply
- a precise message
- exact evidence

### 2. Threads
Search only aggregated thread documents.

Use when you want:
- discussion-level context
- a full conversation
- question + answer + correction together

### 3. Hybrid
Search both messages and thread documents.

Use when you want:
- the best overall relevant results
- exact matches plus semantic matches
- message-level precision and thread-level context

## PostgreSQL schema

The core schema contains:
- `messages`
- `thread_documents`

Both tables include:
- text content
- `search_vector` for PostgreSQL full-text search
- `embedding vector(...)` for pgvector similarity search

A separate `users` table is used only for login/JWT auth.

The original search schema stays intact. Auth is added as a minimal extension.

## JWT authentication

Flow:
1. user signs in on the frontend
2. backend validates credentials against `users`
3. backend returns a JWT
4. frontend stores token in `localStorage`
5. protected routes call backend with:

```http
Authorization: Bearer <token>
```

Protected API endpoints include:
- `/api/auth/me`
- `/api/search/hybrid`
- `/api/search/messages`
- `/api/search/threads`

## Search endpoints

### Auth
- `POST /api/auth/login`
- `GET /api/auth/me`

### Search
- `GET /api/search/hybrid`
- `GET /api/search/messages`
- `GET /api/search/threads`

### Other read-only resources
- `GET /api/messages`
- `GET /api/threads`

## Paging

Search supports:
- `limit`
- `page`

The backend calculates:

```ts
offset = (page - 1) * limit
```

The frontend supports:
- page size selection
- Previous / Next buttons

## Query embedding

The search UI contains an optional **Query embedding** field.

This is the numeric vector form of the search request.

Example:

```text
[0.11,0.20,0.30,0.39]
```

It is used for:
- semantic search
- hybrid search

If no query embedding is provided:
- full-text search still works
- hybrid can fall back to text-only logic

For a real production version, embeddings would usually be generated automatically in the backend rather than entered manually.

## Project structure

```text
threadlens/
  backend/
    src/
      config/
      controllers/
      middleware/
      routes/
      services/
      utils/
    package.json

  frontend/
    src/
      app/
      components/
      lib/
    package.json

  sql/
    schema.sql
    seed.sql
```

## Backend setup

### 1. Install dependencies

```bash
cd backend
npm install
```

### 2. Create `.env`

```env
PORT=4000
DATABASE_URL=postgres://postgres:Pr0grammer2026%21@localhost:5432/ContextTrace
JWT_SECRET=threadlens_super_secret_jwt_key_2026
JWT_EXPIRES_IN=8h
FRONTEND_URL=http://localhost:3000
NODE_ENV=development
```

### 3. Run SQL scripts

```bash
psql -U postgres -d ContextTrace -f ../sql/schema.sql
psql -U postgres -d ContextTrace -f ../sql/seed.sql
```

### 4. Start backend

```bash
npm run dev
```

Backend default URL:
- `http://localhost:4000`
- Swagger: `http://localhost:4000/api-docs`

## Frontend setup

### 1. Install dependencies

```bash
cd frontend
npm install
```

### 2. Create `.env.local`

```env
NEXT_PUBLIC_API_URL=http://localhost:4000/api
```

### 3. Start frontend

```bash
npm run dev
```

Frontend default URL:
- `http://localhost:3000`

## Demo login

Use the seeded demo account:
- **Email:** `demo@threadlens.local`
- **Password:** `Passw0rd!`

## Unit tests

The simplest backend unit tests are for pure helper logic, not Express routes first.

Recommended first test targets:
- `normalizeVector`
- `parseLimit`
- `parsePage`

These are good because they:
- do not require a database
- are easy to run
- validate important search input logic

### Suggested test stack
- **Vitest**

### Install

```bash
cd backend
npm install -D vitest
```

### Example test scripts in `backend/package.json`

```json
{
  "scripts": {
    "dev": "tsx watch src/server.ts",
    "test": "vitest run",
    "test:watch": "vitest"
  }
}
```

### Example unit test file

Create:
- `backend/src/utils/search.utils.test.ts`

Example:

```ts
import { describe, expect, it } from 'vitest';
import { normalizeVector, parseLimit, parsePage } from './search.utils';

describe('search utils', () => {
  it('wraps vector values in brackets', () => {
    expect(normalizeVector('0.11,0.20,0.30,0.39'))
      .toBe('[0.11,0.20,0.30,0.39]');
  });

  it('parses limit safely', () => {
    expect(parseLimit('10', 10)).toBe(10);
    expect(parseLimit('500', 10)).toBe(100);
  });

  it('parses page safely', () => {
    expect(parsePage('3', 1)).toBe(3);
    expect(parsePage('-1', 1)).toBe(1);
  });
});
```

### Run tests

```bash
npm test
```

## Development notes

### Tailwind
If VS Code shows:

```text
Unknown at rule @tailwind
```

this is often only an editor warning.

Install the **Tailwind CSS IntelliSense** extension or add:

```json
{
  "css.lint.unknownAtRules": "ignore"
}
```

to `.vscode/settings.json`.

### pgvector
If your schema uses demo vectors such as:

```sql
embedding vector(4)
```

then search embeddings must match the same dimension.

### Vector format
Use bracketed vector syntax:

```text
[0.11,0.20,0.30,0.39]
```

The backend may also normalize plain comma-separated values.

## Current prototype scope

This version is intentionally simple:
- read-only threads/messages
- JWT login
- protected search
- full-text, semantic, and hybrid search
- paging
- minimal unit tests

Not included yet:
- automatic embedding generation
- role-based authorization
- write workflows for messages/threads
- advanced reranking
- background jobs

## Summary

ThreadLens is a practical prototype for message/thread search with:
- split backend/frontend architecture
- PostgreSQL + pgvector
- JWT authentication
- hybrid retrieval
- simple unit testing
- a clean path for future expansion
