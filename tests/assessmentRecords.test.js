import { describe, expect, it } from "vitest";
import { possiblyAffectedScore, mergeSavedAssessment, sharedAssessmentRows } from "../src/lib/assessmentRecords";

describe("assessment display", () => {
  const saved = { id: "a", risk_score: 35, risk_level: "moderate" };

  it("ignores conflicting offline labels and summaries", () => {
    const cached = { risk_score: 25, risk_level: "low", ai_summary: "low" };
    expect(mergeSavedAssessment(saved, cached)).toEqual(saved);
    expect(mergeSavedAssessment(saved, { ...cached, risk_score: 35 })).toEqual(saved);
    expect(mergeSavedAssessment(saved, { ...saved, ai_summary: "match" }).ai_summary).toBe("match");
  });

  it("flags possible legacy fallback scores without changing the record", () => {
    const old = { risk_score: 25, analysis_source: "offline-model", created_date: "2026-12-14" };
    expect(possiblyAffectedScore(old)).toBe(true);
    expect(possiblyAffectedScore({ ...old, created_date: "2026-12-17" })).toBe(false);
    expect(possiblyAffectedScore({ ...old, analysis_source: "ai" })).toBe(false);
  });

  it("counts repeat account submissions and linked guest scores once each", () => {
    const rows = sharedAssessmentRows([
      { ...saved, created_by_id: "user", created_date: "2026-11-12" },
      { ...saved, id: "b", created_by_id: "user", created_date: "2026-11-14" },
    ], [{ ...saved, created_at: "2026-11-13", claimed_by: "user" }]);
    expect(rows.map(r => r.id)).toEqual(["b", "guest:a", "a"]);
    expect(rows[1]).not.toHaveProperty("claimed_by");
    expect(rows.every(r => r.risk_level === "moderate")).toBe(true);
  });
});
