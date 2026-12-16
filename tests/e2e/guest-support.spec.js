import { test, expect } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    sessionStorage.setItem("safespace:booted", "1");
    localStorage.setItem("safespace_lang", location.hash === "#/assessment" ? "th" : "en");
  });
});

test("the Thai assessment asks for nationality independently of the interface language", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto("/#/assessment");
  await page.getByRole("button", { name: "เข้าใช้แบบ guest" }).click();
  const prompt = page.getByRole("alertdialog");
  const next = prompt.getByRole("button", { name: "ดำเนินการต่อ", exact: true });
  await expect(next).toBeDisabled();
  await expect(prompt).toBeInViewport({ ratio: 0.98 });
  expect(await prompt.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
  await prompt.getByRole("radio", { name: "ไม่ เก็บคะแนนของฉันไว้เป็นส่วนตัว" }).check();
  await next.click();
  await page.getByRole("dialog").getByRole("button", { name: "ปฏิเสธ" }).click();
  await page.getByRole("spinbutton").fill("16");
  const review = page.getByRole("button", { name: "อ่านนโยบายและดำเนินการต่อ" });
  await expect(review).toBeDisabled();
  const choice = page.getByRole("button", { name: "ไม่ใช่ เป็นชาวต่างชาติ" });
  await choice.click();
  await expect(choice).toHaveAttribute("aria-pressed", "true");
  await expect(review).toBeEnabled();
});

test("support contacts remain available during a remote outage", async ({ page }) => {
  await page.route("**/rest/v1/emergency_resources?**", route => route.fulfill({ status: 400, json: { message: "Unavailable" } }));
  await page.goto("/#/resources");
  await expect(page.locator('a[href="tel:1387"]')).toBeVisible();
  await expect(page.getByText("Daily 09:00-21:00")).toBeVisible();
  await expect(page.getByRole("button", { name: "Try again" })).toBeVisible();
});

for (const [name, flags, message] of [
  ["private", {}, "stays in your browser"],
  ["shared", { shared_for_history: true }, "You shared your score"],
  ["unconfirmed", { share_save_failed: true }, "couldn’t confirm"],
]) {
  test("guest sharing status is " + name, async ({ page }) => {
    await page.addInitScript(flags => {
      const result = { risk_level: "high", risk_score: 55, ...flags };
      sessionStorage.setItem("safespace_tab_result_v1", JSON.stringify({ key: "test", result, version: "" }));
      history.replaceState({ usr: { resultKey: "test", isGuest: true } }, "");
    }, flags);
    await page.goto("/#/result");
    await expect(page.locator(".result-guest")).toContainText(message);
    await expect(page.locator('a[href="tel:1387"]')).toContainText("Childline Thailand");
  });
}
