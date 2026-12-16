# SafeSpace

**[Open SafeSpace](https://phoomth1407.github.io/SafeSpace-ph/)** · [How it grew](https://phoomth1407.github.io/SafeSpace-ph/about.html#timeline) · [App guide](docs/CURRENT_APP_GUIDE.md) · [All documentation](docs/README.md)

## Why I made this

SafeSpace is a digital mental wellness platform designed to help young people better understand their emotional well-being, manage everyday stress, and find a moment of peace.
Developed in Thailand as an independent student-led project, SafeSpace aims to make mental health awareness and self-care more accessible through a simple, supportive, and approachable digital experience.

We believe everyone deserves a space where they can pause, reflect, and take care of themselves without fear of judgment. Our mission is to make emotional well-being a natural part of everyday life.

## If you want to try it

You can use Thai or English and start as a guest. Pick whatever sounds good right now.

- **Check in** on Home by choosing one of seven moods. You can also pin a favorite tool or set a weekly goal in **Toolkit**.
- **Set a thought down** lets you write something that's on your mind and let the wind, river, garden or stars take it from there. The words stay in memory during the exercise.
- **Try the cabin** by tapping the headphones, then **Start inside the cabin**. Turn **Rain** all the way down for a clear view of Moonlit Lake. Bring it up slowly and watch the trees soften behind the glass.
- **Find your way around** with **Ctrl+K** or **⌘K**. Quick jump can take you straight to a page, the language chooser or Advanced graphics.

If you want to talk to someone, [Resources](https://phoomth1407.github.io/SafeSpace-ph/#/resources) lists support contacts. SafeSpace can't respond to emergencies. Screening results and generated text can be wrong.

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
