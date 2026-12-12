// @vitest-environment jsdom
import { expect, test } from "vitest";
import { clearDeviceData, readGuestResult, rememberGuestResult } from "../src/lib/devicePrivacy";
import { createAssessmentDraft } from "../src/lib/assessmentDraft";

test("cleared result references and suspended-tab drafts cannot be restored", () => {
  const key = rememberGuestResult({ risk_score: 12, answers: ["private"], age: 16 });
  const draft = createAssessmentDraft(null);
  draft.current = { age: 16 };
  const previous = { ...sessionStorage };
  expect(readGuestResult(key).risk_score).toBe(12);
  expect(previous.safespace_tab_result_v1).not.toContain("private");
  expect(clearDeviceData()).toBe(true);
  expect(sessionStorage.length).toBe(0);
  Object.assign(sessionStorage, previous);
  expect(readGuestResult(key)).toBeNull();
  expect(createAssessmentDraft(null).current).toBeNull();
});
