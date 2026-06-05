```
⬡ H A S H G U A R D
```

**Cryptographic File Integrity Verification**

A production-grade full-stack application for hashing, storing, and verifying file integrity — built as a learning bridge between applied cryptography and blockchain fundamentals.

[![Node.js](https://img.shields.io/badge/Node.js-20+-339933?style=flat-square&logo=node.js&logoColor=white)](https://nodejs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.5-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://typescriptlang.org)
[![React](https://img.shields.io/badge/React-18-61DAFB?style=flat-square&logo=react&logoColor=black)](https://reactjs.org)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-15+-4169E1?style=flat-square&logo=postgresql&logoColor=white)](https://postgresql.org)
[![License](https://img.shields.io/badge/License-MIT-green?style=flat-square)](LICENSE)

[Features](#-features) · [Quick Start](#-quick-start) · [Architecture](#-architecture) · [API Reference](#-api-reference) · [Deployment](#-deployment) · [Roadmap](#-roadmap) · [Contributing](CONTRIBUTING.md)

</div>

---

## What Is HashGuard?

HashGuard is a file integrity verification system that uses **cryptographic hash functions** to generate tamper-evident fingerprints for any file. Upload a file, get its SHA-256, SHA-512, SHA-1, and MD5 hashes instantly. Come back later and verify — if even one byte has changed, HashGuard will catch it.

This project was built with a dual purpose: ship a genuinely useful security tool while deeply understanding the cryptographic primitives that power **blockchain technology**. Every feature maps directly to a blockchain concept (see [Blockchain Connection](#-blockchain-connection)).

---

## ✨ Features

### Core
- **Multi-algorithm hashing** — SHA-256, SHA-512, SHA-1, MD5 computed in parallel on upload
- **Integrity verification** — re-hash stored files on demand, detect any modification
- **Integrity seal** — a second-level SHA-256 that chains filename + size + content hash (mirrors a Merkle root)
- **Duplicate detection** — find files with identical SHA-256 hashes across different names
- **Timing-safe comparison** — uses `crypto.timingSafeEqual` to prevent timing-based attacks
- **Text hashing** — hash arbitrary strings with any algorithm, compare with avalanche effect visualiser

### Developer Experience
- Full TypeScript throughout — backend and frontend
- Feature-based folder structure — scales cleanly to new capabilities
- TypeORM with auto-sync in dev, migrations-ready for production
- Centralised error handling with operational vs programmer error distinction
- Winston structured logging — JSON in production, coloured console in dev
- Vite dev proxy — no CORS issues during local development

### Production Ready
- Helmet security headers
- CORS whitelisting
- PM2 process management with auto-restart
- Nginx reverse proxy with upload size limits
- Environment-based configuration (no secrets in code)
- Structured logs to disk (`logs/error.log`, `logs/combined.log`)

---

## 🔗 Blockchain Connection

HashGuard is intentionally designed to make blockchain concepts tangible. Every feature maps to something you will encounter in Bitcoin, Ethereum, or any other chain:

| HashGuard Feature | Blockchain Equivalent |
|---|---|
| SHA-256 hash of a file | Transaction ID / Block hash in Bitcoin |
| SHA-512 hash | Used in certificate authorities and TLS |
| Integrity Seal | Merkle root — binds multiple data points into one hash |
| Verify endpoint | Node validation — re-compute and compare |
| Avalanche effect (Compare page) | Why proof-of-work mining is computationally hard |
| Timing-safe compare | Constant-time signature verification in cryptographic protocols |
| Duplicate detection via hash | UTXO deduplication, content-addressed storage (IPFS) |
| `createdAt` + seal chain | Timestamping — like Bitcoin block timestamps |

> **Key insight:** A blockchain is fundamentally a chain of SHA-256 hashes. Each block contains the hash of the previous block. If you change any historical block, its hash changes, which breaks every subsequent block's stored "previous hash". HashGuard lets you experience this tamper-evidence directly — change a file, verify it, and see the mismatch.

---

## 🚀 Quick Start

### Prerequisites

- [Node.js 20+](https://nodejs.org)
- [PostgreSQL 15+](https://postgresql.org) running locally
- `psql` CLI access

### 1. Clone the repository

```bash
git clone https://github.com/YOUR_USERNAME/hashguard.git
cd hashguard
```

### 2. Create the database

```bash
psql -U postgres
```
```sql
CREATE USER hashguard_user WITH PASSWORD 'dev_password';
CREATE DATABASE hashguard_db OWNER hashguard_user;
GRANT ALL PRIVILEGES ON DATABASE hashguard_db TO hashguard_user;
\q
```

### 3. Configure the backend

```bash
cd backend
cp .env.example .env
```

Edit `.env` — at minimum set `DB_PASSWORD=dev_password` (or whatever you used above). In development mode TypeORM auto-syncs the schema on startup so no migrations are needed.

### 4. Start the backend

```bash
npm install
npm run dev
# API running at http://localhost:5000
# Test: curl http://localhost:5000/api/v1/health
```

### 5. Start the frontend

```bash
cd ../frontend
npm install
npm run dev
# UI running at http://localhost:5173
```

Open [http://localhost:5173](http://localhost:5173) — the Vite dev server proxies all `/api/*` requests to the backend automatically.

---

## 🏗 Architecture

### Folder Structure

```
hashguard/
│
├── backend/
│   └── src/
│       ├── app/
│       │   ├── core/                   # Cross-cutting concerns
│       │   │   ├── config.ts           # All env vars in one typed object
│       │   │   ├── server.ts           # Express app factory
│       │   │   ├── logger.ts           # Winston (JSON prod / pretty dev)
│       │   │   └── errorHandler.ts     # Global error middleware + AppError class
│       │   │
│       │   └── v1/
│       │       ├── router.ts           # Mounts all feature routers under /api/v1
│       │       └── features/
│       │           ├── files/          # Upload, list, verify, delete, duplicates
│       │           │   ├── files.controller.ts
│       │           │   ├── files.service.ts   ← hashing logic lives here
│       │           │   ├── files.routes.ts    ← multer middleware configured here
│       │           │   └── files.dto.ts       ← request/response shapes
│       │           ├── hashes/         # Hash text strings, compare hashes
│       │           └── health/         # Liveness + DB connectivity check
│       │
│       └── db/
│           ├── data-source.ts          # TypeORM DataSource (single source of truth)
│           ├── entities/
│           │   └── FileRecord.ts       # The only entity — all hash columns here
│           └── migrations/             # Empty now; ready for production migrations
│
├── frontend/
│   └── src/
│       ├── app/
│       │   ├── App.tsx                 # Root component + React Router setup
│       │   └── main.tsx                # ReactDOM.createRoot entry point
│       │
│       ├── features/                   # One folder per page / major feature
│       │   ├── upload/                 # Drag-and-drop upload + hash display
│       │   ├── history/                # File list + inline verify + delete
│       │   └── compare/                # Two-input avalanche effect visualiser
│       │
│       ├── hooks/
│       │   └── useFileRecords.ts       # Reusable data hook (load, remove, reload)
│       │
│       ├── lib/
│       │   ├── api.ts                  # Axios client — all API calls in one place
│       │   └── utils.ts                # formatBytes, truncateHash, diffHexStrings…
│       │
│       ├── types/
│       │   └── index.ts                # Shared TypeScript interfaces
│       │
│       └── styles/
│           └── globals.css             # CSS custom properties (design tokens)
│
└── deploy/
    ├── DEPLOY.md                       # Step-by-step DigitalOcean SSH deployment
    ├── nginx.conf                      # Nginx reverse proxy + static file serving
    └── ecosystem.config.js             # PM2 process manager configuration
```

### Request Lifecycle

```
Browser → Nginx (port 80/443)
           ├── /api/*  → proxy → Node/Express (port 5000)
           │              ├── Helmet + CORS middleware
           │              ├── Morgan HTTP logging
           │              ├── Route handler → Service → TypeORM → PostgreSQL
           │              └── Global error handler → JSON error response
           └── /*      → serve React build (index.html for SPA routing)
```

### Database Schema

```sql
-- file_records
id              UUID PRIMARY KEY
original_name   VARCHAR
mime_type       VARCHAR
file_size       BIGINT
stored_path     VARCHAR          -- absolute path to uploaded file on disk
sha256_hash     VARCHAR(64)      -- indexed for duplicate detection
sha512_hash     VARCHAR(128)
sha1_hash       VARCHAR(40)
md5_hash        VARCHAR(32)
integrity_seal  VARCHAR(64)      -- sha256(name:size:sha256_hash)
tags            TEXT[]           -- postgres array, extensible
notes           TEXT             -- nullable freeform notes
created_at      TIMESTAMPTZ
updated_at      TIMESTAMPTZ
```

---

## 📡 API Reference

All endpoints are prefixed with `/api/v1`.

### Health

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/health` | Returns service status and DB connectivity |

```json
// GET /api/v1/health
{
  "status": "ok",
  "timestamp": "2024-07-10T14:00:00.000Z",
  "services": { "database": "connected", "api": "online" },
  "version": "1.0.0"
}
```

### Files

| Method | Path | Description |
|--------|------|-------------|
| `POST` | `/files` | Upload a file (multipart/form-data, field: `file`) |
| `GET` | `/files` | List all file records (newest first) |
| `GET` | `/files/:id` | Get a single file record |
| `GET` | `/files/:id/verify` | Re-hash stored file and compare against record |
| `DELETE` | `/files/:id` | Delete record and physical file from disk |
| `GET` | `/files/duplicates?hash=` | Find records with matching SHA-256 hash |

**Upload response:**
```json
{
  "status": "success",
  "data": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "originalName": "document.pdf",
    "mimeType": "application/pdf",
    "fileSize": 204800,
    "hashes": {
      "md5": "d41d8cd98f00b204e9800998ecf8427e",
      "sha1": "da39a3ee5e6b4b0d3255bfef95601890afd80709",
      "sha256": "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
      "sha512": "cf83e1357eefb8bdf1542850d66d8007d620e4050b5715dc83f4a921d36ce9ce47d0d13c5d85f2b0ff8318d2877eec2f63b931bd47417a81a538327af927da3e"
    },
    "integritySeal": "a665a45920422f9d417e4867efdc4fb8a04a1f3fff1fa07e998e86f7f7a27ae3",
    "createdAt": "2024-07-10T14:00:00.000Z"
  }
}
```

**Verify response:**
```json
{
  "status": "success",
  "data": {
    "recordId": "550e8400-e29b-41d4-a716-446655440000",
    "originalName": "document.pdf",
    "isIntact": true,
    "storedHash": "e3b0c44298fc1c149afbf4c8996fb924...",
    "computedHash": "e3b0c44298fc1c149afbf4c8996fb924...",
    "verifiedAt": "2024-07-10T15:30:00.000Z"
  }
}
```

### Hashes

| Method | Path | Description |
|--------|------|-------------|
| `POST` | `/hashes/text` | Hash a string. Body: `{ text, algorithm? }` |
| `POST` | `/hashes/compare` | Compare two hashes. Body: `{ hash1, hash2 }` |

**Hash text (all algorithms):**
```json
// POST /api/v1/hashes/text  { "text": "hello" }
{
  "status": "success",
  "data": {
    "input": "hello",
    "hashes": {
      "md5": "5d41402abc4b2a76b9719d911017c592",
      "sha1": "aaf4c61ddcc5e8a2dabede0f3b482cd9aea9434d",
      "sha256": "2cf24dba5fb0a30e26e83b2ac5b9e29e1b161e5c1fa7425e73043362938b9824",
      "sha512": "9b71d224bd62f3785d96d46ad3ea3d73319bfbc2890caadae2dff72519673ca72323c3d99ba5c11d7c7acc6e14b8c5da0c4663475c2e5c3adef46f73bcdec043"
    }
  }
}
```

---

## 🖥 Deployment

Full instructions are in [`deploy/DEPLOY.md`](deploy/DEPLOY.md). Summary:

### Server requirements
- Ubuntu 22.04 LTS
- 1GB RAM minimum (2GB recommended for builds)
- Node.js 20, PostgreSQL 15, Nginx, PM2

### Deploy in 5 steps

```bash
# 1. Provision a DigitalOcean droplet (Ubuntu 22.04)
# 2. SSH in and install dependencies (Node, Postgres, Nginx, PM2)
# 3. Transfer code via rsync
# 4. Build backend (tsc) and frontend (vite build)
# 5. Start with PM2, configure Nginx, optionally add HTTPS via Certbot
```

See [`deploy/DEPLOY.md`](deploy/DEPLOY.md) for every command, verbatim.

### Re-deploying after changes

```bash
# From your local machine
rsync -avz --exclude node_modules --exclude dist --exclude .env \
  ./backend/ deploy@YOUR_IP:/var/www/hashguard/backend/

# On the server
cd /var/www/hashguard/backend && npm run build && pm2 restart hashguard-api
```

---

## 🗺 Roadmap

See [CONTRIBUTING.md](CONTRIBUTING.md) for full detail on each item and how to pick one up.

### v1.1 — Hardening
- [ ] JWT authentication — protect all write endpoints
- [ ] Rate limiting — `express-rate-limit` on upload and hash endpoints
- [ ] Database migrations — replace `synchronize: true` in production
- [ ] Input validation — `zod` schemas on all request bodies
- [ ] File type validation — reject executables, validate MIME vs extension

### v1.2 — Features
- [ ] HMAC support — keyed hashing, message authentication codes
- [ ] Hash history per file — track re-verification results over time
- [ ] Tags & search — filter records by tag or filename
- [ ] Bulk upload — hash multiple files in one request
- [ ] Export — download integrity report as JSON or PDF

### v1.3 — Observability
- [ ] Prometheus metrics endpoint — upload counts, verify latency, error rates
- [ ] Grafana dashboard template
- [ ] Sentry error tracking integration
- [ ] Automated daily integrity sweeps — re-hash all stored files, alert on failures

### v2.0 — Advanced Cryptography
- [ ] Digital signatures — sign file hashes with an RSA/ECDSA key pair
- [ ] Certificate chain — issue signed certificates for verified files
- [ ] Merkle tree visualiser — build a tree from multiple file hashes, show the root
- [ ] Blockchain anchoring — publish integrity seals to Ethereum or Bitcoin (OP_RETURN)
- [ ] IPFS integration — store files on IPFS, use content hash as the address

---

## 🛠 Environment Variables

| Variable | Default | Description |
|---|---|---|
| `NODE_ENV` | `development` | `development` or `production` |
| `PORT` | `5000` | Express server port |
| `DB_HOST` | `localhost` | PostgreSQL host |
| `DB_PORT` | `5432` | PostgreSQL port |
| `DB_NAME` | `hashguard_db` | Database name |
| `DB_USER` | `hashguard_user` | Database user |
| `DB_PASSWORD` | *(required)* | Database password |
| `CORS_ORIGINS` | `http://localhost:5173` | Comma-separated allowed origins |
| `UPLOAD_DIR` | `uploads` | Directory for stored files (absolute or relative) |
| `MAX_FILE_SIZE_MB` | `50` | Maximum upload size in megabytes |

---

## 🧪 Testing (Planned)

Testing infrastructure is scoped for v1.1. The planned stack:

- **Backend** — [Vitest](https://vitest.dev) + [Supertest](https://github.com/ladjs/supertest) for route integration tests
- **Frontend** — [Vitest](https://vitest.dev) + [React Testing Library](https://testing-library.com) for component tests
- **E2E** — [Playwright](https://playwright.dev) for critical upload → verify flow

Until then, manual testing via the included API examples above or a tool like [Hoppscotch](https://hoppscotch.io) is recommended.

---

## 🔐 Security Considerations

- **Stored files** are kept on the server filesystem. In production, migrate to object storage (S3, DigitalOcean Spaces) with pre-signed URLs.
- **MD5 and SHA-1** are included for educational comparison only. They are cryptographically broken — do not use them for security-sensitive verification.
- **File type validation** is not yet enforced beyond MIME type from the client. A malicious user could upload executables. Planned for v1.1.
- **No authentication** in v1.0. All endpoints are publicly accessible. Add JWT middleware before exposing to the internet.
- **Timing-safe comparison** is used for hash comparison (`crypto.timingSafeEqual`) to prevent timing side-channel attacks.

---

## 📄 License

MIT — see [LICENSE](LICENSE) for details. Free to use, modify, and distribute.

---

## 🙏 Acknowledgements

Built as a learning project exploring the intersection of applied cryptography, full-stack engineering, and blockchain fundamentals. The code is intentionally annotated to explain the "why" behind every cryptographic decision.

Inspired by tools like [sha256sum](https://linux.die.net/man/1/sha256sum), [VirusTotal](https://www.virustotal.com), and the file integrity checking modules in blockchain clients like `go-ethereum`.
