import { test, expect } from "@playwright/test";

test("opening shot plays once and leaves keyboard focus in the app", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("safespace_lang", "en");
    localStorage.setItem("safespace_graphics_quality", "high");
  });
  await page.goto("/", { waitUntil: "domcontentloaded" });
  const intro = page.getByRole("dialog", { name: "Opening SafeSpace" });
  await expect(intro).toBeVisible();
  await page.keyboard.press("Tab");
  await expect(intro.getByRole("button", { name: "Skip" })).toBeFocused();
  await page.keyboard.press("Control+k");
  await expect(page.getByRole("combobox")).toHaveCount(0);
  await expect(intro).toHaveCount(0);
  await expect(page.getByRole("main")).toBeVisible();
  await page.reload();
  await expect(page.getByRole("main")).toBeVisible();
  await expect(page.locator("#preloader")).toHaveCount(0);
});

test("portrait intro uses the Thai controls and can be skipped immediately", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 780 });
  await page.addInitScript(() => {
    localStorage.setItem("safespace_lang", "th");
    localStorage.setItem("safespace_graphics_quality", "low");
  });
  const art = page.waitForResponse(response => response.url().endsWith("/intro/dawn-portrait.webp"));
  await page.goto("/", { waitUntil: "domcontentloaded" });
  expect((await art).ok()).toBe(true);
  await page.getByRole("button", { name: "ข้าม", exact: true }).click();
  await expect(page.locator("#preloader")).toHaveCount(0);
  await expect(page.getByRole("main")).toBeVisible();
});

test("Escape closes the intro even if the landscape fails to load", async ({ page }) => {
  await page.route("**/intro/*.webp", route => route.abort());
  await page.goto("/", { waitUntil: "domcontentloaded" });
  await expect(page.locator("#preloader")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.locator("#preloader")).toHaveCount(0);
  await expect(page.getByRole("button", { name: /English/ })).toBeVisible();
});

test("reduced motion bypasses the intro on the first visit", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.getByRole("button", { name: /English/ })).toBeVisible();
  await expect(page.locator("#preloader")).toHaveCount(0);
});

test("blocked autoplay resumes the same chime on interaction and stops on Skip", async ({ page }) => {
  await page.addInitScript(() => {
    window.chimeEvents = [];
    window.AudioContext = class extends AudioContext {
      get state() { return "suspended"; }
      async resume() { window.chimeEvents.push("resume"); }
      createOscillator() {
        window.chimeEvents.push("note");
        return super.createOscillator();
      }
      close() {
        window.chimeEvents.push("close");
        return super.close();
      }
    };
  });
  await page.goto("/", { waitUntil: "domcontentloaded" });
  const intro = page.getByRole("dialog", { name: "Opening SafeSpace" });
  await intro.click();
  await intro.getByRole("button", { name: "Skip" }).click();
  await expect(intro).toHaveCount(0);
  expect(await page.evaluate(() => window.chimeEvents)).toEqual([
    "resume", "note", "note", "note", "note", "note", "resume", "close",
  ]);
});
