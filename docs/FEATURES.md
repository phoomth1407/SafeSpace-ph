# SafeSpace features

[App guide](CURRENT_APP_GUIDE.md) · [How the app works](ARCHITECTURE.md) · [All docs](README.md)

## Home and Toolkit

The Home greeting and lake illustration follow the device clock. Morning begins at 05:00, afternoon at 12:00, evening at 17:00 and night at 21:00. The scene updates on the hour and when you return to the tab.

- **Daily check-in** offers Great, Good, Okay, Worried, Sad, Stressed and Heavy. Choose an optional factor, save the check-in and see the current week, streak and suggested tool. A new local day starts a fresh check-in. Guests save moods in this browser. Accounts save them online.
- **Quick access** in Toolkit lets you pin breathing, grounding, thought release and Sounds. Opening an exercise there takes you to Home with that tool open.
- **A gentle goal** tracks a personal intention and weekly target. Log steps manually, pause or resume without losing this week's count. A new week starts on Monday. Goals and pins stay in this browser, even when signed in.

## Self-care exercises

| Tool | What happens |
| --- | --- |
| Breathe with me | Choose a 4–4–4–4, 4–7–8 or 5–5 rhythm. The orb follows the phases. Switching tabs pauses the exercise until you resume. |
| Come back to the present | Follow a 5–4–3–2–1 grounding exercise through the senses. |
| Set a thought down | Notice a feeling, write a thought, then choose wind, river, garden or starlight. Drag a finger or pointer through the letters to stir them. Pause, replay or skip the animation. |

The thought exercise draws the letters locally. It clears the text when you leave the scene or close the exercise. It does not save the text or send it to a server. Reduced motion shows a still scene with **Continue** available immediately.

## SafeSpace Sounds and Moonlit Lake

The headphones button opens one player shared across the main app pages. Use the **Deep Focus**, **Rainy Cabin**, **Zen** or **Sleep** presets, adjust individual levels or save up to 12 named mixes. Timers are available for 15, 30 or 60 minutes. One imported MP3 up to 30 MB can stay in the browser. A saved mix stores levels, so replacing the file changes which track the imported channel plays.

**Rainy Cabin** is a sound preset. **Start inside the cabin** selects the indoor view. **Enter Moonlit Lake** opens outdoors. Both views use the player's current mix. A fresh player starts with Rain at 22% and master volume at 60%.

| Channel | What you see or hear |
| --- | --- |
| Rain | Outside, drops fall and splash on the lake. Inside, 0% gives a clear window. Increasing Rain progressively blurs the scenery and adds drops that fade where they land. |
| Ocean | Waves move the reflections. |
| Forest Breeze | Leaves drift across the scene. |
| Fireplace | The outdoor cabin glows and the chimney comes to life. Indoors, the stove lights up. |
| Soft Resonance | Rings spread from the moon and its reflection. |
| Lo-Fi | An aurora moves across the sky. |
| Imported MP3 | Shooting stars appear while the imported channel is turned up. |

- **Change viewpoint** by clicking or tapping the lit cabin or focusing **Enter cabin** and pressing **Enter**. **Back to lake** returns outdoors. Rain, Ocean and Forest Breeze soften indoors, and the stove gains a room sound. The sliders keep their values.
- **Mix sounds** changes the same channels as the player. A channel at zero removes its effect. Mute the master volume to watch silently. Pause stops playback and motion. Hide controls with the eye button and bring them back with a tap, click or **Tab**.
- **Fullscreen** is requested on entry. The scene fills the browser viewport if fullscreen is unavailable. **Exit** or **Esc** returns to the player. Playback started by entering the scene stops on exit. A previously playing mix continues unless you pause it.
- **Graphics quality** updates the same preference as Settings. Hidden tabs stop drawing. Reduced motion shows a still frame that responds to the sliders.

## Assessment and History

The wellbeing assessment has 21 questions in both languages. Its seven sections cover the individual, bullying, family, study, friends and society, health and nutrition, and life skills and emotions. The age field accepts 13 through 120. Accounts use a private birthdate. Both languages ask for nationality. The policy step covers agreement and explicit consent to processing sensitive answers.

Mali can wave back, show another message or be hidden. An unfinished draft can resume in the same tab after Back or reload if the user and policy version still match.

Guest scoring runs locally. The result distinguishes a private result, a confirmed score share and an unconfirmed share. Account assessments can use AI. [Assessment processing](AI.md) explains the fallback paths and the separate PHQ-9 endpoint.

**History** requires sign-in. It shows a trend chart and up to 20 recent entries including claimed guest scores. Regular assessments can be reopened or deleted. A claimed guest score has no detailed assessment attached. [Storage and deletion](DATA_MODEL.md) explains why details can differ between browsers.

## Community and support

- Follow the introduction and review the Community Policy when prompted. Guests can read public posts. Sign in to post or comment. A username or anonymous label controls the public name. The account remains linked internally.
- Search and filter posts, react, bump and report content. Realtime updates refresh the feed. Ordinary accounts can make two successful regular posts per rolling 30 minutes. Announcements use a separate path.
- Translation starts on request. A ready browser translator can process a post locally. Otherwise the app sends the post text to MyMemory. Ordinary posting uses the database directly with AI replies disabled.
- **Contact Admin** requires sign-in. Admin and tester views depend on role and granted permissions. They can include moderation, announcements, pinning, resource management, reports, contact requests and shared score review.
- The Resources page shows built-in contacts during loading and network failures. Server entries add other contacts. Reference sources include [Childline Thailand](https://www.childlinethailand.org/), [Thai Red Cross](https://th.aidsid.or.th/consulting-service/) and the [Social Security Office](https://www.sso.go.th/wpr/assets/upload/files_storage/sso_th/b951cd564ed045490bd54c51be999131.pdf).

## Keyboard navigation

| Keys | Action |
| --- | --- |
| **Ctrl+K** or **⌘K** | Open Quick jump from the app shell. The shortcut leaves text fields and dialogs alone. |
| **↑** / **↓**, **Enter**, **Esc** | Select a search result, open it or close Quick jump. |
| **Tab** and **Shift+Tab** | Move through controls. Use the skip link at the top to reach main content. |
| **Arrow keys**, **Home**, **End** | Move focus within the navigation. Press **Enter** to follow a link. |
| **Page Up** / **Page Down** | Scroll focused policy text. |

## Settings and the introduction

Use the globe to switch Thai and English, or find **Choose language** in Quick jump. Light and dark themes, graphics preferences and language are device settings.

- **Graphics & performance** offers Auto, Low, Balanced, High, Ultra and Advanced. [Frame timing](MOBILE_PERFORMANCE.md) is available here and in Advanced graphics. Only mobile Auto lowers quality based on measurements.
- **Desktop mode** on phones switches to the wider PC layout. This can make text and controls appear smaller.
- **Shared-device privacy** is at the bottom of Settings for both guests and account holders. [Check what clearing removes](DATA_MODEL.md#clearing-and-deletion) before using it.
- Profile, optional score sharing and account deletion require sign-in. Read the [SafeSpace](SAFESPACE_POLICY.md), [Assessment](ASSESSMENT_POLICY.md) and [Community](COMMUNITY_POLICY.md) policies from the footer.

The [interactive introduction](https://phoomth1407.github.io/SafeSpace-ph/about.html) is a separate bilingual page. Scroll or choose a chapter to follow the folded-paper artwork. You can pause the motion and still use the links and demos.
