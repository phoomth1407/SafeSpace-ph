import { test, expect } from "@playwright/test";

test.use({ timezoneId: "Asia/Bangkok" });

test("the lake changes throughout the day and each mood has one labeled illustration", async ({ page }) => {
  await page.addInitScript(() => {
    sessionStorage.setItem("safespace:booted", "1");
    localStorage.setItem("safespace_lang", "en");
  });
  await page.setViewportSize({ width: 360, height: 780 });
  await page.clock.install({ time: new Date("2026-12-14T04:59:00+07:00") });
  await page.goto("/");
  const lake = page.locator(".home-page h1 svg");
  await expect(lake).toHaveAttribute("data-period", "night");
  await page.clock.fastForward(61_000);
  await expect(lake).toHaveAttribute("data-period", "morning");
  await page.clock.fastForward(7 * 3600_000);
  await expect(lake).toHaveAttribute("data-period", "afternoon");
  await page.clock.fastForward(5 * 3600_000);
  await expect(lake).toHaveAttribute("data-period", "evening");
  for (const name of ["Great", "Good", "Okay", "Worried", "Sad", "Stressed", "Heavy"]) {
    const button = page.getByRole("button", { name, exact: true });
    await expect(button.locator("svg")).toHaveCount(1);
    await expect(button).toContainText(name);
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
});
