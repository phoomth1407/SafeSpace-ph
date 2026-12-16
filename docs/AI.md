# Assessment processing and AI

[App guide](CURRENT_APP_GUIDE.md) · [Storage and deletion](DATA_MODEL.md) · [Function inventory](EDGE_FUNCTIONS.md)

The assessment on Home is a **21-question wellbeing screening** in seven sections. It produces a score, level and suggestions. The scoring method depends on the session and the availability of the analysis service. A result can be wrong and cannot establish a diagnosis.

## What happens when you submit?

| Path | Processing | What you can reopen |
| --- | --- | --- |
| Guest | The browser runs the local scoring code. A separate optional request can save a guest score. | The latest result in this tab. A claimed score can appear in account History without the full report. |
| Signed in, analysis succeeds | The browser sends answers and context to `analyze-assessment`. Configured providers can process question and answer text with age context. | The online score record and any detailed result still cached in this browser. |
| Signed in, analysis unavailable | The function or the browser can calculate a fallback. Saving to account History still requires a database connection and a successful write. | A successfully saved record, with any locally cached details. |

[Assessment.jsx](../src/pages/Assessment.jsx) builds the submission from [the bilingual question set](../src/lib/assessmentQuestions.js). It includes the selected language, age, nationality, sensitive-data consent and policy version. [appClient.js](../src/api/appClient.js) selects the processing path using the current account.

### Guest path

[Local scoring](../src/lib/assessmentScoring.js) uses weighted responses and rules. It does not call an AI provider. The app keeps an eligible draft in the tab while you answer. On completion it clears the draft and stores selected display fields under a temporary key.

If the guest opts in, a separate `save-guest-score` request sends score, level, language and a random token. A failed or unconfirmed share still leaves the local result available. [Guest sharing and administrator sharing](DATA_MODEL.md#two-different-sharing-choices) are independent decisions.

### Account path

The [tracked analysis function](../supabase/functions/analyze-assessment/index.ts) checks the request, signed-in identity, consent, private birthdate and rate limit. It prepares a local result, tries OpenAI when configured and can try Gemini if the primary path does not succeed. It checks the returned language and result fields.

The account record contains the score, level, screening type, language, analysis source and consent metadata. The detailed analysis goes back to the browser. The browser can also cache the original answers and context.

Version 17 of the function imports the same fallback scorer and questions as the browser. Results and History read the stored score and level. If cached details disagree, they are ignored. An earlier fallback could assign 25 based only on completion. Older offline scores of 25 are flagged because the database cannot distinguish that path from genuine browser scores of 25. If the invocation fails, the adapter attempts a locally scored insert. These paths explain the offline-model label. That label alone cannot tell you whether an earlier network request occurred.

## Other endpoints and translation

- **PHQ-9** has a separate [server function](../supabase/functions/analyze-phq9/index.ts). It accepts nine answers, calculates a score out of 27 and can use OpenAI for explanatory text. It stores structured answers and result fields. The current [route list](../src/App.jsx) and assessment page do not offer this as a second questionnaire.
- **Community** posts go through `createCommunityPost` and the `create_community_post` database function with AI replies disabled. A deployed analysis endpoint exists separately.
- **Translate** on a post is an explicit action. [CommunityTranslation](../src/components/CommunityTranslation.jsx) uses an available browser translator or sends text to MyMemory. Changing SafeSpace's interface language is separate from requesting a post translation.

Read the [Assessment Policy](ASSESSMENT_POLICY.md) and [Community Policy](COMMUNITY_POLICY.md) for the policy text. The descriptions above follow repository code reviewed on 16 December 2026. Server deployments have their own release cycle.
