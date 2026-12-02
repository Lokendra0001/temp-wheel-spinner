# Kundali & Vastu spin wheel

    npm ci && npm run build && npm start

- Set `ADMIN_PASSWORD` (see `.env.local` locally); it protects `/edit`.
- Options and the spin record are saved in `data/`. Host on a server with a
  persistent disk and a single Node process, not on serverless (e.g. Vercel).
