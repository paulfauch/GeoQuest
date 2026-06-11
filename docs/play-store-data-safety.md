# Google Play — Data Safety form (GeoQuest)

Use this guide when filling the **Data Safety** section in Play Console. Answers must match [privacy-policy.html](./privacy-policy.html).

## App collects user data?

**Yes** — only when the user optionally creates an online account.

## Data types

| Data type | Collected | Shared | Purpose | Optional |
|-----------|-----------|--------|---------|----------|
| Email address | Yes (if account) | No (stored in Supabase) | Account management, cloud sync | Yes |
| User IDs | Yes (Supabase auth UUID) | No | Account management | Yes |
| App activity (game progress, scores, stats) | Yes (local always; cloud if signed in) | No | App functionality | Cloud: Yes |
| Crash logs | Yes (if Sentry DSN configured) | With Sentry | Analytics / stability | Yes |

## Data NOT collected

- Location (precise or approximate)
- Contacts
- Photos / videos
- Financial info
- Health info
- Advertising ID (unless added later)

## Security practices

- Data encrypted in transit (HTTPS)
- Users can request account deletion in-app (Profile → Delete account)
- Privacy policy URL: set in Play Console to your hosted `privacy-policy.html`

## Third-party SDKs to declare

1. **Supabase** — authentication, database
2. **Google Sign-In** — OAuth (optional login)
3. **Sentry** — crash reporting (if `EXPO_PUBLIC_SENTRY_DSN` is set in production build)

## External content (not SDK)

Flag and outline images are loaded from public CDNs at runtime (network required for those modes). No personal data is sent to flagcdn.com or GitHub.
