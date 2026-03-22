# Convex Backend

This folder contains the schema and function domains for the Cinescope MVP:

- users
- profiles
- projects
- bookmarks
- learn
- trends
- ai

## Setup

```bash
cp .env.example .env.local
npx convex dev
```

## Required env vars

- `CLERK_JWT_ISSUER_DOMAIN`
- `GEMINI_API_KEY`
- `ADMIN_EMAILS` or `ADMIN_USER_IDS`
