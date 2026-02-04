# 8-Week Fitness & Nutrition App

A mobile-first web application for an 8-week fitness and nutrition transformation program. Built with React + Vite + Tailwind CSS, with Supabase as the backend.

## Features

- **User Authentication** - Sign up, login, and profile management
- **Onboarding Wizard** - Collect user stats, goals, activity level, diet preferences, and allergies
- **Dashboard** - Weekly progress tracking, daily plan cards, streak tracking
- **Meal Planning** - Daily meal cards with portion sizes (S/M/L tiers)
- **Workout Tracking** - Morning and evening workout cards
- **Check-ins** - Every 5 days, users submit energy, sleep, digestion, and consistency ratings
- **Measurements** - Track body measurements at Week 1, 4, and 8 for visual comparison
- **Community Feed** - Telegram-style photo grid where users post food pictures by week
- **Notifications** - Configurable reminders for meals, workouts, and check-ins

## Tech Stack

- **Frontend**: React 19 + TypeScript + Vite
- **Styling**: Tailwind CSS
- **Backend**: Supabase (PostgreSQL + Auth + Storage)
- **Icons**: Lucide React

## Getting Started

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Set up Supabase**
   - Create a new Supabase project at https://supabase.com
   - Run the schema in `supabase/schema.sql` in the SQL editor
   - Copy your project URL and anon key

3. **Configure environment**
   ```bash
   cp .env.example .env
   ```
   Edit `.env` with your Supabase credentials:
   ```
   VITE_SUPABASE_URL=https://your-project.supabase.co
   VITE_SUPABASE_ANON_KEY=your-anon-key
   ```

4. **Run development server**
   ```bash
   npm run dev
   ```

## Project Structure

```
src/
├── App.tsx                 # Main app with auth routing
├── contexts/
│   └── AuthContext.tsx     # Authentication state management
├── lib/
│   └── supabase.ts         # Supabase client + TypeScript types
├── pages/
│   ├── Login.tsx           # Login screen
│   ├── Signup.tsx          # Signup screen
│   ├── Onboarding.tsx      # 5-step onboarding wizard
│   ├── Dashboard.tsx       # Main app with tabs (Home, Plan, Community, Progress, Settings)
│   └── CheckIn.tsx         # Check-in form
└── index.css               # Tailwind imports

supabase/
└── schema.sql              # Complete database schema with RLS policies
```

## Database Schema

Key tables:
- **profiles** - User data, goals, preferences, current week/day
- **cards** - Content cards (workouts, menus, rules, prompts)
- **plans/plan_items** - Program structure mapping cards to days
- **checkins** - Every-5-day check-in responses
- **measurements** - Body measurements at weeks 1, 4, 8
- **community_posts** - Food photo posts with tags
- **daily_wins/streaks** - Gamification tracking
- **completion_logs** - Activity completion tracking

## Mobile App

This web app is designed mobile-first and can be wrapped with React Native (using the same Supabase backend) for iOS/Android deployment.

## License

Private - All rights reserved
