# Study Focus Tracker with Rewards

A full-stack web application for tracking study sessions with a gamified rewards system.  
**Frontend:** Next.js 16 (React 19, TypeScript, Tailwind CSS v4)  
**Backend:** Laravel 11 (PHP 8.2, Sanctum auth, MySQL)

### Coursework documentation

- [Docs index (`/docs`)](docs/README.md)
- [Task 2 Part A — Automated testing report (~2k words, PDF-ready layout)](context/testing-report.md) — [Word `.docx`](docs/task-2-part-a-testing-report.docx)
- [Task 2 Part B — Discussion essay (layout: cover, abstract, references)](docs/task-2-part-b-discussion-essay.md)

---

## Prerequisites

| Tool | Version |
|------|---------|
| PHP  | 8.2+    |
| Composer | 2.x |
| Node.js | 18+ |
| MySQL | 8.x   |

---

## Backend setup (`/backend`)

```bash
cd backend

# 1. Copy and configure environment
cp .env.example .env
# Edit .env: set DB_DATABASE, DB_USERNAME, DB_PASSWORD

# 2. Install dependencies
composer install

# 3. Generate app key
php artisan key:generate

# 4. Run migrations and seed rewards
php artisan migrate --seed

# 5. Start the dev server (port 8000)
php artisan serve
```

The API will be available at `http://localhost:8000/api/v1`.

---

## Frontend setup (`/frontend`)

```bash
cd frontend

# 1. Install dependencies
npm install

# 2. Ensure .env.local points to your backend
# NEXT_PUBLIC_API_URL=http://localhost:8000/api/v1

# 3. Start dev server (port 3000)
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## API routes

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/api/v1/health` | — | Health check |
| POST | `/api/v1/register` | — | Register |
| POST | `/api/v1/login` | — | Login |
| POST | `/api/v1/logout` | ✓ | Logout |
| GET | `/api/v1/me` | ✓ | Current user |
| GET | `/api/v1/sessions` | ✓ | List sessions |
| POST | `/api/v1/sessions` | ✓ | Start session |
| GET | `/api/v1/sessions/active` | ✓ | Active session |
| PUT | `/api/v1/sessions/{id}` | ✓ | pause/resume/complete/abandon |
| DELETE | `/api/v1/sessions/{id}` | ✓ | Delete session |
| GET | `/api/v1/stats` | ✓ | Dashboard stats |
| GET | `/api/v1/rewards` | ✓ | Reward catalogue |
| POST | `/api/v1/rewards/{id}/claim` | ✓ | Claim reward |
| GET | `/api/v1/my-rewards` | ✓ | Claimed rewards |

---

## Database schema

```
users               → id, name, email, password, total_points, total_study_minutes,
                       current_streak_days, longest_streak_days, last_study_date
study_sessions      → id, user_id, topic, started_at, ended_at, duration_seconds,
                       status, points_earned, notes
rewards             → id, name, slug, description, icon, category, points_cost,
                       required_minutes, is_active, sort_order
user_rewards        → id, user_id, reward_id, points_spent, claimed_at
points_ledger       → id, user_id, amount, type, description, source_type, source_id
```

---

## Point system

- **Earn:** 1 point per minute of completed study time
- **Spend:** trade points for rewards in the catalogue  
- **Streaks:** consecutive daily study days tracked automatically

---

## Project structure

```
Study-Focus-Tracker-with-Rewards/
├── backend/            Laravel 11 API
│   ├── app/
│   │   ├── Http/Controllers/Api/
│   │   ├── Http/Requests/Api/
│   │   ├── Http/Resources/
│   │   ├── Models/
│   │   ├── Policies/
│   │   └── Services/
│   ├── database/migrations/
│   ├── database/seeders/
│   └── routes/api.php
├── frontend/           Next.js 16 SPA
│   └── src/
│       ├── app/        App Router pages
│       ├── components/
│       ├── hooks/      React Query hooks
│       ├── lib/        API client + utils
│       ├── store/      Zustand stores
│       └── types/
├── context/            Requirements & plans
│   ├── tasks/
│   └── plans/
└── docs/               Formal coursework write-ups (see docs/README.md)
```
