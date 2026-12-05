const STORAGE_KEY = "safespace_assessment_draft_v1";

function readStoredDraft() {
  try {
    return JSON.parse(sessionStorage.getItem(STORAGE_KEY) || "null");
  } catch {
    return null;
  }
}

function writeStoredDraft(value) {
  try {
    if (value) sessionStorage.setItem(STORAGE_KEY, JSON.stringify(value));
    else sessionStorage.removeItem(STORAGE_KEY);
  } catch {
    // The in-memory draft remains usable when browser storage is unavailable.
  }
}

export function discardAssessmentDraftForOtherUser(userId) {
  const saved = readStoredDraft();
  if (saved && saved.userId !== userId) writeStoredDraft(null);
}

export function createAssessmentDraft(userId) {
  const saved = readStoredDraft();
  let current = saved?.userId === userId ? saved.draft : null;
  return {
    get current() { return current; },
    set current(draft) {
      current = draft;
      if (draft) writeStoredDraft({ userId, draft });
      else if (readStoredDraft()?.userId === userId) writeStoredDraft(null);
    },
  };
}
