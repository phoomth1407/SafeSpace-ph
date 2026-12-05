import { test, expect } from "@playwright/test";

for (const timezoneId of ["Asia/Bangkok", "America/Los_Angeles"]) {
  test.describe(timezoneId, () => {
    test.use({ timezoneId });
    test("guest check-ins start fresh at local midnight and keep the previous day", async ({ page }) => {
      const offset = timezoneId === "Asia/Bangkok" ? "+07:00" : "-08:00";
      await page.clock.install({ time: new Date(`2026-12-06T23:56:00${offset}`) });
      await page.addInitScript(() => {
        sessionStorage.setItem("safespace:booted", "1");
        localStorage.setItem("safespace_lang", "en");
      });
      await page.goto("/");
      await page.getByRole("button", { name: "Good", exact: true }).click();
      await page.getByRole("button", { name: "Study", exact: true }).click();
      await page.getByRole("button", { name: "Save check-in" }).click();
      await page.getByRole("button", { name: "Okay, got it" }).click();
      await expect(page.getByTitle("2026-12-06: good", { exact: true })).toBeVisible();

      await page.clock.fastForward("05:00");
      await expect(page.getByRole("button", { name: "Good", exact: true })).toHaveAttribute("aria-pressed", "false");
      await expect(page.getByTitle("2026-12-07", { exact: true })).toBeVisible();
      await page.getByRole("button", { name: "Okay", exact: true }).click();
      await expect(page.getByRole("button", { name: "Study", exact: true })).toHaveAttribute("aria-pressed", "false");
      await page.getByRole("button", { name: "Save check-in" }).click();
      await expect(page.getByTitle("2026-12-07: okay", { exact: true })).toBeVisible();
      await page.reload();
      await expect(page.getByRole("button", { name: "Okay", exact: true })).toHaveAttribute("aria-pressed", "true");
      const history = await page.evaluate(() => JSON.parse(localStorage.getItem("safespace_mood_history")));
      expect(history["2026-12-06"]).toMatchObject({ mood: "good", factor: "study" });
      expect(history["2026-12-07"]).toMatchObject({ mood: "okay", factor: "" });
    });
  });
}
