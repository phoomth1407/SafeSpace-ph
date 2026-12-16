# Supabase access notes

[Storage and deletion](DATA_MODEL.md) · [Function inventory](EDGE_FUNCTIONS.md) · [Deployment](DEPLOYMENT.md)

## Scope of the 16 December 2026 review

The connected SafeSpace project reported row-level security (RLS) enabled on all 15 tables listed across the public and private schemas below. This check used table metadata and migration names. No user records were read. An enabled flag alone cannot establish which operations each role can perform.

The latest applied migration reported was `20261115172949` (`allow_anonymous_community_before_profile`). The [corresponding tracked file](../supabase/migrations/20261116120000_allow_anonymous_community_before_profile.sql) has a different timestamp. Compare migration names and SQL as well as version numbers before planning a backend change.

## Access expected by the app

| Tables | App behavior to preserve |
| --- | --- |
| `users`, `private.user_birthdates` | The signed-in owner retrieves the private date through a profile function. Public author labels and admin profile views omit the full date. |
| `assessments`, `assessment_sharing_preferences` | Owners see recent scores. Shared review requires the appropriate permission and sharing flags. The review result excludes answers, narrative and full birthdates. |
| `guest_score_shares` | Optional guest submission through an Edge Function, token-based account claim and separate review operations. |
| `mood_checkins`, `user_policy_acceptances` | Each account manages its own daily check-ins and versioned acceptances. |
| `community_posts`, `community_comments` | Public reads. Posting and commenting require an account. The public anonymous label preserves the internal account link. |
| `reports`, `contact_requests` | Signed-in submissions and authorized review. The contact form does not request a returned row. |
| `emergency_resources` | Public reads and authorized management. Built-in contacts remain available if the request fails. |
| `edge_rate_limits` | Request counters used by the assessment functions. |
| `guest_assessments`, `user_private_profiles` | Also present in the inventory. Check historical use and dependencies before changing either table. |

The access descriptions follow [appClient](../src/api/appClient.js) and [tracked migrations](../supabase/migrations/). Some original schema definitions are absent from Git. Review current policies, column grants and database function permissions separately for backend changes. [Data model](DATA_MODEL.md#two-different-sharing-choices) lists the metadata returned with shared scores.
