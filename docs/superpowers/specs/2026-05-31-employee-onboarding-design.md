# Skiru – Employee Onboarding Module

**Status:** Draft (Spec) — 2026-05-31
**Author:** Kevin Schwarz
**Scope:** New Onboarding module integrated into Skiru's existing skill-matrix workspace.

---

## 1. Goal & Non-Goals

### Goal
Add a structured, opinionated **Employee Onboarding** module to Skiru that guides a new hire through their first 90 days, supports the responsible manager and a designated buddy, and produces a clean audit trail of completed tasks and probation reviews — all without coupling tightly to the existing skill-assessment model.

### Non-Goals (MVP)
- Pre-boarding portal before day 1
- IT / equipment provisioning workflows
- Document upload with e-signature
- Compliance quizzes
- External calendar sync (Google / Outlook)
- PDF export of onboarding plans
- HR-facing analytics dashboard (HR is not a persona in this iteration)
- Automatic skill assessments derived from onboarding tasks

These are listed as Future Work (§11) and may be added in later iterations.

---

## 2. Personas

| Persona | Role in module |
|---|---|
| **Newhire** | The new employee. Self-service view at `/home`. Ticks own tasks, completes self-reflection in reviews, edits own profile. Skiru access begins day 1. |
| **Manager** | The direct manager of the newhire. Starts the onboarding, picks the buddy, ticks manager-tasks, writes manager-feedback in reviews, finalises completion. |
| **Buddy** | A peer designated by the manager. Has own checklist tasks (e.g. weekly check-in), sees newhire progress, gives buddy-feedback at the 30/60/90 reviews. |
| **Admin** | Org owner / admin. Manages organisation-wide onboarding templates, including AI-assisted generation. Not involved in day-to-day onboarding execution. |

Explicitly **not** personas in MVP: HR / People Ops, IT, general team members.

---

## 3. Scope & Feature List

In scope for MVP:

- Orientation tasks (day 1 / week 1)
- Skill-ramp-up (loose link — tasks reference but do not mutate the skill model)
- Compliance handling via checkbox + external link tasks
- Document handling via checkbox + external link tasks
- Mentoring (buddy assignment + buddy tasks + buddy feedback)
- Probation tracking with 30/60/90 reviews and auto status transition
- Social integration via intro-post task type

---

## 4. Architecture Overview

The module is a **standalone subsystem** with its own tables, hooks, components, and a single new Supabase Edge Function for AI template generation. It does not modify existing tables; it consumes `employees`, `roles`, and `teams` read-only for context.

```
src/
  components/
    onboarding/
      OnboardingTab.tsx             # Manager's tab inside the employee profile
      OnboardingChecklist.tsx       # Shared task list (manager + newhire)
      PhaseGroup.tsx                # Day 1 / Week 1 / Month 1 / Month 3 accordion
      TaskRow.tsx                   # One task; type-specific action UI
      ReviewCard.tsx                # 30/60/90 review trigger + state
      BuddyPicker.tsx               # Dropdown limited to newhire's team
      StartOnboardingModal.tsx      # Initial plan creation
      TemplateEditor.tsx            # Admin: template CRUD
      AITemplateGenerator.tsx       # Admin: AI generation flow
    newhire/
      NewhireHomePage.tsx
      PeopleCard.tsx                # Manager + buddy + team peers
      CalendarWidget.tsx            # Upcoming meeting-tasks (in-app only)
      SelfReflectionForm.tsx
  hooks/
    useOnboardingPlan.ts
    useOnboardingTasks.ts
    useCompleteTask.ts
    useOnboardingTemplates.ts
    useGenerateOnboardingTemplate.ts
    useStartOnboarding.ts
    useReview.ts
  pages/
    OnboardingTemplatesPage.tsx     # /settings/onboarding-templates
    NewhireHomePage.tsx             # /home

supabase/
  functions/
    generate-onboarding-template/   # AI: role → suggested template
    daily-onboarding-notifications/ # Cron: due-today / overdue mails
    weekly-manager-digest/          # Cron: Mon 09:00 manager summary
    auto-complete-onboarding/       # Cron: status transition after day 90 + reviews
  migrations/
    YYYYMMDDHHMMSS_onboarding.sql
```

### Routing rules

| Route | Persona | Purpose |
|---|---|---|
| `/home` | Newhire (active plan only) | Self-service landing after login |
| `/employees/:id` | Manager | Existing profile + new **Onboarding** tab |
| `/settings/onboarding-templates` | Admin | Template management |

After login, `useCurrentEmployee()` checks for an active `onboarding_plan`. If present → redirect to `/home`. Otherwise → existing default landing.

---

## 5. Data Model

All new tables live in the public schema, multi-tenant via `org_id`, protected by RLS.

```sql
-- Templates are role-scoped only. Team scoping was ruled out as too complex.
create table onboarding_templates (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references organizations,
  role_id uuid references roles,         -- nullable: global default
  name text not null,
  description text,
  is_default boolean default false,
  created_by uuid references auth.users,
  created_at timestamptz default now()
);

create table onboarding_template_tasks (
  id uuid primary key default gen_random_uuid(),
  template_id uuid not null references onboarding_templates on delete cascade,
  phase text not null check (phase in ('day_1','week_1','month_1','month_3')),
  task_type text not null check (task_type in ('checkbox','meeting','training','intro_post')),
  title text not null,
  description text,
  assigned_to_role text not null default 'newhire'
    check (assigned_to_role in ('newhire','manager','buddy')),
  link_url text,                         -- training links, compliance links
  due_offset_days int not null,          -- relative to plan.started_at
  sort_order int not null default 0
);

-- One plan per employee, enforced by unique constraint.
-- Internal transfer requires cancelling the old plan first.
create table onboarding_plans (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references organizations,
  employee_id uuid not null references employees unique,
  template_id uuid references onboarding_templates,
  buddy_id uuid references employees,
  status text not null default 'active'
    check (status in ('active','completed','cancelled')),
  started_at date not null,
  probation_end_at date,                 -- defaults to started_at + 90 days
  completed_at timestamptz,
  created_by uuid references auth.users,
  created_at timestamptz default now()
);

create table onboarding_tasks (
  id uuid primary key default gen_random_uuid(),
  plan_id uuid not null references onboarding_plans on delete cascade,
  phase text not null,
  task_type text not null,
  title text not null,
  description text,
  assigned_to_role text not null,
  assigned_to_employee_id uuid references employees,  -- resolved at plan-start
  link_url text,
  due_date date not null,                             -- started_at + due_offset_days
  completed_at timestamptz,
  completed_by uuid references employees,
  sort_order int not null default 0
);

-- Reviews are their own table (not JSON on plans) so the three feedback parts
-- can be filled at different times by different actors with their own RLS.
create table onboarding_reviews (
  id uuid primary key default gen_random_uuid(),
  plan_id uuid not null references onboarding_plans on delete cascade,
  milestone text not null check (milestone in ('day_30','day_60','day_90')),
  scheduled_for date not null,
  manager_feedback jsonb,    -- { rating, strengths, gaps, action_items }
  self_reflection jsonb,     -- { wellbeing, blockers, growth_areas }
  buddy_feedback jsonb,
  completed_at timestamptz,  -- set when all three parts present
  unique (plan_id, milestone)
);
```

No schema change to `employees`. `onboarding_status` is derived in the frontend from `plan.status` and `plan.probation_end_at`.

### RLS sketch

| Table | Read | Write |
|---|---|---|
| `onboarding_templates` | org members | admin only |
| `onboarding_template_tasks` | org members | admin only |
| `onboarding_plans` | newhire (own), manager (direct reports), buddy (assigned), admin | manager + admin |
| `onboarding_tasks` | same as plan | newhire/manager/buddy can complete their own; admin all |
| `onboarding_reviews` | same as plan | `manager_feedback` → manager only; `self_reflection` → newhire only; `buddy_feedback` → buddy only |

---

## 6. UI

### Newhire self-service (`/home`)

```
┌─────────────────────────────────────────────────────────┐
│  Willkommen, Anna! 👋                                   │
│  Tag 12 von 90 · 7 von 23 Tasks erledigt (30%)         │
│  ▓▓▓░░░░░░░ Progress Bar                                │
├─────────────────────────────────────────────────────────┤
│  ┌─ People ────────┐  ┌─ Nächste Termine ──────────┐  │
│  │ 👤 Manager      │  │ 📅 Mo 10:00  1:1 mit Tom    │  │
│  │ 👤 Buddy        │  │ 📅 Mi 14:00  Team-Lunch     │  │
│  │ 👥 Team (5)     │  │ 📅 Fr 09:00  Setup mit IT   │  │
│  └─────────────────┘  └─────────────────────────────┘  │
├─────────────────────────────────────────────────────────┤
│  ▼ Tag 1                                    ✓ 5/5      │
│     ✓ Office-Tour mit Buddy                            │
│     ✓ Profil ausfüllen                                  │
│  ▼ Woche 1                                  ◐ 2/8      │
│     ☐ DSGVO-Schulung absolvieren  🔗 Link              │
│     ☐ 1:1 mit Manager · 📅 Mo 10:00                    │
│  ▶ Monat 1                                  ☐ 0/7      │
│  ▶ Monat 3                                  ☐ 0/3      │
└─────────────────────────────────────────────────────────┘
```

Components:
- **Header**: greeting, day count, progress bar, own avatar
- **People card**: manager + buddy + team members with photo/name/role; click → profile
- **Calendar widget**: aggregates `meeting`-type tasks with `due_date <= now + 7d`; in-app only (no external sync in MVP)
- **Phase accordion**: current phase auto-expanded; phases collapse on completion
- Profile editing reachable from top-bar or directly from an `intro_post` task

### Manager tab (inside `/employees/:id`)

A new tab **Onboarding** next to the existing Skills / Certificates / Development Plan tabs. Visible only if an active plan exists or the viewer has manager/admin rights.

```
┌─ Onboarding ─────────────────────────────────────────┐
│  Status: Aktiv · Tag 12 · Probezeit endet 15.08.2026 │
│  [Buddy: Tom Meier ▼]  [Template: Frontend Dev ▼]   │
├──────────────────────────────────────────────────────┤
│  Fortschritt: ▓▓▓░░░ 30%  (7/23 Tasks)              │
│  📋 Tasks per phase (accordion, like newhire view)  │
│       Filter: [All] [Newhire] [Manager] [Buddy]     │
│                                                       │
│  🎯 Reviews                                          │
│     Day 30  · ☐ open · due 30.05  [Start review]    │
│     Day 60  · ☐ open                                 │
│     Day 90  · ☐ open                                 │
│                                                       │
│  ⚠️ 2 overdue tasks                                  │
│                                                       │
│  [Complete onboarding]                               │
└──────────────────────────────────────────────────────┘
```

### Admin template management (`/settings/onboarding-templates`)

- List view filtered by role
- "New template" wizard:
  1. Pick role (or "Global default")
  2. Method: **Empty** | **Generate from role (AI)** | **Duplicate existing**
  3. Task editor with drag-to-reorder, phase tabs, type selector, assignee selector
- When a manager starts an onboarding, the template is **copied and individualised** for that plan; further edits on the source template do not propagate.

---

## 7. Core Workflows

### W1 — Start onboarding (manager)
1. Manager opens employee profile → Onboarding tab → **Start onboarding**
2. Modal: start date (default `employees.hired_at`), template (suggested by role), buddy (dropdown filtered to newhire's team)
3. On confirm: insert `onboarding_plans` + `onboarding_tasks` (with `assigned_to_employee_id` resolved from `assigned_to_role` + plan's manager/buddy/newhire and `due_date = started_at + due_offset_days`) + three `onboarding_reviews` rows
4. Welcome emails are **out of scope for MVP** — only in-app notifications fire

### W2 — Complete a task (newhire / manager / buddy)
- Click checkbox → `completed_at` + `completed_by` set
- `meeting`: also captures date/time fields
- `training`: link opens in new tab; checkbox stays interactive
- `intro_post`: modal with text editor + submit

### W3 — Conduct a review (manager, at milestone)
- Notification "Review for Anna due" → opens `ReviewCard`
- Manager fills structured form: rating (1–5), strengths, gaps, action items
- Self-reflection part sends in-app notification to the newhire with their own form
- Buddy-feedback analogous
- `completed_at` is set once all three parts are present

### W4 — Complete the onboarding
- Triggered by `auto-complete-onboarding` Edge Function (daily cron) **or** manually by manager
- Conditions: all three `onboarding_reviews.completed_at IS NOT NULL` AND `now() >= probation_end_at`
- Sets `onboarding_plans.status = 'completed'`, the newhire's next login lands on the regular default page, an activity-log entry is created
- **No skill auto-sync** — loose integration is preserved

### Permission matrix

| Action | Newhire | Manager | Buddy | Admin |
|---|---|---|---|---|
| Tick own task | ✓ | – | – | – |
| Tick manager task | – | ✓ | – | ✓ |
| Tick buddy task | – | – | ✓ | – |
| Start / complete plan | – | ✓ | – | ✓ |
| Edit template | – | – | – | ✓ |
| Write review part | self_reflection | manager_feedback | buddy_feedback | all |

---

## 8. AI: Template Generation

Single AI surface in the module. Edge Function `generate-onboarding-template`.

**Input**
```ts
{ role_id: string, language: 'de' | 'en' }
```

**Flow**
1. Function loads role (name, description, related skill-set metadata — read-only context only, never auto-converted into tasks)
2. Calls Claude API (Sonnet) with a strict tool-use schema
3. Validates response against a Zod schema
4. Returns a **suggested template preview** to the admin UI; admin accepts, edits, or discards before persisting

**Output schema**
```ts
{
  template_name: string,
  tasks: Array<{
    phase: 'day_1' | 'week_1' | 'month_1' | 'month_3',
    task_type: 'checkbox' | 'meeting' | 'training' | 'intro_post',
    title: string,
    description: string,
    assigned_to_role: 'newhire' | 'manager' | 'buddy',
    due_offset_days: number,
    link_url?: string
  }>
}
```

Prompt strategy: system prompt carries Skiru context (phases, task types, target language, examples). User prompt passes role name + description. Tool-use forces a valid JSON shape so we never parse free-form text.

---

## 9. Notifications

| Event | Recipient | Channel |
|---|---|---|
| Plan started | Newhire, Buddy | In-App |
| Task due today | Owner | Email + In-App |
| Task overdue 1 day | Owner | Email |
| Task overdue 3 days | Manager (escalation) | Email |
| Review due (day 30/60/90) | Manager | Email + In-App |
| Weekly digest (Mon 09:00) | Manager | Email |
| Onboarding completed | Newhire, Manager | In-App |

Backed by three cron Edge Functions: `daily-onboarding-notifications` (08:00 local), `weekly-manager-digest` (Mon 09:00), `auto-complete-onboarding` (daily). Email transport reuses the existing notification infrastructure where present; if a new sender is needed, this spec defers the choice (Resend / Supabase mail) to implementation.

---

## 10. i18n

New keys under `onboarding.*` in `src/lib/i18n.ts`. Examples:
- `onboarding.phases.day_1` → "Tag 1" / "Day 1"
- `onboarding.taskTypes.training` → "Training" / "Training"
- `onboarding.review.milestone.day_30` → "30-Tage-Review" / "30-day review"

AI output is generated in the requested language (the Edge Function receives `language`). Templates are stored mono-lingually — bilingual storage is explicitly deferred.

---

## 11. Testing

**Unit / Component (Vitest)**
- `TaskRow` rendering for each task type
- `PhaseGroup` collapse / expand
- `BuddyPicker` filters to the newhire's team
- `useOnboardingPlan` cache + invalidation

**Integration**
- `useStartOnboarding` produces correct plan + tasks + reviews against local Supabase
- RLS: newhire cannot read tasks belonging to other plans
- Auto-complete logic only fires when reviews + date condition both hold

**E2E (Playwright, alongside existing `e2e/` suite)**
- `e2e/onboarding-manager-flow.spec.ts` — manager starts plan, ticks a task, writes a review
- `e2e/onboarding-newhire-flow.spec.ts` — newhire logs in, lands on `/home`, completes a task
- `e2e/onboarding-template-ai.spec.ts` — admin generates a template via AI (Claude mocked)

---

## 12. Future Work (out of MVP)

- Pre-boarding portal before day 1
- IT / equipment provisioning
- Document upload with e-signature
- Compliance quizzes
- External calendar sync (Google / Outlook)
- PDF export of onboarding plan
- HR analytics dashboard
- Tight skill integration (auto-assessment from plan)
- Additional AI surfaces: buddy suggestion, weekly summary, probation summary, training recommendations, welcome email draft, intro-post draft
- Welcome email at plan start (deliberately deferred)

---

## 13. Risks & Mitigations

| Risk | Mitigation |
|---|---|
| AI generates generic / unusable tasks | Strict schema, admin preview, few-shot examples in system prompt |
| Notification fatigue | Weekly digest for managers; per-task mails go only to the owner; escalation only after 3 days |
| Internal transfer blocked by `unique` constraint on `onboarding_plans.employee_id` | Documented behaviour — cancel the old plan first; surfaced in UI with a clear message |
| Manager unfamiliar with the new tab on first run | Tooltip / empty state on the Onboarding tab explaining "Start onboarding" |
