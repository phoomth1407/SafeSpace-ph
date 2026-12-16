import { test, expect } from "@playwright/test";
import { existsSync } from "node:fs";

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.route("https://fonts.googleapis.com/**", route => route.abort());
  await page.goto("/about.html");
});

test("About fits narrow and desktop windows and links to current features and docs", async ({ page }) => {
  const html = page.locator("html");
  await expect(page.locator("#features .stage")).toHaveCount(10);
  await expect(page.locator(".mood-btn")).toHaveCount(7);
  const links = await page.locator("a").evaluateAll(anchors => anchors.map(a => a.getAttribute("href")));
  for (const href of links) {
    if (href.startsWith("#")) await expect(page.locator(href)).toHaveCount(1);
    if (href.includes("/blob/main/")) expect(existsSync(href.split("/blob/main/")[1])).toBe(true);
  }
  for (const lang of ["en", "th"]) {
    if (lang === "th") await page.locator("#langToggle").click();
    await expect(html).toHaveAttribute("lang", lang);
    for (const width of [320, 360, 390, 768, 1024, 1280]) {
      await page.setViewportSize({ width, height: 740 });
      expect(await html.evaluate(el => el.scrollWidth), lang + " at " + width).toBeLessThanOrEqual(width);
    }
  }
  await expect(page.locator("#current h2")).toContainText("เครื่องมือ");
  await expect(page.locator("#current")).toContainText("MyMemory");
  await page.locator("#themeToggle").click();
  await page.reload();
  await expect(html).toHaveAttribute("lang", "th");
  await expect(html).toHaveAttribute("data-theme", "light");
});

test("About keeps only the latest scenario and translates active demos", async ({ page }) => {
  await page.clock.install();
  await page.locator('[data-scenario="2"]').click();
  await page.locator('[data-scenario="0"]').click();
  await page.clock.runFor(3000);
  await expect(page.locator("#aiResult")).toContainText("Analyzed by OpenAI");
  await expect(page.locator("[data-node].down")).toHaveCount(0);
  await expect(page.locator("[data-node].trying")).toHaveCount(0);
  await page.locator('[data-mood="Worried"]').click();
  await page.locator("#breatheToggle").click();
  await page.locator("#langToggle").click();
  await expect(page.locator("#aiResult")).toContainText("วิเคราะห์ด้วย OpenAI");
  await expect(page.locator("#moodMsg")).toContainText("กังวล");
  await expect(page.locator("#breathePhase")).toHaveText("หายใจเข้า");
  await page.clock.runFor(4100);
  await expect(page.locator("#breathePhase")).toHaveText("กลั้น");
  await page.locator("#breatheToggle").click();
  await expect(page.locator("#breathePhase")).toHaveText("เริ่ม");
  const headers = page.locator(".acc-head");
  await headers.nth(0).click();
  await expect(headers.nth(0)).toHaveAttribute("aria-expanded", "true");
  await headers.nth(1).click();
  await expect(headers.nth(0)).toHaveAttribute("aria-expanded", "false");
  await expect(headers.nth(1)).toHaveAttribute("aria-expanded", "true");
});

test("the crane follows keyboard navigation and the artwork can be paused", async ({ page }) => {
  const pause = page.locator("#artToggle");
  await expect(pause).toBeHidden();
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await expect(pause).toBeVisible();
  await page.locator(".scroll-cue").focus();
  await page.keyboard.press("Tab");
  await expect(page.locator("#night .journey-link")).toBeFocused();
  await expect(page.locator(".moonlake")).toHaveCSS("opacity", "1");
  await expect(page.locator("#night .flight-copy")).toHaveCSS("opacity", "1");
  const canvas = page.locator(".flight-sky canvas");
  await expect(canvas).toBeInViewport();
  await pause.click();
  await expect(pause).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("html")).not.toHaveClass(/moving/);
  await pause.click();
  await expect(page.locator("html")).toHaveClass(/moving/);
  await page.locator("#architecture").evaluate(el => el.scrollIntoView({ behavior: "instant" }));
  await expect(canvas).not.toBeInViewport();
});

test("the mobile section menu supports the keyboard and chapter links", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 780 });
  const menu = page.locator(".section-menu");
  await menu.press("Enter");
  await expect(page.locator("#sections a").first()).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(menu).toBeFocused();
  await expect(menu).toHaveAttribute("aria-expanded", "false");
  await menu.click();
  await page.locator('#sections a[href="#features"]').click();
  await expect(page).toHaveURL(/#features$/);
  await expect(menu).toHaveAttribute("aria-expanded", "false");
  await expect(page.locator("#features")).toBeInViewport();
});

test("the About page stays readable if the artwork cannot load", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.route("**/about/paper.js", route => route.abort());
  await page.reload();
  await expect(page.locator("#artToggle")).toBeHidden();
  await expect(page.locator("#dawn .flight-copy")).toHaveCSS("opacity", "1");
  await expect(page.locator(".mission")).toHaveCSS("opacity", "1");
  await page.locator("#langToggle").click();
  await expect(page.locator("html")).toHaveAttribute("lang", "th");
});

test("About keeps milestones in date order when switching languages", async ({ page }) => {
  const timeline = page.locator("#timeline");
  const dates = () => timeline.locator("time").evaluateAll(nodes => nodes.map(node => node.dateTime));
  const original = await dates();
  expect(original).toEqual([...original].sort());
  const cabin = timeline.locator("li").filter({ hasText: "Moonlit Lake" });
  await expect(cabin.locator("time")).toHaveAttribute("datetime", "2026-12-14");
  await page.locator("#langToggle").click();
  expect(await dates()).toEqual(original);
  const thai = timeline.locator("li").filter({ hasText: "หน้าต่างในกระท่อม" });
  await expect(thai.locator("time")).toHaveText("14 ธ.ค. 2026");
  await expect(thai).toContainText("ยิ่งฝนตกหนัก");
});
