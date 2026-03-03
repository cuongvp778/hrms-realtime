# Real-time HR Management System (HRMS)

A premium Next.js 14+ application for employee tracking, attendance, and OT management.

## 🚀 Getting Started

### 1. Database Setup
1. Create a new project on [Supabase](https://supabase.com/).
2. Open the **SQL Editor** in Supabase.
3. Copy the contents of `supabase_schema.sql` and run it to set up Tables, RLS, and OT Logic.

### 2. Environment Variables
1. Rename `.env.local.example` (or edit `.env.local`) and add your Supabase credentials:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`

### 3. Installation
```bash
# Node.js is required. If not installed, please download from nodejs.org
npm install
```

### 4. Development
```bash
npm run dev
```

## ✨ Key Features
- **Real-time Dashboard:** Live employee status using Supabase Realtime.
- **Smart OT Logic:** Automated calculation for hours exceeding 8 hours/day.
- **Premium UI:** Glassmorphism design with Tailwind CSS and Framer Motion aesthetics.
- **Role-based Security:** Row Level Security (RLS) ensuring data privacy.

## 🛠 Tech Stack
- **Framework:** Next.js 14 (App Router)
- **Database/Auth:** Supabase
- **State:** Zustand
- **Icons:** Lucide React
- **Notifications:** Sonner
