# Testing and releasing SafeSpace

[Environment setup](ENVIRONMENT.md) · [GitHub Actions](https://github.com/phoomth1407/SafeSpace-ph/actions) · [Documentation index](README.md)

## Local checks

After [setting up the frontend](ENVIRONMENT.md), run these commands with Node.js 22.

```bash
npm test
npm run lint:a11y
npm run build
npx playwright install chromium
npm run test:e2e
```

`npm test` runs the JavaScript type check before Vitest. The accessibility lint command allows zero warnings. [Playwright](../playwright.config.js) starts the Vite preview server on port 4173 and tests the built files. Rebuild after source changes and stop any stale preview server first.

For a focused run after building, use `npm run test:e2e -- lake.spec.js` or replace the filename with one from [the browser suite](../tests/e2e/).

## What publishes

[The workflow](../.github/workflows/test.yml) installs locked dependencies and runs tests, accessibility lint, a production build and the Chromium suite. The step called **Slow-network browser smoke test** runs the full Playwright suite. Pull requests stop after checks. Successful pushes to `main` upload the tested `dist/` and deploy it to GitHub Pages.

The build uses relative asset paths. The main app uses hash routes under [the project URL](https://phoomth1407.github.io/SafeSpace-ph/). [The introduction](https://phoomth1407.github.io/SafeSpace-ph/about.html) ships from `public/` with its translations, fonts and artwork.

Actions sets `VITE_APP_VERSION` to the commit SHA and writes that same value to `dist/version.json`. The production app checks on load and about once a minute. A mismatch offers **Update SafeSpace**. A failed check leaves the app usable. See [startup recovery](TRANSITIONS.md#startup-recovery).

## Release checks by feature

| Area | What to check | Browser tests |
| --- | --- | --- |
| Opening and navigation | Try a fresh tab, both languages, Skip, reduced motion, Quick jump and a missing first module | [Intro](../tests/e2e/intro.spec.js), [startup](../tests/e2e/startup.spec.js), [keyboard](../tests/e2e/keyboard.spec.js) |
| Daily use | Try a guest check-in, paused weekly goal and each release scene | [Moods](../tests/e2e/mood-checkin.spec.js), [self-care](../tests/e2e/self-care.spec.js), [thought release](../tests/e2e/thought-release.spec.js) |
| Sounds | Enter indoors and outdoors, rotate, hide controls and move Rain from zero to full and back | [Lake](../tests/e2e/lake.spec.js) |
| Data and access | Resume a draft, check guest share states and clear local data across tabs with test data | [Drafts](../tests/e2e/assessment-continue.spec.js), [guest results](../tests/e2e/guest-support.spec.js), [device settings](../tests/e2e/device-settings.spec.js) |
| Accounts | Check verification, recovery and Google consent. These tests simulate service responses | [Email](../tests/e2e/email-auth.spec.js), [Google](../tests/e2e/google-signup.spec.js) |
| Public pages | Try post translation, the Resources fallback, both About languages and paused artwork | [Translation](../tests/e2e/community-translation.spec.js), [About](../tests/e2e/about.spec.js) |

## Auth callbacks and Supabase releases

The hosted Auth redirect base is `https://phoomth1407.github.io/SafeSpace-ph/`. The recovery email must return the session fragment to the base URL. An isolated in-memory client processes the fragment before the router opens `#/reset-password`. Refreshing that form requires a fresh link. Successful recovery offers a return to sign-in.

Signup and recovery share password validation and a best-effort breach check. The browser sends a five-character hash prefix to the Pwned Passwords range API. The browser tests do not send a real email.

Pages publishes frontend files only. Compare [deployed functions](EDGE_FUNCTIONS.md) and [migration metadata](RLS_AUDIT.md) with tracked source before a backend release. Rollbacks of frontend files leave database state and deployed functions unchanged.
