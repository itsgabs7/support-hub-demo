# Source audit and isolation decisions

## Review scope

The reference was the default branch of the private repository, inspected in a temporary clone without running the application or connecting to its databases or providers. The source commit is recorded in the local delivery report. The public-facing demo is a separate Git repository. This audit describes architecture and data categories without recording account identities, credentials, addresses, or private endpoints.

## Original architecture

| Area | Reference implementation | Demo boundary |
| --- | --- | --- |
| Frontend | HTML, CSS and browser JavaScript. Separate entry points for the full application, sign-in, document requests and the PostgreSQL pilot. Shared navigation, themes, responsive views, and client-side document components. | Preserve the approved layout, interaction patterns and visual styling. Replace operational copy, branding and fixtures. |
| HTTP and persistence | A Node.js HTTP server serves static pages and JSON APIs, backed locally by SQLite. The application includes edit conflict checks, change history, recoverable deletion and Server-Sent Events. | Run with local browser state and synthetic data. No production endpoints, sockets, database drivers or cross-visitor event stream are needed. |
| Authentication | Optional local access or Google OAuth configuration. Account/session storage enforces active account checks, administrator and member access, a read-only role, and restricted administrative actions. Local credential handling uses scrypt and stores session digests. | Provide a clearly marked guest experience with private local demo state. The visitor control grants no enterprise permission. |
| External services | The source includes Google identity, multiple AI provider adapters, voice/avatar integration, a mail-reporting path, and third-party frontend assets. | Generate local synthetic output. Keep real email, OAuth, network AI, media-provider credentials and operating integrations out of the build. |
| Configuration | Package and lock files, an environment-variable template, Vercel and alternate hosting configuration, local bootstrap scripts, backup and reporting scripts, test fixtures and database migration/import utilities. | Use an independent build and configuration. Runtime environment secrets and operating scripts remain outside the demo. |
| Dependencies | Source runtime packages include a PostgreSQL client, Google client libraries, mail transport and a voice/avatar client. Its validation and bundling use Node tests, esbuild and temporary PostgreSQL-compatible test tooling. Bundled browser packages support document preview and archive handling. | Review only the dependencies and assets required by the new demo. Dependency and build audits apply to the demo, independently from the source lockfile. |

## PostgreSQL pilot

The reference deploys a partial homologation pilot as a bundled Node function. It requires a separate PostgreSQL connection and an existing prepared schema. Google OAuth and the configured HTTPS origin are mandatory in that path. It validates schema availability before accepting logins and routes only the listed pilot APIs and static assets.

The pilot covers account and session access, support tasks, return records and attachments, technical sheets and document requests, and archive/restore flows. It also packages team chat assets and prepares the corresponding database tables. Route coverage is intentionally limited. Full application parity for calendar, reminders, AI workflows, and returns analytics is not established by the pilot.

The demo uses browser persistence because it has no shared mutation surface, hosted credentials, or database maintenance. An independent PostgreSQL deployment could support cross-device persistence, with the additional work of identity, tenant-bound row access, migrations, secret rotation, and service limits. Vercel Functions could keep backend rules server-side, but would still need isolated storage or a deliberate stateless design plus abuse controls. The static demo can be built and inspected independently before any deployment.

## Content excluded from reference import

- Database files, datasets, backups, operational exports and logs.
- Original environment and deployment configuration, authentication services, exports, migration helpers, backup/reporting scripts and integration clients.
- Customer and employee information, correspondence, real operational fixtures, contact details, internal infrastructure references, and proprietary workflow instructions.
- Original enterprise marks and unapproved third-party imagery, photos, documents, attachments, fonts and binary assets.
- Git data, local agent settings and developer diagnostics.

The tracked environment template and operating scripts were reviewed as sensitive categories even where the repository ignores live data. A clean ignore file alone does not establish safe publication. The final release review must cover the files actually staged, generated outputs, and image or document metadata. Rights to publish the derived interface and associated materials require explicit confirmation before making the repository public.
