# Supabase Edge Functions

[Architecture](ARCHITECTURE.md) · [Assessment processing](AI.md) · [Deployment](DEPLOYMENT.md)

Supabase reported these seven functions active on **16 December 2026**. Version and JWT columns come from deployed metadata. The usage notes follow the current frontend and [tracked sources](../supabase/functions/). A deployment version alone does not confirm that its source matches Git.

| Deployed name | Version | Verify JWT | Current use |
| --- | ---: | --- | --- |
| `analyze-assessment` | 17 | Yes | Main signed-in wellbeing submission |
| `save-guest-score` | 1 | No | Optional guest score submission |
| `delete-account` | 1 | Yes | Signed-in deletion from Settings |
| `analyze-phq9` | 5 | Yes | Separate nine-answer endpoint with no current questionnaire screen |
| `analyze-community-post` | 7 | Yes | Optional analysis path exposed by the adapter. The regular composer uses a database function |
| `analyzeCommunityPost` | 4 | Yes | Older compatibility endpoint. The similarly named adapter operation invokes the hyphenated function |
| `communityInteract` | 3 | Yes | Deployed endpoint. The adapter handles current heart and bump actions through post reads and updates |

## Calls made by the current screens

**Signed-in assessment.** [analyze-assessment](../supabase/functions/analyze-assessment/index.ts) validates a bounded JSON request, 1–100 answer objects, explicit consent and a policy version. The current questionnaire sends 21. Version 17 uses the browser’s weighted fallback. Deploy the adjacent `assessmentScoring.js` and `assessmentQuestions.js` modules with `index.ts` whenever the questionnaire or scoring changes. The function checks the caller and uses the account's private profile for age eligibility. The tracked wellbeing and PHQ-9 functions call `consume_rate_limit` with five requests per 60 seconds per user and endpoint. See [AI and fallbacks](AI.md) for how the browser handles the response.

**Guest sharing.** [save-guest-score](../supabase/functions/save-guest-score/index.ts) accepts a bounded score, allowed level, language and random claim token. It stores a hash of the token. The authenticated browser later calls the `claim_guest_score` database function. Guests do not need to submit their answer list to share a score.

**Account deletion.** [delete-account](../supabase/functions/delete-account/index.ts) takes the account ID from the authenticated caller, removes supported account records and deletes the Auth user. [Settings](../src/pages/SharingPreferences.jsx) handles confirmation, local cache cleanup and sign-out. [Device clearing](DATA_MODEL.md#clearing-and-deletion) is a separate browser action.

## Checking a change

1. Find the screen and trace its operation through [appClient.js](../src/api/appClient.js) or its direct Supabase call. A UI operation name can map to a database function, browser code or a different deployed name.
2. Compare the tracked source with the deployed revision before assuming a fix is live. For example, the December assessment prompt change concerning in-app contact buttons needs a separate function release.
3. Keep provider credentials server-side. Check the expected authentication setting and request and response fields when releasing a function. Record the observed version here after deployment.
