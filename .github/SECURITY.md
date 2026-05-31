# Security Policy

## Reporting a Vulnerability

If you discover a security vulnerability, please report it responsibly:

1. **Do not** open a public GitHub issue
2. Email **info@novalutions.de** with the subject "Skiru Security"
3. Include a description of the vulnerability and steps to reproduce

We will acknowledge receipt within 48 hours and aim to provide a fix or mitigation plan within 7 days.

## Supported Versions

| Version | Supported |
|---------|-----------|
| 0.1.x   | Yes       |

## Security Practices

- All database access uses Row-Level Security (RLS) with organization-scoped policies
- Edge Functions verify authentication before processing requests
- CORS is restricted to known origins
- No secrets are committed to the repository — use environment variables
- Supabase Auth handles password hashing and session management
