# Cinescope - PRD

## Problem Statement
Build a Craigslist-style platform for amateur filmmakers with three core components: (1) Filmmaker marketplace for posting skills and finding talent, (2) Equipment Information Hub with articles and AI chatbot, (3) Movie Trend Analysis panel using TMDB data.

## Architecture
- **Frontend**: React 19 + Tailwind CSS + shadcn/ui + Framer Motion
- **Backend**: FastAPI (Python) + Motor (async MongoDB)
- **Database**: MongoDB (test_database)
- **Auth**: Emergent Google OAuth
- **AI**: Gemini 3 Flash via emergentintegrations (equipment chatbot)
- **Data**: TMDB API (movie trends, revenue, genres)

## User Personas
1. **Aspiring Filmmaker** - Wants to showcase skills and find collaborators
2. **Project Creator** - Looking to hire indie crew for short films
3. **Gear Enthusiast** - Researching equipment for their budget

## Core Requirements
- Marketplace: Post skills (offering) / Post requirements (seeking)
- Portfolio verification via external links (YouTube, Vimeo, etc.)
- Contact request system (privacy-first, approval-based)
- Equipment hub with curated articles and AI chatbot advisor
- Movie trend analysis with real TMDB data
- Dark cinematic theme with light mode toggle
- Google OAuth authentication

## What's Been Implemented (2026-03-16)
### Backend (18 endpoints):
- Auth: session exchange, /me, logout (Emergent Google OAuth)
- Users: profile get/update, skills list
- Posts: CRUD with filtering (type, skill, search)
- Contact Requests: create, received, sent, approve/deny with email reveal
- Equipment Hub: categories with counts, articles (10 seeded)
- AI Chatbot: Gemini 3 Flash chat with history persistence
- Trends: TMDB trending movies, genre stats, movie details
- Stats: platform statistics

### Frontend (10 pages):
- Landing Page (cinematic hero, features, CTA)
- Dashboard (stats, recent posts, trending movies)
- Marketplace (filterable post grid)
- Create Post (form with skill selection)
- Profile (view/edit, portfolio links, contact request)
- Equipment Hub (category filtering, article detail modal)
- CineBot (AI chatbot with conversation history)
- Trends (TMDB movies, genre chart, movie details)
- Contact Requests (received/sent tabs, approve/deny)
- Auth Callback (OAuth session exchange)

### Design:
- Dark cinematic theme (#0a0a0a) with amber accents (#F59E0B)
- DM Serif Display + Manrope + JetBrains Mono fonts
- Glass-morphism header, film grain overlay
- Responsive, mobile-friendly
- Light/dark mode toggle

## Prioritized Backlog
### P0 (Next):
- In-app messaging between approved contacts
- Email notifications for contact requests

### P1:
- Post editing and updating
- Search/filter on Equipment Hub articles
- User reviews/ratings

### P2:
- Secure messaging system
- Advanced trend analytics (box office predictions)
- User onboarding flow
- Admin panel for content moderation
- Image/video upload for portfolios
