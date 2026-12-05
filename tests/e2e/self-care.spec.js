import { test, expect } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    sessionStorage.setItem("safespace:booted", "1");
    localStorage.setItem("safespace_lang", "en");
  });
});

test("a paused Toolkit goal keeps its progress after reload", async ({ page }) => {
  await page.goto("/#/toolkit");
  await page.getByRole("button", { name: "Set a gentle goal" }).click();
  await page.getByLabel("My intention").fill("Take a short break");
  await page.getByRole("button", { name: "Save goal" }).click();
  await page.getByRole("button", { name: "Log a small step" }).click();
  await page.getByRole("button", { name: "Pause goal" }).click();
  await page.reload();

  await expect(page.getByText("Take a short break", { exact: true })).toBeVisible();
  await expect(page.getByRole("progressbar", { name: "Weekly goal progress" })).toHaveAttribute("aria-valuenow", "1");
  await expect(page.getByRole("button", { name: "Log a small step" })).toHaveCount(0);
  await page.getByRole("button", { name: "Resume goal" }).click();
  await page.getByRole("button", { name: "Log a small step" }).click();
  await expect(page.getByRole("progressbar", { name: "Weekly goal progress" })).toHaveAttribute("aria-valuenow", "2");
});

test("breathing pauses in the background and resumes on request", async ({ page }) => {
  await page.clock.install();
  await page.goto("/");
  await page.locator('[data-tool-id="breathing"]').click();
  const exercise = page.getByRole("dialog");
  const phase = exercise.locator('[aria-live="polite"]');
  await exercise.getByRole("button", { name: "Start", exact: true }).click();
  await page.clock.runFor(4000);
  await expect(phase).toHaveText("Hold");
  await page.evaluate(() => {
    Object.defineProperty(document, "hidden", { configurable: true, value: true });
    document.dispatchEvent(new Event("visibilitychange"));
  });
  await expect(exercise.getByRole("button", { name: "Resume" })).toBeVisible();
  await page.clock.runFor(6000);
  await expect(phase).toHaveText("Hold");

  await page.evaluate(() => {
    Object.defineProperty(document, "hidden", { configurable: true, value: false });
    document.dispatchEvent(new Event("visibilitychange"));
  });
  await expect(exercise.getByRole("button", { name: "Resume" })).toBeVisible();
  await exercise.getByRole("button", { name: "Resume" }).click();
  await page.clock.runFor(4000);
  await expect(phase).toHaveText("Exhale");
  await exercise.getByRole("button", { name: "Reset" }).click();
  await expect(phase).toHaveText("Inhale");
  await expect(exercise.getByRole("button", { name: "Start", exact: true })).toBeVisible();
});
