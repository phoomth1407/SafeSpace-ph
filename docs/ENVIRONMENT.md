# SafeSpace environment setup

[Contributing](../CONTRIBUTING.md) · [Deployment](DEPLOYMENT.md) · [Documentation index](README.md)

## Local frontend

Use Node.js 22 with the committed lockfile. From the repository root, create a local environment file if you do not already have one.

```bash
npm ci
cp .env.example .env.local
```

Replace both placeholders in `.env.local` with values for your development project, then run `npm run dev`. Restart Vite if you change these values.

| Variable | Purpose |
| --- | --- |
| `VITE_SUPABASE_URL` | Project URL for Auth, database requests, Realtime and function calls |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Browser-visible key for the same project |
| `VITE_APP_VERSION` | Build identifier. GitHub Actions supplies the commit SHA. Local development normally leaves it unset |

[The browser client](../src/lib/supabaseClient.js) has public project defaults for missing or empty Supabase values. Leaving the variables unset can connect a local build to the public app's backend. The [example file](../.env.example) contains placeholders. A new database will need the required schema and functions before account features work.

The visible Google sign-in button uses the Supabase Google provider. Configure the provider and the app's redirect URL for the environment you are testing. The standalone Google One Tap component has its own client-ID option and is outside the current sign-in route.

## Server configuration

Values prefixed with `VITE_` can reach the browser. Keep private credentials out of that namespace, static files and Git. The tracked functions use these server-side settings.

| Name | Consumer |
| --- | --- |
| `OPENAI_API_KEY`, `OPENAI_MODEL` | OpenAI analysis when configured, with an optional model override |
| `GEMINI_API_KEY` | Secondary provider for the wellbeing analysis function |
| `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY` or `SUPABASE_ANON_KEY` | Functions that use the caller's authenticated context |
| `SUPABASE_SERVICE_ROLE_KEY` | Server-side operations in account deletion and optional guest score storage |

See [Edge Functions](EDGE_FUNCTIONS.md) for the deployed inventory. The frontend build and the standalone About page need no AI provider secrets.
