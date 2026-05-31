# Contributing to Skiru

Thanks for your interest in contributing! Here's how to get started.

## Development Setup

1. Fork and clone the repo
2. Follow the [Getting Started](README.md#getting-started) instructions
3. Create a branch for your work: `git checkout -b feat/my-feature`

## Pull Requests

- Keep PRs focused on a single change
- Write descriptive commit messages using [Conventional Commits](https://www.conventionalcommits.org/) (`feat:`, `fix:`, `chore:`, `docs:`)
- Ensure `npm run build` and `npm test` pass before submitting
- Add tests for new functionality where applicable

## Code Style

- TypeScript is required for all source code
- We use ESLint — run `npm run lint` to check
- Tailwind CSS for styling (no CSS modules or styled-components)

## Reporting Issues

- Use [GitHub Issues](https://github.com/schwarzbr0t/skiru/issues) to report bugs or request features
- Include reproduction steps, expected behavior, and actual behavior
- Screenshots are welcome for UI issues

## Permission Model

The app has two separate role systems that interact in RLS policies:

### Org Roles (`owner` | `admin` | `member`)

Control organization-level permissions:

| Role | Invite members | Remove members | Manage settings | Assess anyone |
|---|---|---|---|---|
| **Owner** | Yes | Yes (except owners) | Yes | Yes |
| **Admin** | Yes | Yes (except owners) | Yes | Yes |
| **Member** | No | No | No | No |

Stored on `profiles.org_role` and `org_memberships.role`.

### Manager Hierarchy (`is_manager` + `manager_id`)

Controls data visibility and assessment permissions:

- **Managers** see all employees in their org and can assess their direct/transitive reports
- **Non-managers** see only their own profile and can self-assess

The `all_subordinates(mgr_id)` function resolves transitive reports (manager of managers).

### Assessment Types (`self` | `manager` | `peer`)

| Type | Who can create | Visibility |
|---|---|---|
| **Self** | The employee themselves | Manager + self |
| **Manager** | Direct/transitive manager, or org admin/owner | Manager + employee |
| **Peer** | Invite-only — employees invite specific peers to rate them | Manager + both peers |

### Key interactions

- Org admins/owners bypass the manager hierarchy for assessments
- Manager visibility is transitive (a VP sees all reports down the chain)
- RLS policies are spread across multiple migrations — search for `CREATE POLICY` to find them all

## Database Changes

- Add new migrations in `supabase/migrations/` with a timestamped filename
- Update `supabase/seed.sql` if new tables need demo data
- Ensure Row-Level Security policies are in place for new tables

## Edge Functions

- Edge Functions run on Deno (Supabase Edge Runtime)
- Always verify authentication before processing requests
- Restrict CORS origins — do not use `'*'`
