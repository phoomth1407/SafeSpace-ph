import { DRAFT_KEY as STORAGE_KEY, deviceVersion } from "@/lib/devicePrivacy";

function readStoredDraft() {
  try {
    const entry = JSON.parse(sessionStorage.getItem(STORAGE_KEY) || "null");
    if (entry && (entry.version ?? "") !== deviceVersion()) {
      sessionStorage.removeItem(STORAGE_KEY);
      return null;
    }
    return entry;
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
      if (draft) writeStoredDraft({ userId, draft, version: deviceVersion() });
      else if (readStoredDraft()?.userId === userId) writeStoredDraft(null);
    },
  };
}
