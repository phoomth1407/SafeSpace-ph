# Where SafeSpace stores data

[Documentation index](README.md) · [Assessment processing](AI.md) · [Access notes](RLS_AUDIT.md)

Browser data belongs to a browser profile on a device. An account can have a separate online record. This distinction explains why a score can follow a user to another computer while a detailed report or a saved mix stays behind.

## In the browser

| Data | Lifetime and use |
| --- | --- |
| Thought-release text | Component memory while the exercise is open. The exercise clears the thought on completion or close. |
| Assessment draft | Tab session storage, with an in-memory fallback. Includes progress, answers, age input, nationality, sharing choice and consent version. The draft is associated with the current account or guest context. |
| Latest guest result | Tab session storage or memory. The router keeps a random lookup key. The display record contains selected result fields and sharing status, excluding the answer list. |
| Detailed account assessments | Up to 20 recent results in local storage, keyed by record ID. These can include answers, age, nationality and narrative. The app fetches an accessible online row before merging cached details. |
| Pending guest score links | Up to 20 random tokens in local storage after confirmed shares. The app attempts to claim them for the signed-in account when loading the user or listing assessments. |
| Guest moods and weekly goal | Local storage, including mood factors, daily entries, the intention, weekly progress and pause state. |
| Pins, mixes and preferences | Local storage for Toolkit pins, up to 12 named mixes and preferences such as language, theme and graphics. The imported MP3 uses IndexedDB. |
| Account and startup state | The normal auth session can persist. Email verification can temporarily retain pending profile and sharing details in the tab. The recovery session stays in memory. The intro completion flag belongs to the tab. |

See [devicePrivacy.js](../src/lib/devicePrivacy.js), [assessmentDraft.js](../src/lib/assessmentDraft.js), [appClient.js](../src/api/appClient.js) and [the sound player](../src/components/AmbientSoundPlayer.jsx).

## In Supabase

| Data | How the app uses it |
| --- | --- |
| `users`, `private.user_birthdates` | The profile holds the username and role. The account's full birthdate is separate. The owner uses `get_my_private_profile` and `save_my_profile`. |
| `mood_checkins` | A signed-in check-in is inserted or updated for the user and local date. |
| `user_policy_acceptances` | The assessment and Community screens check the accepted version for the account. The sign-in policy also has a browser acknowledgement. |
| `assessments` | Main wellbeing records carry score, level and processing/consent metadata. The separate PHQ-9 endpoint can store structured answers and result fields. |
| `guest_score_shares` | Optional guest score, level, language, creation time, claim-token hash and claim state. The original token travels with the save request. The server hashes it before storage. |
| `assessment_sharing_preferences` | Account-level choice about administrator access to shared scores. |
| `community_posts`, `community_comments` | Public-facing content linked internally to the author. A public anonymous label keeps the username off the item. |
| `reports`, `contact_requests` | Signed-in submissions and authorized review. |
| `emergency_resources` | Remote entries supplement the built-in Resources list. |
| `edge_rate_limits` | Server-side request counters. |

The project also lists `guest_assessments` and `user_private_profiles`. The current guest share and private birthdate paths above use separate tables. The [access notes](RLS_AUDIT.md) list the tables observed during the review.

## Two different sharing choices

**Guest score sharing** sends the score, level, language and a random claim token. No assessment answers or birthdate are included in that request. A later sign-in on this browser can associate a pending score with that account. On a shared computer, clear pending links before handing the browser to someone else.

**Account score sharing** is a separate opt-in. The [tracked review function](../supabase/migrations/20261115131622_community_roles_pinning_tester_permissions.sql) checks the caller's permissions, the record's sharing flag and the account preference. Its result includes score and level, record and creator IDs, date, screening type, analysis source, language and grouping flags for age and nationality. The flags depend on the data available for that record. The result excludes full birthdates, answers and narrative text.

## Clearing and deletion

| Action | Effect | What remains |
| --- | --- | --- |
| **Settings → Shared-device privacy → Clear my data on this device** | After confirmation, removes local assessment details, drafts, guest results, pending claim links, guest moods and the weekly goal for everyone using this browser profile. | Sign-in, online records and submitted shares, preferences, pins, mixes and imported audio. |
| **Sign out** | Ends the signed-in session. | Local wellbeing data can remain. Use device clearing separately. |
| **Delete a regular assessment in History** | Removes the online record and its cached details in this browser. | Other assessments and any copies on other devices. Claimed guest scores have no individual delete control in History. |
| **Remove a mix or MP3 in Sounds** | Removes that local mix or imported track. | Other mixes and account records. |
| **Delete account in Settings** | Requires confirmation. Requests deletion of supported account data and the Auth user. The client also attempts to clear matching local assessment details and sign out. | Unrelated browser data, unclaimed guest data, imported sounds, provider logs and backups can remain. |

Device clearing uses a reset marker so other tabs can discard stale results and drafts. Restored tabs check the marker again. If a browser blocks removal, the app warns that some data may remain. Browser site-data controls have a wider scope and can also remove preferences and sessions.
