# /urbex/ — Urban Exploration Image Board

An anonymous, no-login image board for urban exploration photos. Think 4chan, but for documenting abandoned places — no accounts, no tracking, just upload a photo, tag the location, done.

## Why no login?

Because urbex culture is about leaving no trace. Accounts create history, history creates targets. Anyone can post; nobody is tracked (uploads are rate-limited per IP only in-memory, nothing is stored).

## Stack

- [Astro 7](https://astro.build) with the Node standalone adapter (SSR)
- [sharp](https://sharp.pixelplumbing.com) re-encodes every upload to WebP — this **strips EXIF/GPS metadata** so posters don't leak their real location
- Flat-file JSON storage (`data/posts.json`), no database

## Features

- Anonymous board with auto-numbered posts (`No.0001`)
- Upload form with drag & drop
- Image re-encoding + EXIF strip on upload
- 8 MB upload limit, image-only validation
- Per-IP rate limit (1 upload / 10s)
- Path-traversal-guarded image serving with immutable cache headers
- Dark terminal/CRT aesthetic

## Run locally

```bash
npm install
npm run dev        # http://localhost:4321
```

## Build & deploy

```bash
npm run build
node dist/server/entry.mjs   # standalone Node server
```

Any Node host works (VPS, Fly.io, Railway...). The only state lives in `data/`.

## Ethics

This tool encourages responsible urbex: *no dejes huella · toma solo fotos · no te metes donde no debes*. Explore legally, don't trespass, don't break in.

## Roadmap (ideas welcome)

- Delete codes (posted once on upload, lets authors remove their post without an account)
- Location search/filter
- Pagination
- Optional per-board threads