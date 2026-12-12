// These keys share one browser profile. Never clear the whole origin (other
// projects on GitHub Pages may share it), sign-in state, or cloud records.
export const PRIVATE_ASSESSMENT_CACHE = "safespace_private_assessment_results_v1";
export const GUEST_SCORE_CLAIM_KEY = "safespace_guest_score_claim_token_v1";
export const MOOD_HISTORY_KEY = "safespace_mood_history";
export const GOAL_KEY = "safespace_gentle_goal_v1";
export const DRAFT_KEY = "safespace_assessment_draft_v1";
const RESULT_KEY = "safespace_tab_result_v1";
const CLEAR_KEY = "safespace_wellbeing_reset_v1";
const localKeys = [PRIVATE_ASSESSMENT_CACHE, GUEST_SCORE_CLAIM_KEY, MOOD_HISTORY_KEY,
  "safespace_mood", "safespace_mood_factor", GOAL_KEY];

// getRandomValues also works when previewing a local build over plain HTTP.
const randomKey = () => Array.from(crypto.getRandomValues(new Uint32Array(4)), n => n.toString(16).padStart(8, "0")).join("");
let fallbackVersion = "";
let currentResult = null;

export function deviceVersion() {
  try { return localStorage.getItem(CLEAR_KEY) || fallbackVersion; }
  catch { return fallbackVersion; }
}

function clearTab() {
  currentResult = null;
  let complete = true;
  for (const key of [DRAFT_KEY, RESULT_KEY]) {
    try { sessionStorage.removeItem(key); } catch { complete = false; }
  }
  return complete;
}

export function clearDeviceData() {
  let complete = clearTab();
  fallbackVersion = randomKey();
  for (const key of localKeys) {
    try { localStorage.removeItem(key); } catch { complete = false; }
  }
  try { localStorage.setItem(CLEAR_KEY, fallbackVersion); } catch { complete = false; }
  window.dispatchEvent(new Event(CLEAR_KEY));
  return complete;
}

// Active tabs receive storage events. A suspended tab can miss one while
// frozen, so check again when restored from the back/forward cache.
export function watchDeviceClear(onReset) {
  let seen = deviceVersion();
  const check = () => {
    const next = deviceVersion();
    if (next === seen) return;
    seen = next;
    clearTab();
    onReset();
  };
  const onOwnClear = () => { seen = deviceVersion(); };
  window.addEventListener(CLEAR_KEY, onOwnClear);
  const onStorage = event => { if (event.key === CLEAR_KEY) check(); };
  window.addEventListener("storage", onStorage);
  window.addEventListener("pageshow", check);
  return () => {
    window.removeEventListener(CLEAR_KEY, onOwnClear);
    window.removeEventListener("storage", onStorage);
    window.removeEventListener("pageshow", check);
  };
}

// Keep only the latest guest result in this tab. History holds an opaque
// reference so Back cannot restore sensitive answers after a clear.
export function rememberGuestResult(result) {
  const display = {};
  for (const field of ["risk_level", "risk_score", "depression_chance", "similar_case", "analysis_source",
    "ai_summary", "recommendations", "tool_recommendations", "shared_for_history", "share_save_failed"]) {
    display[field] = result[field];
  }
  currentResult = { key: randomKey(), version: deviceVersion(), result: display };
  try { sessionStorage.setItem(RESULT_KEY, JSON.stringify(currentResult)); } catch { /* Memory only. */ }
  return currentResult.key;
}

export function readGuestResult(key) {
  if (!key) return null;
  try {
    const entry = currentResult || JSON.parse(sessionStorage.getItem(RESULT_KEY) || "null");
    return entry?.key === key && entry.version === deviceVersion() ? entry.result : null;
  } catch { return null; }
}
