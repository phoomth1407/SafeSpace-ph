# SafeSpace Features

Frontend reviewed on 12 December 2026. The last documented Supabase inventory is from 18 November 2026.

## Home and self-care
- Seven mood choices, an optional factor, a weekly view and a streak. Guests save check-ins in the browser. Signed-in users save them to their account.
- Toolkit pins, weekly goals, saved sound mixes and an optional custom audio track use device storage.
- Wellbeing assessment, screening, resource, and saved-tool shortcuts.
- Breathing, grounding, worry-release, and browser-generated ambient sound.
- Thai/English, light/dark themes, reduced motion, and performance settings.
- On first visit, choose Thai or English and confirm. Reopen the sunrise screen with **Choose language** in Quick jump or at [#/language](https://phoomth1407.github.io/SafeSpace-ph/#/language).
- In **Set a thought down**, choose wind, river, garden or starlight. Move a finger or mouse through the scene to stir the particles. Pause, replay or skip at any point. Reduced motion gives a still scene with an immediate Continue button.
- The exercise draws the letters locally and clears the text when you leave the scene or close the exercise. It never writes the thought to browser storage or sends it to the server.

## Moonlit Lake

Open **SafeSpace Sounds** with the headphones button, then choose **Enter Moonlit Lake**. The scene requests fullscreen on desktop and mobile. It fills the browser viewport if fullscreen is unavailable. Use **Exit** or **Escape** to go back. Playback that started on entry stops on exit. If a mix was already playing, it continues unless paused.

- Choose **Start inside the cabin** in Sounds to open directly indoors. From the lake, tap the lit cabin or focus **Enter cabin** and press Enter. **Back to lake** takes you outside without changing your mix or leaving fullscreen.
- Indoors, the lake looks softly blurred through the window. Drops hit the glass and fade in place. Turn up Rain for more drops or set it to zero to clear them. The stove follows the Fireplace slider and the weather sounds softer through the glass. Music and imported tracks keep their original sound.
- **Mix sounds** uses the same levels as the regular player. Set a channel to zero to clear its effect. Rain makes drops and splashes, Ocean moves the reflection, Forest Breeze carries leaves, Fireplace lights the cabin and chimney, Soft Resonance makes rings and Lo-Fi paints the aurora. A locally imported track adds shooting stars.
- Mute the master volume to keep watching silently. Pause stops both playback and movement. The eye button hides controls until a tap, click or keyboard action.
- The graphics selector updates the same preference as Settings. Quality limits the canvas resolution, animation rate and detail. Reduced motion draws a still scene that responds to the sliders. Hidden tabs stop drawing.

## Keyboard navigation

- Press **Ctrl+K** (**⌘K** on Mac) or choose the search icon in the app header. Type a page name, use **↑** and **↓** to select it and press **Enter** to open it. **Esc** dismisses Quick jump. The shortcut stays inactive in text fields and open dialogs.
- Press **Tab** at the top of a page and **Enter** to skip to the main content. **Tab** and **Shift+Tab** move forward and back through controls.
- In the main navigation, use the arrow keys, **Home** or **End** to focus a link and **Enter** to follow it. Use **Page Down** and **Page Up** to scroll focused policy text.

## Shared devices and graphics

- At the bottom of Settings, guests and account holders can choose **Clear my data on this device**. The confirmation covers everyone using the same browser profile. It removes cached assessment details, drafts, guest results, pending guest score links, guest moods and weekly goals. Open SafeSpace tabs reset their local views. Sign out separately on a shared device.
- Account history, previously shared scores, sign-in, preferences, pins, mixes and uploaded audio remain. Clear site data through the browser to remove other browser storage.
- Graphics & performance and Advanced graphics show browser frame timing on desktop and mobile for every graphics mode. Only mobile Auto adjusts effects based on these readings. See [mobile measurements](MOBILE_PERFORMANCE.md).

## Assessment and history
- General wellbeing assessment with age context, policy acknowledgement, and sensitive-data consent.
- Signed-in assessments require a saved private birthdate; server-side logic checks eligibility from that profile.
- Both interface languages ask for nationality. Unfinished drafts can resume in the same tab after reload.
- The latest guest result can survive a reload in tab session storage. Browser history contains only a random reference. Optional sharing sends the score, level, language and a random claim token. The server records the date and token hash for later claiming. The result screen distinguishes private, confirmed and unconfirmed shares.
- Signed-in users can review scores in History and delete records. Full wellbeing result details use a browser-local cache.
- A separate authenticated PHQ-9-style screening flow.
- Admin sharing is an opt-in for risk score and risk level; answers and written responses are excluded.

## Community and support
- Public Community reading; signed-in posting/commenting after Community Policy acceptance.
- Username or anonymous author label; incomplete profiles default to anonymous.
- Reactions, bumping, search/filter, reports, moderation, pinning, and Realtime updates.
- Controlled database-side post creation and rolling limits.
- Post translations start on request. The app uses a ready browser translator when available. Otherwise it sends the post text to MyMemory.
- The Resources page shows built-in contacts during loading and network failures. Server entries add other contacts. Reference sources include [Childline Thailand](https://www.childlinethailand.org/), [Thai Red Cross](https://th.aidsid.or.th/consulting-service/) and the [Social Security Office](https://www.sso.go.th/wpr/assets/upload/files_storage/sso_th/b951cd564ed045490bd54c51be999131.pdf).

## Accounts and app shell
- Email/password and Google sign-in; reset/verification flows where configured.
- Welcome profile-completion dialog when username or birthdate is missing; Settings has the same profile controls.
- Admin/tester tools for permitted moderation, resource, report, support, and score-review tasks; account deletion.
- React/Vite with `HashRouter` for GitHub Pages, lazy routes, a session preloader, and separate in-app transitions.
- Standalone [project introduction](../public/about.html).

SafeSpace is screening/support, not diagnosis or emergency care. AI can be wrong and Community content is user-generated. Read [SafeSpace Policy](SAFESPACE_POLICY.md), [Assessment Policy](ASSESSMENT_POLICY.md), and [Community Policy](COMMUNITY_POLICY.md).
