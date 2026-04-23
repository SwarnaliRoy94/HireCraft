# Hire Craft Online Assessment Platform

Frontend implementation of the Hire Craft assessment task using Next.js App Router with two role-based panels:
- Employer panel
- Candidate panel

## Important Note
- This project currently uses a **mock DB** (in-memory via local Next.js API route handlers), not a production database.

## Important Points
- Employer panel login accepts only these two mock employer emails:
  - `employer@hirecraft.io`
  - `hr@hirecraft.io`
- Candidate panel is fully implemented for current scope:
  - Candidate login and role-based route guard
  - Candidate dashboard with assigned exams, search, and pagination
  - Exam attempt flow with timer, save/continue, skip, submit, and timeout auto-submit
  - Behavior tracking hooks (tab-switch and fullscreen-exit events)

## Tech Stack
- Next.js `16.2.3` (App Router)
- React `19`
- TypeScript
- Tailwind CSS `v4`
- Zustand (session state)
- React Hook Form + Zod (form and validation)
- Axios + TanStack Query (API client and server-state)

## Implemented Screens
- `/` (redirects to `/login`)
- `/login` (shared role-aware sign-in)
- `/employer/dashboard`
- `/employer/tests/new`
- `/candidate/dashboard`
- `/candidate/exam/[id]`

## Core Features

### Employer
- Employer-only route guarding.
- Online test dashboard with search and pagination.
- Create online test flow:
  1. Basic information
  2. Review/edit basic information
  3. Add/edit/remove manual questions
- Question builder supports:
  - `MCQ (radio)`
  - `Checkbox`
  - `Text` (with multiple options and selectable correct answer)
- Question numbering auto-reorders after delete.
- On step 3, clicking **Back to Dashboard** creates the test first, then redirects.

### Candidate
- Candidate-only route guarding.
- Assigned test dashboard with search and pagination.
- Exam screen with:
  - Radio/checkbox/text question rendering
  - Timer countdown
  - Save & Continue and Skip flow
  - Manual submit on final step
  - Auto-submit on timeout
  - Behavior tracking hooks (tab-switch + fullscreen-exit events)

## Authentication Behavior (Mock)
- Auth is mock API based.
- Email must be valid format.
- Password policy:
  - Minimum 4 characters
- Shared login route (`/login`) determines role in mock DB.
- Employer role is assigned only for:
  - `employer@hirecraft.io`
  - `hr@hirecraft.io`
- Non-employer emails are assigned candidate role.
- Protected routes strictly redirect to `/login` on role mismatch.

## Data Behavior (Mock DB)
- API routes are local Next.js route handlers under `src/app/api`.
- Data is in-memory mock data.
- Employer dashboard intentionally starts with no visible tests (empty state) so test creation flow can be validated easily.
- Created exams/submissions persist across in-app navigation and hot reload via `globalThis` store.
- Data resets after full dev server restart.

## Project Structure
```bash
src/
  app/
    api/                  # Mock route handlers
    employer/             # Employer routes
    candidate/            # Candidate routes
  components/
    auth/
    employer/
    exam/
    layout/
    ui/
  hooks/
  lib/
    api/
    server/
  providers/
  store/
  types/
```

## Setup

### Prerequisites
- Node.js 20+
- npm 10+

### Install
```bash
npm install
```

### Run Dev Server
```bash
npm run dev
```

App runs at:
- `http://localhost:3000`

Note:
- This project runs dev/build using Webpack (`next dev --webpack`, `next build --webpack`) for platform compatibility.

### Lint
```bash
npm run lint
```

### Build
```bash
npm run build
```

## Additional Questions

### 1) MCP Integration
- Have you worked with any MCP (Model Context Protocol)?
  - No, I have not used MCP in this project.
- If no, how could MCP be used here?
  - Figma MCP: Compare implemented UI tokens/components against Figma specs faster and reduce visual mismatch.
  - Chrome DevTools MCP: Automate performance/debug checks (render, layout shifts, network, and interaction issues).
  - Supabase MCP: If backend is migrated from mock APIs, use MCP-assisted schema/auth/storage inspection for safer frontend-backend wiring.

### 2) AI Tools for Development
- Which AI tools or processes have you used or recommend to speed up frontend development?
  - ChatGPT / Codex: feature scaffolding, refactor guidance, bug triage, and UI consistency checks.
  - GitHub Copilot: inline autocomplete for repetitive UI/component patterns.
  - Recommended process:
    1. Convert Figma/user requirements into clear acceptance criteria.
    2. Implement in small slices with AI assistance.
    3. Validate each slice via lint/type checks and manual route testing.
    4. Run a final UI parity pass (typography, spacing, states, and interactions).

### 3) Offline Mode
- How would you handle offline mode if a candidate loses internet during an exam?
  - Persist every answer immediately in local storage (prefer IndexedDB).
  - Detect offline/online status and keep a retry queue for pending sync.
  - Continue the timer locally and prevent answer loss while offline.
  - Show clear status messaging: `Offline`, `Saved locally`, `Sync pending`.
  - On reconnect, auto-sync unsent answers and finalize submission safely.
  - Keep conflict handling deterministic (server timestamp/version checks).

## Live Demo Link
- `TBD`

## Video Recording Link
- `TBD`
