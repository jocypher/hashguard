## 🗺 Roadmap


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
