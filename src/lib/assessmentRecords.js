// Risk labels, scores and identity always come from the persisted row.
// An older device cache may include a different model's explanation.
export function mergeSavedAssessment(saved, cached) {
  if (cached.risk_level !== saved.risk_level || Number(cached.risk_score) !== Number(saved.risk_score)) {
    return saved;
  }
  return { ...cached, ...saved };
}

// Linked guest scores stay in the guest table. Do not count them again
// as account submissions, or discard repeat assessments by the same user.
export function sharedAssessmentRows(accounts, guests) {
  return [
    ...accounts,
    ...guests.map(({ id, risk_score, risk_level, language, created_at }) => ({
      id: "guest:" + id, risk_score, risk_level, language, created_date: created_at, is_shared_guest_score: true,
    })),
  ].sort((a, b) => Date.parse(b.created_date) - Date.parse(a.created_date));
}

// Older server fallback awarded 25 for completing every question. Client
// offline results used the same source label, so this is a caution only.
export function possiblyAffectedScore(record) {
  return record?.analysis_source === "offline-model" &&
    Number(record.risk_score) === 25 &&
    Date.parse(record.created_date) < Date.parse("2026-12-16T15:13:40.617Z");
}
