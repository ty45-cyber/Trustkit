# TrustKit — Portable onchain reputation (EAS attestations)

**Live:** https://trustkit-omega.vercel.app/

TrustKit is a frontier-tech amplifier demo: it shows how an app can use **EAS (Ethereum Attestation Service)** to issue **verifiable, portable trust signals** for builders, delivered work and identity.

**The point (marketing/sales):** this is not "attestations plumbing" — it's trust and conversion. Fewer fake users, less manual review, portable reputation.

## What's inside
- `src/` — React + Vite landing page + interactive attestation demo widget
- `campaign/` — offer, outreach scripts, target list, X/LinkedIn posts
- `vercel.json` — Vercel deploy config

## Run locally
```bash
npm install
npm run dev
```

## Deploy to Vercel
1. Push this folder to GitHub.
2. Vercel → Add New Project → import repo (Framework: Vite).
3. Deploy.

## Productized offer (the gig)
**"Attestation integration for your app" — $350 fixed, 48h, 50% upfront.**
- 2 custom schemas (e.g. builder, delivery)
- Issue + verify + revoke flow
- Trust card UI
- Integrated into your app + docs/handoff

Stack: React/JS (+ Python/Node backend if needed, Rust for custom contracts when needed).
