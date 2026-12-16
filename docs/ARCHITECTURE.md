# How SafeSpace works

[Documentation index](README.md) · [User walkthrough](CURRENT_APP_GUIDE.md) · [Data model](DATA_MODEL.md)

GitHub Pages serves a React 18 and Vite 6 app and a separate static introduction. The browser runs the exercises, draws the scenery, mixes sound and scores guest assessments. Supabase provides accounts, shared data and server functions.

```mermaid
flowchart TD
  P[GitHub Pages] --> I[About page and demos]
  P --> A[React app]
  A --> L[Memory and browser storage]
  A --> C[Canvas and Web Audio]
  A --> S[Supabase client]
  S --> U[Auth]
  S --> D[Postgres and RPCs]
  S --> E[Edge Functions]
  D -->|Community changes| R[Realtime]
  R --> A
  E --> D
  E -->|Configured assessment processing| M[AI providers]
```

## Opening the app

1. [The startup script](../public/startup.js) runs before the app modules. It can retry a missing first module once while online. It skips automatic retries on sign-in callbacks. A visible retry link handles persistent failures.
2. [The entry point](../src/main.jsx) decides whether to prepare Home for the sunrise. It hands recovery fragments to [the isolated recovery client](../src/lib/supabaseClient.js) before the hash router reads the URL.
3. [App.jsx](../src/App.jsx) sets up language, theme, graphics, authentication, React Query and routing. The intro runs while the page loads. The language chooser appears when no language has been selected. Suspense covers lazy modules and a render error boundary offers a reload.
4. [Layout](../src/components/Layout.jsx) provides navigation, policy readers, profile completion and the shared sound player. Route changes trigger a short transition. The version check can prompt for an update during an open session.

See [startup and transitions](TRANSITIONS.md) for direct-link exceptions, timing and recovery.

## Route map

Paths below follow the hash in the live URL. A normal first opening can select Home before routing. Use Quick jump to reach a page after startup.

| Path | Main code | Responsibility |
| --- | --- | --- |
| `#/` | [Home](../src/pages/Home.jsx), [MoodCheckInCard](../src/components/MoodCheckInCard.jsx) | Time-of-day greeting, check-ins, suggested tools, assessment and support links |
| `#/toolkit` | [Toolkit](../src/pages/Toolkit.jsx) | Pins and weekly goal. Passes a tool choice to Home in navigation state |
| `#/assessment` | [Assessment](../src/pages/Assessment.jsx) | Eligibility, policy, draft, questions and submission |
| `#/result`, `#/result/:id` | [AssessmentResult](../src/pages/AssessmentResult.jsx) | Temporary guest result or a saved record by ID |
| `#/history` | [History](../src/pages/History.jsx) | Recent account scores, chart and individual deletion |
| `#/community` | [Community](../src/pages/Community.jsx) | Introduction, policy, public feed, account actions and live updates |
| `#/resources`, `#/resources?section=reading` | [Resources](../src/pages/Resources.jsx) | Built-in and fetched contacts, then further reading |
| `#/settings` | [SharingPreferences](../src/pages/SharingPreferences.jsx) | Profile, sharing, graphics, account deletion and device cleanup. The old `#/sharing-preferences` path redirects here |
| `#/settings/graphics` | [AdvancedGraphicsSettings](../src/pages/AdvancedGraphicsSettings.jsx) | Custom effects and frame measurements |
| `#/contact-admin`, `#/admin` | [ContactAdmin](../src/pages/ContactAdmin.jsx), [Admin](../src/pages/Admin.jsx) | Signed-in requests and permission-dependent management |
| `#/language` | [LanguageSelect](../src/pages/LanguageSelect.jsx) | Choose, confirm and return to Home |
| `#/login`, `#/register` | [Login](../src/pages/Login.jsx), [Register](../src/pages/Register.jsx) | Email and Google authentication, policy and verification |
| `#/forgot-password`, `#/reset-password` | [ForgotPassword](../src/pages/ForgotPassword.jsx), [ResetPassword](../src/pages/ResetPassword.jsx) | Request a recovery email and update the password |

## Following a request

[AuthContext](../src/lib/AuthContext.jsx) observes the session and loads the current profile. [appClient](../src/api/appClient.js) combines public profile fields with the owner's private profile, handles pending signup details and links pending guest scores. [ProfileCompletionDialog](../src/components/ProfileCompletionDialog.jsx) prompts when the username or birthdate is missing.

A call to `appClient.functions.invoke` names an adapter operation. Trace its branch before looking for a deployed function.

| Adapter operation | Next step |
| --- | --- |
| `analyzeAssessment` | Local guest scoring or the signed-in `analyze-assessment` function with fallback handling |
| `saveGuestScore` | Optional `save-guest-score` request. The browser retains a token for a later claim |
| `createCommunityPost` | Database function `create_community_post` with AI replies disabled |
| `communityInteract` | Reads and updates the Community post's heart or bump fields |
| `adminSharedAssessments` | Database function `admin_list_shared_assessments_with_segments` |

Some screens call the Supabase client directly. Examples include account mood upserts, policy acceptance, Realtime subscriptions and `delete-account`. See [assessment processing](AI.md), [function inventory](EDGE_FUNCTIONS.md) and [access notes](RLS_AUDIT.md).

## Media and graphics

[AmbientSoundPlayer](../src/components/AmbientSoundPlayer.jsx) owns the Web Audio channels, timers, levels and imported track. [MoonlitLake](../src/components/lake/MoonlitLake.jsx) opens as a dialog with the same player state. Moving indoors changes the audio path in [acoustics.js](../src/components/lake/acoustics.js) without restarting the mix.

[LakeCanvas](../src/components/lake/LakeCanvas.jsx) selects a portrait or landscape painting and schedules frames. [landscape.js](../src/components/lake/landscape.js) maps channel levels to effects. [cabin.js](../src/components/lake/cabin.js) clips scenery to the pane, blends a softened view when it rains and draws the droplets in front. A dry window skips the blur. With only fire and rain moving, the filtered scenery can be reused until the rain level changes.

[ThoughtReleaseScene](../src/components/ThoughtReleaseScene.jsx) and [thoughtPhysics](../src/lib/thoughtPhysics.js) run the four release scenes locally. [Performance settings](../src/lib/performanceSettings.jsx) supply the active graphics budget and reduced-motion state. See [frame timing](MOBILE_PERFORMANCE.md).

## Languages and the introduction

The app uses [i18n.jsx](../src/lib/i18n.jsx) plus bilingual copy in individual components. [about.html](../public/about.html) is a separate document with [its own translations](../public/about-i18n.js), chapter navigation and canvas artwork. Its demos run independently of the main routes. See [editing the bilingual About page](../CONTRIBUTING.md#editing-the-bilingual-about-page).
