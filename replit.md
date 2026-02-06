# Flags Trainer

## Overview

Flags Trainer is a geography quiz web application where users learn world flags through multiple game modes. Players can identify countries from flags, pick the right flag for a country, match flag descriptions, or draw flags from memory. The app tracks scores and displays a global leaderboard. It uses a full-stack TypeScript architecture with React on the frontend and Express on the backend, backed by a PostgreSQL database.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend
- **Framework**: React 18 with TypeScript, bundled by Vite
- **Routing**: Wouter (lightweight client-side router) with pages: Home, Game, Results, Leaderboard, and 404
- **State Management**: Zustand with `persist` middleware for game state (settings, current game session, score tracking)
- **Data Fetching**: TanStack React Query for server state (flags list, game results, score submission)
- **UI Components**: shadcn/ui (New York style) built on Radix UI primitives with Tailwind CSS
- **Styling**: Tailwind CSS with CSS variables for theming, custom fonts (Fredoka for display, Nunito for body), and a playful educational color palette
- **Animations**: Framer Motion for page transitions and question animations
- **Special Effects**: canvas-confetti for celebration effects on high scores
- **Icons**: Lucide React

### Key Frontend Files
- `client/src/lib/store.ts` — Zustand store managing game settings (difficulty, region, mode), active game session state
- `client/src/lib/game-logic.ts` — Question generation logic: filtering flags by region/difficulty, generating distractors, shuffling options
- `client/src/hooks/use-game-data.ts` — React Query hooks for fetching flags, fetching results, and submitting scores
- `client/src/components/game/FlagCard.tsx` — Flag display component
- `client/src/components/game/DrawingCanvas.tsx` — HTML5 Canvas drawing tool for the "draw flag" mode
- `client/src/components/ui/Layout.tsx` — Shared layout with header navigation

### Backend
- **Framework**: Express.js with TypeScript, run via tsx in development
- **API Pattern**: RESTful JSON API under `/api/` prefix
- **Route Contract**: Shared API contract defined in `shared/routes.ts` using Zod schemas for request/response validation
- **Build**: Custom build script using esbuild for server and Vite for client, outputting to `dist/`

### Key Backend Files
- `server/index.ts` — Express app setup, middleware, HTTP server creation
- `server/routes.ts` — API route handlers + seed data for ~80+ flags from all continents
- `server/storage.ts` — Database access layer implementing `IStorage` interface with `DatabaseStorage` class
- `server/vite.ts` — Vite dev server integration for development HMR
- `server/static.ts` — Static file serving for production builds

### API Endpoints
- `GET /api/flags` — Returns all flags with code, name, region, difficulty, description, similarTo
- `GET /api/results` — Returns top 50 game results ordered by score
- `POST /api/results` — Submits a new game result (playerName, mode, difficulty, region, score, totalQuestions)

### Database
- **Database**: PostgreSQL via `DATABASE_URL` environment variable
- **ORM**: Drizzle ORM with `drizzle-zod` for schema-to-validation integration
- **Schema** (`shared/schema.ts`):
  - `flags` table: id, code (unique), name, region, difficulty, description, similarTo (text array)
  - `game_results` table: id, playerName, mode, difficulty, region, score, totalQuestions, createdAt
- **Migrations**: Managed via `drizzle-kit push` (schema push approach, not migration files)

### Shared Code
The `shared/` directory contains code used by both frontend and backend:
- `shared/schema.ts` — Drizzle table definitions, Zod insert schemas, TypeScript types (Flag, Difficulty, Region, GameMode, Question)
- `shared/routes.ts` — API contract with Zod schemas for all endpoints

### Game Modes
1. **Guess Country** — Show a flag, pick the country name
2. **Guess Flag** — Show a country name, pick the correct flag
3. **Trivia** — Match flag descriptions to flags
4. **Draw Flag** — Draw the flag from memory (uses HTML5 Canvas)

### Game Configuration
- **Difficulties**: Easy, Medium, Hard (affects which flags appear in the pool)
- **Regions**: Global, Africa, Americas, Asia, Europe, Oceania
- **Questions per round**: 20

## External Dependencies

### Required Services
- **PostgreSQL Database** — Required. Connection via `DATABASE_URL` environment variable. Used for storing flags and game results.

### Key npm Packages
- `drizzle-orm` + `drizzle-kit` — ORM and schema management for PostgreSQL
- `express` + `express-session` — HTTP server framework
- `connect-pg-simple` — PostgreSQL session store
- `@tanstack/react-query` — Server state management
- `zustand` — Client state management
- `framer-motion` — Animations
- `canvas-confetti` — Celebration effects
- `wouter` — Client-side routing
- `zod` + `drizzle-zod` — Runtime validation
- `date-fns` — Date formatting

### External APIs
- **Flag Images**: Loaded via URL constructed in `getFlagUrl()` function in `client/src/lib/game-logic.ts` (likely using a CDN like flagcdn.com based on country codes)
- **Google Fonts**: Fredoka, Nunito, DM Sans, Fira Code, Geist Mono, Architects Daughter