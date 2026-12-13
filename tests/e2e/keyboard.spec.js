import { test, expect } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    sessionStorage.setItem("safespace:booted", "1");
    localStorage.setItem("safespace_lang", "en");
  });
});

test("Tab can skip to content and arrows move between links without changing page", async ({ page }) => {
  await page.goto("/");
  const skip = page.getByRole("button", { name: "Skip to main content" });
  await expect(skip).toBeAttached();
  await page.keyboard.press("Tab");
  await expect(skip).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("main")).toBeFocused();
  const nav = page.getByRole("navigation", { name: "Main navigation" });
  const home = nav.getByRole("link", { name: "Home" });
  await expect(home).toHaveAttribute("aria-current", "page");
  await home.focus();
  await page.keyboard.press("ArrowDown");
  await expect(nav.getByRole("link", { name: "History" })).toBeFocused();
  await page.keyboard.press("End");
  await expect(nav.getByRole("link", { name: "Toolkit" })).toBeFocused();
  await page.keyboard.press("Home");
  await expect(home).toBeFocused();
  await page.keyboard.press("ArrowUp");
  await expect(home).toHaveAttribute("aria-current", "page");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/#\/toolkit$/);
  await expect(page.getByRole("main")).toBeFocused();
  await expect(nav.getByRole("link", { name: "Toolkit" })).toHaveAttribute("aria-current", "page");
});

test("Quick jump supports search, arrow keys, focus return and form editing", async ({ page }) => {
  await page.goto("/");
  const theme = page.locator("header .header-actions > button").first();
  await theme.focus();
  await page.keyboard.press("Control+k");
  const jump = page.getByRole("dialog", { name: "Quick jump" });
  const input = jump.getByRole("combobox");
  await expect(input).toBeFocused();
  await expect(jump.getByRole("option", { name: "Admin", exact: true })).toHaveCount(0);
  await page.keyboard.press("ArrowDown");
  await expect(jump.getByRole("option", { name: "History" })).toHaveAttribute("aria-selected", "true");
  await input.fill("zznotfound");
  await expect(jump).toContainText("No matching pages");
  await page.keyboard.press("Escape");
  await expect(theme).toBeFocused();
  await page.keyboard.press("Meta+k");
  await input.fill("Toolkit");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/#\/toolkit$/);
  await expect(page.getByRole("main")).toBeFocused();
  await page.getByRole("button", { name: "Set a gentle goal" }).click();
  const intention = page.getByLabel("My intention");
  await intention.fill("Example");
  await intention.press("Control+k");
  await expect(jump).toHaveCount(0);
  await expect(intention).toBeFocused();
});

test("Thai quick navigation works on a narrow screen and preserves graphics section context", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 780 });
  await page.goto("/#/settings");
  const language = page.getByRole("button", { name: "Change language" });
  await language.press("ArrowDown");
  await expect(page.getByRole("button", { name: "ภาษาไทย" })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(language).toBeFocused();
  await language.press("ArrowDown");
  await expect(page.getByRole("button", { name: "ภาษาไทย" })).toBeFocused();
  await page.keyboard.press("Enter");
  const trigger = page.getByRole("button", { name: "ไปยังหน้า" });
  await trigger.press("Enter");
  await page.getByRole("combobox").fill("กราฟิก");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/#\/settings\/graphics$/);
  await expect(page.locator(".mobile-settings-link")).toHaveAttribute("aria-current", "page");
  const nav = page.getByRole("navigation", { name: "เมนูหลัก" });
  await nav.getByRole("link", { name: "หน้าแรก" }).press("ArrowRight");
  await expect(nav.getByRole("link", { name: "ประวัติ" })).toBeFocused();
});

test("wellbeing and policy dialogs keep keyboard focus inside until Escape", async ({ page }) => {
  await page.goto("/");
  const opener = page.locator('[data-tool-id="breathing"]');
  await opener.press("Enter");
  const modal = page.getByRole("dialog");
  const close = modal.getByRole("button").first();
  await expect(close).toBeFocused();
  await page.keyboard.press("Shift+Tab");
  await expect(modal.getByRole("button").last()).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(close).toBeFocused();
  await page.keyboard.press("Control+k");
  await expect(page.getByRole("combobox")).toHaveCount(0);
  await page.keyboard.press("Escape");
  await expect(opener).toBeFocused();
  const policy = page.getByRole("button", { name: "Assessment Policy", exact: true });
  await policy.press("Enter");
  await expect(modal.getByRole("button", { name: "Close" })).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(modal.getByRole("region")).toBeFocused();
  await page.keyboard.press("PageDown");
  await expect.poll(() => modal.getByRole("region").evaluate(el => el.scrollTop)).toBeGreaterThan(0);
  await page.keyboard.press("Escape");
  await expect(policy).toBeFocused();
});

test("tablet navigation fits between header controls and the sound panel restores focus", async ({ page }) => {
  await page.setViewportSize({ width: 768, height: 800 });
  await page.goto("/");
  const rail = page.getByRole("navigation", { name: "Main navigation" });
  await expect(rail).toBeVisible();
  const bounds = await rail.boundingBox();
  const actions = await page.locator(".header-actions").boundingBox();
  expect(bounds.x + bounds.width).toBeLessThanOrEqual(actions.x);
  const sounds = page.getByRole("button", { name: "SafeSpace Sounds", exact: true });
  await sounds.press("Enter");
  await expect(page.getByRole("button", { name: "Close sounds" })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(sounds).toBeFocused();
  await expect(sounds).toHaveAttribute("aria-expanded", "false");
});
