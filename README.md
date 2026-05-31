<div align="center">

<img src="public/logo-skiru.svg" alt="Skiru" height="56" />

# Skiru

**AI-powered skill matrix for engineering teams**

Track skills, identify gaps, and plan growth across your organization — all in one place.

[![MIT License](https://img.shields.io/badge/License-MIT-purple.svg)](LICENSE)
[![React 19](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL-3FCF8E?logo=supabase&logoColor=white)](https://supabase.com)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com)

</div>

---

<div align="center">

| ![Dashboard](docs/screenshots/dashboard.png) | ![Skill Matrix](docs/screenshots/matrix.png) |
|:---:|:---:|
| **Dashboard** — Real-time insights at a glance | **Skill Matrix** — Visual proficiency grid |
| ![Gap Analysis](docs/screenshots/gap-analysis.png) | ![Employees](docs/screenshots/employees.png) |
| **Gap Analysis** — Spot and address skill gaps | **Employees** — Individual growth tracking |

<details>
<summary><strong>More screenshots</strong></summary>

| ![Skills](docs/screenshots/skills.png) | ![Teams](docs/screenshots/teams.png) |
|:---:|:---:|
| **Skills** — Manage skill catalog | **Teams** — Team organization |
| ![Reports](docs/screenshots/reports.png) | ![Settings](docs/screenshots/settings.png) |
| **Reports** — Analytics and trends | **Settings** — Organization settings |

</details>

</div>

---

## ✨ Features

<table>
<tr>
<td width="50%">

### 🧩 Skill Matrix
Visual grid of employees vs. skills with proficiency levels (1–4). See your entire team's capabilities at a glance.

### 👤 Employee Profiles
Individual skill assessments, AI-generated summaries, and growth tracking over time.

### 🎯 Role Management
Define roles with skill requirements. Let AI suggest roles and required competencies.

</td>
<td width="50%">

### 🔍 Gap Analysis
Identify skill gaps across teams with intelligent training recommendations powered by AI.

### 📊 Dashboard
Real-time stats, recent activity, expiring certifications, and AI-powered insights.

### 📈 Reports & Analytics
Charts and analytics for skill distribution, team comparisons, and trend analysis.

</td>
</tr>
</table>

---

## 🛠️ Tech Stack

| Layer | Technology |
|:---:|---|
| ⚛️ **Frontend** | React 19 · TypeScript · Tailwind CSS 4 · React Router 7 · TanStack Query |
| 🗄️ **Backend** | Supabase (PostgreSQL · Auth · Row-Level Security · Edge Functions) |
| 🤖 **AI** | Claude API via Supabase Edge Functions |
| 📊 **Charts** | Recharts |
| 🧠 **State** | Zustand |

---

## 🚀 Getting Started

### Prerequisites

- 📦 Node.js 20+
- 🐳 Docker (for local Supabase)
- 🔧 [Supabase CLI](https://supabase.com/docs/guides/cli)

### ⚙️ Setup

```bash
# Clone the repo
git clone https://github.com/schwarzbr0t/skiru.git
cd skiru

# Install dependencies
npm install

# Start Supabase locally
npx supabase start

# Auto-configure .env.local from running Supabase instance
bash scripts/setup.sh

# Seed the database with demo data
npx supabase db reset

# Start the dev server
npm run dev
```

The app will be available at **`http://localhost:5173`** 🎉

### 🔑 Demo Login

After seeding, log in with:

| Email | Password |
|---|---|
| `admin@novalutions.de` | `password` |

> [!WARNING]
> Demo credentials are for **local development only**. Never use these in production.

### 🐳 Docker

```bash
# Start Supabase first (required — creates the database and network)
npx supabase start

# Set your Supabase keys
cp .env.example .env
# Fill in VITE_SUPABASE_ANON_KEY from `npx supabase status`

# Build and run
docker compose -f docker/docker-compose.yml up --build
```

The app will be available at **`http://localhost:3000`** 🎉

---

## 📋 Scripts

| Command | Description |
|---|---|
| `npm run dev` | 🔥 Start dev server |
| `npm run build` | 📦 Type-check and build for production |
| `npm run lint` | 🔍 Run ESLint |
| `npm test` | 🧪 Run tests with Vitest |
| `npm run preview` | 👀 Preview production build |
| `npm run screenshots` | 📸 Take app screenshots for docs |
| `bash scripts/setup.sh` | 🔧 Auto-configure `.env.local` from Supabase |

---

## 📁 Project Structure

```
src/
├── components/    # 🧩 Reusable UI components
├── hooks/         # 🪝 React Query hooks for data fetching
├── lib/           # 📚 Types, Supabase client, i18n
└── pages/         # 📄 Route-level page components

supabase/
├── functions/     # ⚡ Edge Functions (AI-powered features)
├── migrations/    # 🗄️ Database schema migrations
└── seed.sql       # 🌱 Demo seed data
```

---

## 🤝 Contributing

Contributions are welcome! See [CONTRIBUTING.md](.github/CONTRIBUTING.md) for guidelines.

---

## 📄 License

[MIT](LICENSE) — made with 💜 by [novalutions](https://github.com/schwarzbr0t)
