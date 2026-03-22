# Cinescope MVP Spec

## 1. Product Definition

**Cinescope** is a mobile app for filmmakers and crew to build verified profiles, discover local collaborators, post and apply to projects, and access curated department-wise learning resources.

### Core MVP loop
Project owner posts a need -> relevant crew is discovered -> crew applies -> owner shortlists.

### Primary audience
- student filmmakers
- indie filmmakers
- short-film creators
- local crew members

### Explicitly out of scope
- payments
- contracts / escrow
- in-app chat
- public ratings/reviews
- social feed
- full marketplace monetization flows
- script analysis
- advanced AI assistant
- equipment marketplace
- full trend dashboards

---

## 2. Platform and Stack

## Frontend
- React Native
- Expo
- TypeScript
- Expo Router
- NativeWind
- React Hook Form
- Zod

## Backend / Data
- Convex for database, backend functions, realtime queries, and file storage
- Convex HTTP actions / actions where needed
- Convex indexes for search/filter support

## Auth
### Recommended production-safe path
- Clerk for auth/session management
- Google sign-in enabled in Clerk
- Convex + Clerk integration for backend auth

### Alternative leaner path
- Google sign-in directly in Expo
- Convex Auth for user auth
- Not recommended as primary path for MVP because Convex Auth is still documented as beta

## Media / Files
- Convex File Storage for avatars
- Portfolio media in MVP should be link-based (YouTube / Vimeo / Instagram / website), not large direct uploads

## AI
- OpenAI API or Gemini API
- only one constrained helper endpoint in Learn tab

## Observability
- Sentry
- PostHog or Firebase Analytics

## Optional external data
- TMDB for later trend automation
- manual/admin-curated trend card for MVP

---

## 3. Why this stack

Expo provides the React Native framework, standard native modules, and file-based routing via Expo Router. Expo also documents that some auth providers require custom native code and therefore need a development build rather than Expo Go. citeturn540363search5turn587920search2turn432270search17

Convex is a good fit for this MVP because it combines the database, backend functions, and client libraries, and its React Native quickstart is built around Expo. Convex also provides file storage and live-updating queries, which are useful for profiles, projects, and bookmarks. citeturn540363search2turn540363search6turn587920search0turn587920search16

For auth, the most stable path is Clerk + Google sign-in + Convex integration. Convex’s own auth docs recommend third-party auth platforms for the most comprehensive auth solutions, and Convex has a first-party Clerk integration. Convex Auth does support React Native and OAuth, but its docs currently label it beta. citeturn432270search12turn432270search1turn540363search3

Expo’s current Google auth guidance points to `@react-native-google-signin/google-signin`, and Expo’s AuthSession docs note that where a provider-specific library exists, Expo recommends using it. citeturn432270search2turn432270search10

NativeWind works with Expo and is a reasonable styling choice for a fast MVP. Expo has first-class TypeScript support, and Expo ImagePicker / Expo Image are straightforward additions for avatar flows and performant image rendering. citeturn587920search5turn587920search17turn587920search18turn587920search3turn587920search11

---

## 4. App Structure

### Bottom tabs
1. Home
2. Discover
3. Projects
4. Learn
5. Profile

### High-level navigation
- Auth stack
  - Splash
  - Sign In
  - Onboarding
- Main tabs
  - Home
  - Discover
  - Projects
  - Learn
  - Profile
- Nested screens
  - Creator detail
  - Project detail
  - Create project
  - Applicants
  - Department detail
  - Edit profile
  - Saved profiles
  - Saved projects
- Admin (role-gated)
  - Verify profiles
  - Manage learning resources
  - Manage trend card

---

## 5. MVP Features by Tab

## Home
### Sections
- global search bar
- featured verified creators
- recent projects
- quick links to departments
- one small trend card

### Requirements
- search should route to creators or projects
- featured creators should prefer verified profiles
- recent projects should show open items only
- department shortcuts should deep-link into Discover or Learn
- trend card is a single lightweight module, not a dashboard

## Discover
### Features
- browse creators
- filter by:
  - role
  - city
  - language
  - experience
- open creator detail page
- save creator

### Creator profile fields
- full name
- avatar
- headline
- short bio
- city
- languages
- primary role(s)
- skills
- years of experience or experience bucket
- portfolio links
- availability
- verified badge

## Projects
### Features
- browse projects
- filter by role needed, city, project type, and status
- create project
- open project detail
- apply to project
- shortlist applicants

### Project fields
- title
- description
- city
- project type
- genre
- roles needed
- optional budget range
- optional start/end dates
- contact preference
- status (`open`, `closed`)

### Application fields
- role applied for
- short intro message
- applicant profile reference
- status (`applied`, `shortlisted`, `rejected`)

## Learn
### Department pages
- direction
- cinematography
- editing
- writing
- acting
- music production
- sound design
- production

### Each department page contains
- short overview
- curated articles
- curated YouTube videos/channels
- curated external websites/resources

### AI helper
Only these use cases are allowed:
- suggest roles needed for a short film
- generate a pre-production checklist
- suggest a starter learning path by department
- draft a short project description

The AI helper is constrained, short-form, and not an open chat system.

## Profile
### Features
- view own profile
- edit profile
- upload / update avatar
- add portfolio links
- view saved profiles
- view saved projects
- sign out

---

## 6. User Roles

## Crew Member
Can:
- create/edit profile
- browse creators
- browse projects
- apply to projects
- save creators/projects

## Project Owner
Can:
- create/edit profile
- create/manage projects
- browse creators
- review applicants
- shortlist applicants
- save creators

## Admin
Can:
- verify/unverify profiles
- remove spam profiles/projects
- manage learning resources
- update trend card content

---

## 7. Core User Flows

## Flow A: Crew member
1. Sign in with Google
2. Complete onboarding
3. Create profile
4. Add roles, city, languages, skills, portfolio links
5. Browse projects
6. Apply to project
7. Save creators or projects

## Flow B: Project owner
1. Sign in with Google
2. Complete onboarding
3. Create profile
4. Create project
5. Browse creators
6. Save creators
7. Review applications
8. Shortlist applicants

## Flow C: Learner / explorer
1. Sign in
2. Browse Learn by department
3. Open curated resources
4. Use AI helper
5. Save projects/profiles found through exploration

---

## 8. Data Model

## `users`
- `_id`
- `clerkUserId`
- `name`
- `email`
- `imageUrl`
- `userType` (`crew`, `projectOwner`, `both`, `admin`)
- `city`
- `languages`
- `primaryRole`
- `experienceLevel`
- `isOnboarded`
- `createdAt`

## `profiles`
- `_id`
- `userId`
- `headline`
- `bio`
- `roles`
- `skills`
- `city`
- `languages`
- `yearsExperience`
- `availabilityStatus`
- `portfolioLinks`
- `avatarStorageId`
- `isVerified`
- `featuredRank`
- `createdAt`
- `updatedAt`

## `projects`
- `_id`
- `ownerUserId`
- `title`
- `description`
- `city`
- `projectType`
- `genre`
- `rolesNeeded`
- `budgetMin`
- `budgetMax`
- `startDate`
- `endDate`
- `contactPreference`
- `status`
- `createdAt`
- `updatedAt`

## `projectApplications`
- `_id`
- `projectId`
- `applicantUserId`
- `roleAppliedFor`
- `message`
- `status`
- `createdAt`
- `updatedAt`

## `bookmarks`
- `_id`
- `userId`
- `entityType` (`profile`, `project`)
- `entityId`
- `createdAt`

## `departments`
- `_id`
- `slug`
- `name`
- `description`
- `order`

## `learningResources`
- `_id`
- `departmentSlug`
- `title`
- `type` (`article`, `youtube`, `website`)
- `url`
- `sourceName`
- `description`
- `sortOrder`
- `isPublished`

## `trendCards`
- `_id`
- `title`
- `subtitle`
- `metricLabel`
- `metricValue`
- `sourceLabel`
- `region`
- `updatedAt`
- `isActive`

---

## 9. Search and Matching Logic

MVP matching is rule-based only.

### Ranking inputs
- exact role match
- same city match
- language overlap
- experience fit
- verified badge boost
- featured rank boost

No ML or behavioral recommendation system in MVP.

---

## 10. Convex Backend Domains

## `users`
- `getCurrentUser`
- `completeOnboarding`

## `profiles`
- `getMyProfile`
- `getProfileById`
- `updateMyProfile`
- `listProfiles`
- `listFeaturedProfiles`
- `verifyProfile`

## `projects`
- `createProject`
- `updateProject`
- `getProjectById`
- `listProjects`
- `listMyProjects`
- `applyToProject`
- `listProjectApplicants`
- `updateApplicationStatus`

## `bookmarks`
- `toggleBookmark`
- `listMyBookmarkedProfiles`
- `listMyBookmarkedProjects`

## `learn`
- `listDepartments`
- `getDepartmentDetail`
- `listDepartmentResources`
- `createLearningResource`
- `updateLearningResource`

## `trends`
- `getActiveTrendCard`
- `updateTrendCard`

## `ai`
- `runHelperPrompt`
  - validates prompt type
  - injects constrained template
  - returns short formatted output

---

## 11. Validation Rules

## Profile
- name required
- at least one role required
- city required
- at least one language required
- headline required
- bio required
- portfolio URLs must be valid if present

## Project
- title required
- description required
- city required
- project type required
- at least one role needed
- `status` must be enum

## Application
- role required
- intro message required
- one user cannot apply twice to the same project role

---

## 12. Verification Rules

### Manual verified badge only
Admin can verify a profile when:
- avatar exists
- city exists
- at least one role exists
- at least one portfolio link exists
- profile is not spam

No document verification, KYC, or automated trust workflow in MVP.

---

## 13. Trend Card

The trend feature is one small card, not a dashboard.

### MVP recommendation
Store one active card in Convex and update it manually through admin.

### Later option
Automate from TMDB. TMDB’s API supports search/discover patterns, regional filtering, localized language codes, and trending endpoints, so it is usable later for a lightweight regional movie trend ingestion job. citeturn419296search2turn419296search0turn419296search3turn419296search4

---

## 14. Analytics Events

Track:
- `sign_in_completed`
- `onboarding_completed`
- `profile_completed`
- `profile_viewed`
- `project_created`
- `project_applied`
- `applicant_shortlisted`
- `bookmark_added`
- `department_opened`
- `learning_resource_opened`
- `ai_helper_used`

---

## 15. Environment Variables

## Expo
- `EXPO_PUBLIC_CONVEX_URL`
- `EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY`
- `EXPO_PUBLIC_SENTRY_DSN`
- `EXPO_PUBLIC_POSTHOG_KEY` (optional)

## Convex / server
- `CLERK_JWT_ISSUER_DOMAIN`
- `OPENAI_API_KEY` or `GEMINI_API_KEY`
- `TMDB_API_KEY` (only if trend automation is added)
- `ADMIN_EMAILS` or `ADMIN_USER_IDS`

---

## 16. Recommended Repo Structure

```text
app/
  _layout.tsx
  index.tsx
  (auth)/
    sign-in.tsx
    onboarding.tsx
  (tabs)/
    _layout.tsx
    home.tsx
    discover.tsx
    projects.tsx
    learn.tsx
    profile.tsx
  creators/
    [id].tsx
  projects/
    [id].tsx
    create.tsx
    [id]/applicants.tsx
  learn/
    [department].tsx
  profile/
    edit.tsx
    saved-profiles.tsx
    saved-projects.tsx
  admin/
    verify-profiles.tsx
    learning-resources.tsx
    trends.tsx

src/
  components/
  features/
    auth/
    home/
    discover/
    projects/
    learn/
    profile/
  lib/
    convex.ts
    clerk.ts
    ai.ts
    constants.ts
  hooks/
  types/
  utils/

convex/
  schema.ts
  auth.config.ts
  users.ts
  profiles.ts
  projects.ts
  bookmarks.ts
  learn.ts
  trends.ts
  ai.ts
  http.ts
```

---

## 17. Package Recommendations

## Core
- `expo`
- `react-native`
- `expo-router`
- `convex`
- `@clerk/clerk-expo`

## Forms / validation
- `react-hook-form`
- `zod`
- `@hookform/resolvers`

## Styling
- `nativewind`
- `tailwindcss`

## Media
- `expo-image`
- `expo-image-picker`

## Error monitoring / analytics
- `@sentry/react-native`
- `posthog-react-native` or Firebase Analytics later

---

## 18. Implementation Order

## Phase 1
- Expo app shell
- Expo Router
- Clerk auth with Google
- Convex connection
- onboarding
- profile CRUD

## Phase 2
- Discover list
- filters
- creator detail
- bookmarks

## Phase 3
- project create/list/detail
- apply flow
- shortlist flow

## Phase 4
- Learn tab
- department resources
- admin resource management
- trend card

## Phase 5
- constrained AI helper
- Sentry
- analytics
- polish

---

## 19. Acceptance Criteria

## Auth
- user can sign in with Google
- session persists across restart

## Profile
- user can create and edit profile
- profile appears in Discover when minimum fields are filled

## Discover
- user can filter by role, city, language, experience
- user can open and save creator profiles

## Projects
- owner can create a project
- crew can apply to a project
- owner can shortlist applicants

## Learn
- user can browse department pages
- user can open curated resources
- user can use the limited AI helper

## Home
- home shows featured creators, recent projects, department shortcuts, and one trend card

---

## 20. Codex Build Instructions

Use this app spec as the source of truth.

### Build rules
- TypeScript only
- Expo Router navigation
- Convex as the only backend/data layer
- Clerk as the auth provider
- no REST API layer
- no chat system
- no payment system
- no reviews/ratings
- no features outside this MVP without explicit request

### UI rules
- dark-first, cinematic but minimal
- bottom tabs only for main navigation
- clear loading, empty, and error states
- simple cards for creators and projects
- forms should be mobile-first and not dense

### Engineering rules
- feature-based folder structure
- reusable list/card/form components
- schema-first Convex modeling
- zod validation for all forms
- role-gated admin screens
- keep AI helper isolated to one module and one screen/bottom sheet
