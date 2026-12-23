# Security Policy

## Supported versions

| Version | Supported |
|---|---|
| 0.1.x (current) | ✅ |

## Reporting a vulnerability

Please **do not** report security vulnerabilities through public GitHub issues.

Instead, report privately by emailing: **jawadulhadicc@gmail.com**

Include (where possible):
- A description of the vulnerability and its impact
- Steps to reproduce / proof of concept
- Affected endpoints, modules, or files

You can expect an acknowledgment within 72 hours and a status update as the issue is
triaged and remediated.

## Security notes for this project

- Never commit `.env` or secrets. Rotate any credential that is accidentally exposed.
- Use strong `JWT_SECRET` values in non-dev environments.
- Disable `DB_SYNCHRONIZE` outside local development; use migrations.
- Enforce tenant isolation and RBAC on every endpoint (server-side).
- Use TLS/SSL for database connections in production (`DB_SSL=true`).
