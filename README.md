# ⬡ HashGuard

**File Integrity Verification using Cryptographic Hash Functions**

A full-stack learning project built to understand hash functions, file integrity, and the core cryptographic primitives that underpin blockchain technology.

---

## What You'll Learn

| Concept | Where it appears |
|---|---|
| SHA-256, SHA-512, SHA-1, MD5 | `files.service.ts` — hashing every uploaded file |
| Avalanche effect | `/compare` page — change one char, see the whole hash change |
| Integrity seals / Merkle roots | `integritySeal` — chaining filename + size + hash |
| Tamper detection | `/history` Verify button — re-hash and compare |
| Timing-safe comparison | `hashes.service.ts` — `crypto.timingSafeEqual` |

---

## Tech Stack

**Backend** — Node.js + TypeScript + Express + TypeORM + PostgreSQL  
**Frontend** — React + TypeScript + Vite + CSS Modules  
**Deploy** — DigitalOcean Droplet + Nginx + PM2

---

## Project Structure

```
hashguard/
├── backend/
│   └── src/
│       ├── app/
│       │   ├── core/          # server, logger, config, error handler
│       │   └── v1/
│       │       └── features/  # files, hashes, health
│       └── db/
│           ├── entities/      # TypeORM FileRecord entity
│           └── migrations/
├── frontend/
│   └── src/
│       ├── app/               # App.tsx, main.tsx
│       ├── features/          # upload, history, compare pages
│       ├── hooks/             # useFileRecords
│       ├── lib/               # api client, utils
│       ├── styles/            # global CSS variables
│       └── types/             # shared TypeScript types
└── deploy/
    ├── DEPLOY.md              # step-by-step DigitalOcean guide
    ├── nginx.conf             # Nginx site config
    └── ecosystem.config.js   # PM2 process manager config
```

---

## Local Development

### Prerequisites
- Node.js 20+
- PostgreSQL running locally
- `psql` access

### 1. Database setup
```bash
psql -U postgres
CREATE USER hashguard_user WITH PASSWORD 'dev_password';
CREATE DATABASE hashguard_db OWNER hashguard_user;
\q
```

### 2. Backend
```bash
cd backend
cp .env.example .env
# Edit .env — set DB_PASSWORD=dev_password (or whatever you set above)

npm install
npm run dev
# API runs on http://localhost:5000
# TypeORM auto-syncs the schema in dev mode
```

### 3. Frontend
```bash
cd frontend
npm install
npm run dev
# UI runs on http://localhost:5173
# Vite proxies /api/* → localhost:5000
```

---

## API Reference

| Method | Path | Description |
|---|---|---|
| `GET` | `/api/v1/health` | Service health check |
| `POST` | `/api/v1/files` | Upload file, get all hashes back |
| `GET` | `/api/v1/files` | List all file records |
| `GET` | `/api/v1/files/:id` | Get single file record |
| `GET` | `/api/v1/files/:id/verify` | Re-hash file and check integrity |
| `DELETE` | `/api/v1/files/:id` | Delete record + physical file |
| `GET` | `/api/v1/files/duplicates?hash=` | Find files with same SHA-256 |
| `POST` | `/api/v1/hashes/text` | Hash a text string |
| `POST` | `/api/v1/hashes/compare` | Compare two hashes (timing-safe) |

---

## Deployment

See [`deploy/DEPLOY.md`](deploy/DEPLOY.md) for the full step-by-step guide to deploying on a DigitalOcean droplet with Nginx + PM2.

---

## Blockchain Connection

This project deliberately mirrors blockchain concepts:

- **SHA-256 hash = transaction ID** — deterministic, unique, irreversible
- **Integrity seal = Merkle root** — chains multiple pieces of data into one hash
- **Verify endpoint = block validation** — re-compute and compare
- **Avalanche effect** — visible in the Compare page; this is why proof-of-work mining is hard
- **Timing-safe compare** — the same reason Bitcoin uses constant-time signature verification
