# Gamify Educational AI Course Generator

An Expo + React Native app that turns learning into a game-like experience. Users can sign in, generate AI-powered courses, track progress, complete quizzes, earn XP and coins, unlock trophies, and explore a gamified learning journey.

## Tech Stack

- Expo / React Native
- Expo Router
- TypeScript
- Clerk Authentication
- Neon Postgres
- Drizzle ORM / Drizzle Kit
- Gemini API for AI course + bounty generation
- ImageKit for uploaded/generated course banner assets
- Expo Notifications

## Features

- Email/social authentication with Clerk
- AI-generated course content using Gemini
- AI-generated daily bounty tasks
- Gamified XP, coins, levels, and ranks
- Course progress and quiz tracking
- Trophy and achievement system
- Local notification support
- Subscription-ready UI flow for pro content

## Prerequisites

Before starting, make sure you have:

- Node.js 18+
- npm
- An Expo-compatible development environment
- iOS Simulator / Android Emulator / physical device with Expo Go or development build
- Accounts/API credentials for:
  - Clerk
  - Neon Postgres
  - Google Gemini API
  - ImageKit

## Installation

1. Clone the repository:

   ```bash
   git clone <your-repo-url>
   cd gamify-educational-ai-course-generator
   ```

2. Install dependencies:

   ```bash
   npm install
   ```

## Environment Setup

Create a `.env` file in the project root:

```env
EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_your_clerk_key
EXPO_PUBLIC_DATABASE_URL=postgresql://user:password@host/database?sslmode=require
EXPO_PUBLIC_GEMINI_API_KEY=your_gemini_api_key
EXPO_PUBLIC_IMAGEKIT_PRIVATE_KEY=your_imagekit_private_key
```

### Environment Variables

#### `EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY`
- Used by Clerk authentication in `app/_layout.tsx`
- Required for the app to boot successfully

#### `EXPO_PUBLIC_DATABASE_URL`
- Used for Neon Postgres + Drizzle connection
- Required by:
  - app database access
  - `drizzle.config.ts`
  - `scripts/seed-levels.ts`
  - `scripts/seed-trophies.ts`
  - `scripts/fix-user-data.ts`

#### `EXPO_PUBLIC_GEMINI_API_KEY`
- Used in `utils/gemini.ts`
- Powers:
  - AI-generated course content
  - AI-generated daily bounties
  - AI-generated course banner images

#### `EXPO_PUBLIC_IMAGEKIT_PRIVATE_KEY`
- Used in `utils/imagekit.ts`
- Required for uploading generated banner images to ImageKit

> Note: `.env` is already ignored by Git in this project, so your secrets will not be committed by default.

## Backend / Service Setup

### 1. Clerk Setup

1. Create an application in [Clerk](https://clerk.com/)
2. Copy your **publishable key**
3. Add it to `.env` as `EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY`

### 2. Neon Database Setup

1. Create a Postgres database in [Neon](https://neon.tech/)
2. Copy the connection string
3. Add it to `.env` as `EXPO_PUBLIC_DATABASE_URL`
4. Make sure the database is reachable from your local machine

### 3. Gemini API Setup

1. Create/get an API key from Google AI Studio / Gemini
2. Add it to `.env` as `EXPO_PUBLIC_GEMINI_API_KEY`

### 4. ImageKit Setup

1. Create an ImageKit account
2. Copy your **private key**
3. Add it to `.env` as `EXPO_PUBLIC_IMAGEKIT_PRIVATE_KEY`

## Database Setup

This project uses Drizzle ORM with a Postgres database.

### Generate or apply schema changes

If you use Drizzle Kit in your workflow, you can run commands such as:

```bash
npx drizzle-kit generate
```

Depending on your preferred workflow, you may also push schema changes with Drizzle Kit.

### Seed initial data

The repo includes helper seed scripts for levels and trophies.

Run them with `tsx` or your preferred TypeScript runner, for example:

```bash
npx tsx scripts/seed-levels.ts
npx tsx scripts/seed-trophies.ts
```

There is also a utility script to repair next-level stats for existing users:

```bash
npx tsx scripts/fix-user-data.ts
```

> If you do not have `tsx` installed globally, using `npx tsx ...` is the easiest option.

## Running the App

Start the Expo development server:

```bash
npm start
```

You can also run platform-specific commands:

```bash
npm run android
npm run ios
npm run web
```

## Notifications

This project includes `expo-notifications` and local notification utilities. If notifications do not work in Expo Go or web, use a proper native/dev build where required.

## Project Structure

```text
app/                Expo Router screens
components/         Reusable UI components
db/                 Database client and Drizzle schema
hooks/              App hooks for data and state
scripts/            Seed and maintenance scripts
utils/              Integrations and helper utilities
assets/             Images and static assets
```

## Important Notes

- RevenueCat/subscription utilities currently appear scaffolded/disabled in `utils/revenuecat.ts`
- Because several variables use the `EXPO_PUBLIC_` prefix, they can be exposed to the client build. Do **not** place highly sensitive server-only secrets in a public Expo environment variable unless that exposure is intentional.
- `EXPO_PUBLIC_IMAGEKIT_PRIVATE_KEY` is currently being read in client-side code. For production, consider moving private upload logic to a secure backend/server function.

## Troubleshooting

### App fails with "Missing Publishable Key"

Make sure `.env` contains:

```env
EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY=your_key_here
```

### Database scripts fail

Make sure:

- `EXPO_PUBLIC_DATABASE_URL` is set correctly
- your Neon database is active
- SSL options in the connection string are valid

### AI generation is not working

Check:

- `EXPO_PUBLIC_GEMINI_API_KEY` is valid
- API quota/access is enabled
- network access is available

### Image upload fails

Check:

- `EXPO_PUBLIC_IMAGEKIT_PRIVATE_KEY` is present
- the ImageKit key is valid
- your upload/account permissions are configured properly

## Development Commands

```bash
npm start
npm run android
npm run ios
npm run web
npm run lint
```

## License

Add your preferred license information here.
