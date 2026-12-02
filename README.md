# Kundali & Vastu spin wheel

Set in `.env.local` (and in the Vercel project settings):

- `DATABASE_URL`: Postgres connection string (Neon: use the pooled one)
- `ADMIN_PASSWORD`: protects `/edit`

Then:

    npm ci
    npm run db:setup
    npm run build && npm start
