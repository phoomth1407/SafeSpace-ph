import { expect, test } from "@playwright/test";

const keys = [
  "safespace_private_assessment_results_v1", "safespace_guest_score_claim_token_v1",
  "safespace_mood_history", "safespace_mood", "safespace_mood_factor", "safespace_gentle_goal_v1",
];

async function prepare(page, lang = "en") {
  await page.addInitScript(lang => {
    sessionStorage.setItem("safespace:booted", "1");
    localStorage.setItem("safespace_lang", lang);
  }, lang);
}

test("device clear requires confirmation, removes only wellbeing keys and resets other tabs", async ({ page, context }) => {
  await prepare(page);
  await page.setViewportSize({ width: 360, height: 780 });
  await page.goto("/#/settings");
  const action = page.getByRole("button", { name: "Clear my data on this device" });
  await expect(action).toBeVisible();
  await page.evaluate(keys => {
    for (const key of keys) localStorage.setItem(key, "test");
    localStorage.setItem("unrelated", "keep");
    localStorage.setItem("safespace_gentle_goal_v1", JSON.stringify({ title: "Private example goal" }));
    sessionStorage.setItem("safespace_assessment_draft_v1", "{}");
    sessionStorage.setItem("safespace_tab_result_v1", "{}");
  }, keys);
  const other = await context.newPage();
  await prepare(other);
  await other.goto("/#/toolkit");
  await expect(other.getByText("Private example goal")).toBeVisible();
  await action.click();
  const dialog = page.getByRole("alertdialog");
  await expect(dialog.getByRole("button", { name: "Cancel" })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
  expect(await page.evaluate(() => localStorage.getItem("safespace_mood"))).toBe("test");
  await action.click();
  await dialog.getByRole("button", { name: "Clear local data" }).click();
  await expect(page.getByText("Local wellbeing data cleared.")).toBeVisible();
  await expect(other.getByText("Private example goal")).toHaveCount(0);
  const remaining = await page.evaluate(() => ({ ...localStorage, ...sessionStorage }));
  for (const key of [...keys, "safespace_assessment_draft_v1", "safespace_tab_result_v1"]) {
    expect(remaining).not.toHaveProperty(key);
  }
  expect(remaining).toMatchObject({ safespace_lang: "en", unrelated: "keep" });
});

test("Back cannot recover the guest result after clearing in Thai", async ({ page }) => {
  await prepare(page, "th");
  await page.addInitScript(() => {
    sessionStorage.setItem("safespace_tab_result_v1", JSON.stringify({ key: "sample", version: "", result: { risk_score: 12, ai_summary: "Private sample" } }));
    history.replaceState({ usr: { resultKey: "sample", isGuest: true } }, "");
  });
  await page.goto("/#/result");
  await expect(page.getByText("Private sample")).toBeVisible();
  await page.evaluate(() => { location.hash = "/settings"; });
  await page.getByRole("button", { name: "ล้างข้อมูลของฉันในอุปกรณ์นี้" }).click();
  await page.getByRole("button", { name: "ยืนยันการล้างข้อมูล" }).click();
  await expect(page.getByText("ล้างข้อมูลสุขภาวะในเครื่องแล้ว")).toBeVisible();
  await page.goBack();
  await expect(page).toHaveURL(/#\/result$/);
  await expect(page.locator('a[href="#/assessment"]').last()).toBeVisible();
  await expect(page.getByText("Private sample")).toHaveCount(0);
});

test("blocked removal reports incomplete clearing", async ({ page }) => {
  await prepare(page);
  await page.addInitScript(() => {
    const remove = Storage.prototype.removeItem;
    Storage.prototype.removeItem = function(key) {
      if (key === "safespace_mood") throw new DOMException("Denied", "SecurityError");
      return remove.call(this, key);
    };
  });
  await page.goto("/#/settings");
  await page.getByRole("button", { name: "Clear my data on this device" }).click();
  await page.getByRole("button", { name: "Clear local data" }).click();
  await expect(page.getByRole("alert")).toContainText("Some data may remain");
});

test("mobile Auto measures frames, respects manual Ultra and reduced motion", async ({ page }) => {
  await prepare(page);
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "userAgentData", { value: { mobile: true } });
    Object.defineProperty(navigator, "deviceMemory", { value: 8 });
    Object.defineProperty(navigator, "hardwareConcurrency", { value: 8 });
  });
  await page.setViewportSize({ width: 360, height: 780 });
  await page.goto("/#/settings");
  const root = page.locator("html");
  await expect(root).toHaveAttribute("data-graphics-quality", "balanced");
  await expect(page.getByText(/fps · p95/).first()).toBeVisible();
  expect(await root.evaluate(el => el.scrollWidth)).toBeLessThanOrEqual(360);
  await page.getByRole("radio", { name: /^Ultra/ }).click();
  await expect(root).toHaveAttribute("data-graphics-quality", "ultra");
  await expect(root).not.toHaveAttribute("data-mobile-auto");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.getByRole("radio", { name: /^Auto/ }).click();
  await expect(root).toHaveAttribute("data-graphics-quality", "low");
});

test("the opening sound can be switched on and off without throwing", async ({ page }) => {
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  await page.goto("/", { waitUntil: "domcontentloaded" });
  const sound = page.getByRole("button", { name: "Toggle sound" });
  await sound.click();
  await expect(sound).toHaveAttribute("aria-pressed", "true");
  await sound.click();
  await expect(sound).toHaveAttribute("aria-pressed", "false");
  expect(errors).toEqual([]);
});
