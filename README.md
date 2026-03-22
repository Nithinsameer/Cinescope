# Cinescope MVP

Cinescope is a mobile-first platform for filmmakers to build verified profiles, discover collaborators, post projects, and access curated learning resources.

This repository now follows the MVP architecture:

- `mobile/`: Expo + React Native + TypeScript + Expo Router + NativeWind
- `convex/`: Convex schema and backend functions
- `legacy/`: previous web/FastAPI implementation kept as read-only reference
- `output/playwright/`: UI baseline screenshots captured from legacy frontend

## Stack

- Frontend: Expo, React Native, TypeScript, Expo Router, NativeWind
- Auth: Clerk Expo + Google Sign-In
- Data/backend: Convex (queries/mutations/actions/storage)
- Validation: Zod + React Hook Form
- Media: expo-image + expo-image-picker
- Monitoring: Sentry
- AI helper: Gemini (constrained Learn helper)

## Quick Start

### 1) Mobile app

```bash
cd mobile
cp .env.example .env
npm install
npm run start
```

### 2) Convex backend

```bash
# from repo root
npx convex dev
```

Create and configure required env vars before running production features.

## Environment Variables

### Mobile (`mobile/.env`)

- `EXPO_PUBLIC_CONVEX_URL`
- `EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY`
- `EXPO_PUBLIC_SENTRY_DSN` (optional for local)
- `EXPO_PUBLIC_POSTHOG_KEY` (optional)

### Convex / server (`convex/.env.local`)

- `CLERK_JWT_ISSUER_DOMAIN`
- `GEMINI_API_KEY`
- `ADMIN_EMAILS` or `ADMIN_USER_IDS`

## MVP Navigation

- Auth: `/(auth)/sign-in`, `/(auth)/onboarding`
- Tabs: `/(tabs)/home`, `discover`, `projects`, `learn`, `profile`
- Nested: `creators/[id]`, `projects/[id]`, `projects/create`, `projects/[id]/applicants`, `learn/[department]`, `profile/edit`, saved screens, and `admin/*`

## Implementation Status

This branch provides full MVP scaffolding and domain implementation structure. Some integrations require local credentials and Convex codegen/runtime setup to run end-to-end.
