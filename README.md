# SafeSpace

SafeSpace is an independent Thai and English wellbeing project that began as a school assignment. You can check in with your mood, try a self-care exercise, explore a soundscape or take a 21-question wellbeing assessment.

**[Open SafeSpace](https://phoomth1407.github.io/SafeSpace-ph/)** · [Interactive introduction](https://phoomth1407.github.io/SafeSpace-ph/about.html) · [App guide](docs/CURRENT_APP_GUIDE.md) · [All documentation](docs/README.md)

> SafeSpace supports self-reflection. Screening results and generated text can be wrong. For support contacts, open [Resources](https://phoomth1407.github.io/SafeSpace-ph/#/resources). SafeSpace cannot provide a diagnosis or emergency response.

## Try it as a guest

- **Home** offers seven mood choices and suggests a tool after a check-in. Open **Toolkit** to pin favorites or set a weekly goal.
- **Set a thought down** lets you write a thought and watch its letters turn into wind, water, a garden or stars. The text stays in memory during the exercise.
- **SafeSpace Sounds** opens from the headphones button. Choose **Enter Moonlit Lake** or **Start inside the cabin**. Move **Rain** from zero to full to see a clear view soften behind the drops. Mute the master volume for a silent scene.
- **Quick jump** opens with **Ctrl+K** or **⌘K** in the app. Find a page, Advanced graphics or the language chooser.

## What gets saved?

Guest mood entries stay in this browser. A guest assessment runs locally, with an optional score share. Signing in adds account check-ins, assessment history, posting, commenting and contact requests. Signed-in assessment answers can go to external AI providers. Detailed results can remain on this device.

On a shared computer, use **Settings → Shared-device privacy → Clear my data on this device**, then sign out separately. Saved sound mixes, imported audio and other preferences remain. See [what clearing removes](docs/DATA_MODEL.md#clearing-and-deletion) and [how assessments work](docs/AI.md).

## Run locally

SafeSpace uses React 18, Vite 6 and Supabase. Use Node.js 22. Set both browser values in `.env.local` for your development project before starting. Omitting them selects the public app's configured defaults. See [environment setup](docs/ENVIRONMENT.md).

```bash
npm ci
cp .env.example .env.local
# Replace the example values before starting the app.
npm run dev
```

[Contributing](CONTRIBUTING.md) covers changes and checks. [Architecture](docs/ARCHITECTURE.md) maps screens to code. [Deployment](docs/DEPLOYMENT.md) explains how GitHub Pages and Supabase releases work.

[Changelog](CHANGELOG.md) · [License](LICENSE) · [Security](SECURITY.md)
