import { expect, test } from "vitest";
import { getRecommendedGraphicsQuality, getRecommendedAdvancedGraphics } from "../src/lib/performanceSettings";
import { summarizeFrames } from "../src/lib/mobileFrames";

test("mobile Auto stays within preset limits and retains desktop recommendations", () => {
  const hardware = { cores: 8, memory: 8 };
  expect(getRecommendedGraphicsQuality({ ...hardware, isMobile: true })).toBe("balanced");
  expect(getRecommendedGraphicsQuality({ ...hardware, isMobile: true, memory: 4 })).toBe("low");
  expect(getRecommendedGraphicsQuality({ ...hardware, cores: 12 })).toBe("ultra");
  expect(getRecommendedGraphicsQuality({ ...hardware, prefersReducedMotion: true })).toBe("low");
  const low = getRecommendedAdvancedGraphics({ ...hardware, mobile: true, quality: "low", reducedMotion: false });
  expect(low.particleCount).toBeLessThanOrEqual(260);
  expect(low.canvasScale).toBeLessThanOrEqual(0.9);
  expect(low.trails).toBe(false);
});

test("isolated long frames do not count as sustained pressure", () => {
  expect(summarizeFrames([...Array(75).fill(16.7), 500]).strained).toBe(false);
  expect(summarizeFrames(Array(48).fill(33.3))).toEqual({ fps: 30, p95: 33, strained: true });
});
