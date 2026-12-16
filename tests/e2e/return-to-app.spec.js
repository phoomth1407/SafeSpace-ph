import { test, expect } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    sessionStorage.setItem("safespace:booted", "1");
    localStorage.setItem("safespace_lang", window.location.hash === "#/missing" ? "th" : "en");
  });
});

test("reloading Resources keeps the reading section and scroll position", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 640 });
  await page.goto("/#/resources");
  await page.getByRole("button", { name: "Next: Self-care & self-therapy" }).click();
  const reading = page.getByRole("heading", { name: "Self-care & self-therapy reading" });
  await expect(reading).toBeVisible();
  await page.evaluate(() => window.scrollTo({ top: 500, behavior: "instant" }));
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(500);
  await page.reload();
  await expect(reading).toBeVisible();
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(500);
  await page.goBack();
  await expect(page.getByRole("button", { name: "Next: Self-care & self-therapy" })).toBeVisible();
});

async function mockSession(page) {
  const storageKey = "sb-nvvttqbqhmwpxzfrjixe-auth-token";
  const id = "00000000-0000-4000-8000-000000000001";
  const user = { id, email: "test@example.test", aud: "authenticated", app_metadata: { provider: "google" }, user_metadata: {} };
  const session = {
    user,
    access_token: "browser-test-only",
    refresh_token: "browser-test-only",
    token_type: "bearer",
    expires_at: Math.floor(Date.now() / 1000) + 3600,
    expires_in: 3600,
  };
  await page.addInitScript(({ storageKey, session }) => {
    localStorage.setItem(storageKey, JSON.stringify(session));
  }, { storageKey, session });
  return { user, id, storageKey, session };
}

for (const theme of ["light", "dark"]) {
  test(`History scores and offline labels have readable contrast in ${theme} mode`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    await page.addInitScript(value => localStorage.setItem("safespace_theme", value), theme);
    const { user, id } = await mockSession(page);
    await page.route("https://*.supabase.co/**", route => {
      const { pathname } = new URL(route.request().url());
      if (pathname.endsWith("/auth/v1/user")) return route.fulfill({ json: user });
      if (pathname.endsWith("/rest/v1/users")) return route.fulfill({ json: { id, username: "tester" } });
      if (pathname.endsWith("/get_my_private_profile")) return route.fulfill({ json: [{ birth_date: "2000-01-01" }] });
      if (pathname.endsWith("/rest/v1/assessments")) return route.fulfill({ json: [{
        id: "demo", risk_level: "low", risk_score: 25, created_date: "2026-12-14", analysis_source: "offline-model",
      }] });
      return route.fulfill({ json: [] });
    });
    await page.goto("/#/history");
    await expect(page.locator(".history-score-mini")).toContainText("25/100");
    await expect(page.locator(".history-offline-pill")).toHaveText("Processed offline");
    const ratios = await page.locator(".history-score-mini, .history-offline-pill").evaluateAll(nodes => {
      const luminance = color => color.match(/[0-9.]+/g).slice(0, 3).reduce((sum, channel, i) => {
        const c = Number(channel) / 255;
        return sum + [0.2126, 0.7152, 0.0722][i] * (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
      }, 0);
      return nodes.map(node => {
        const style = getComputedStyle(node);
        const a = luminance(style.color);
        const b = luminance(style.backgroundColor);
        return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
      });
    });
    expect(Math.min(...ratios)).toBeGreaterThanOrEqual(4.5);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  });
}

test("refreshing a signed-in session keeps an open Toolkit form", async ({ page, context }) => {
  const { user, id, storageKey, session } = await mockSession(page);
  let profileReads = 0;
  await page.route("https://*.supabase.co/**", (route) => {
    const { pathname } = new URL(route.request().url());
    if (pathname.endsWith("/auth/v1/user")) return route.fulfill({ json: user });
    if (pathname.endsWith("/rest/v1/users")) {
      profileReads++;
      return route.fulfill({ json: { id, username: "tester" } });
    }
    if (pathname.endsWith("/get_my_private_profile")) return route.fulfill({ json: [{ birth_date: "2000-01-01" }] });
    return route.fulfill({ json: [] });
  });
  await page.goto("/#/toolkit");
  await page.getByRole("button", { name: "Set a gentle goal" }).click();
  const intention = page.getByLabel("My intention");
  await intention.fill("Take a short break");
  await expect.poll(() => profileReads).toBeGreaterThan(0);
  const initialReads = profileReads;

  const otherTab = await context.newPage();
  await otherTab.route("**/session-event-fixture", (route) => route.fulfill({ body: "<title>Session fixture</title>", contentType: "text/html" }));
  await otherTab.goto("/session-event-fixture");
  await page.bringToFront();
  await otherTab.evaluate(({ storageKey, session }) => {
    const channel = new BroadcastChannel(storageKey);
    channel.postMessage({ event: "SIGNED_IN", session });
    channel.postMessage({ event: "TOKEN_REFRESHED", session });
    channel.close();
  }, { storageKey, session });
  await expect(intention).toHaveValue("Take a short break");
  await page.getByRole("button", { name: "Save goal" }).click();
  await expect(page.getByText("Take a short break", { exact: true })).toBeVisible();
  expect(profileReads).toBe(initialReads);
});

test("a missing page links back through the app router in Thai", async ({ page }) => {
  await page.goto("/#/missing");
  await expect(page.getByRole("heading", { name: "ไม่พบหน้านี้" })).toBeVisible();
  const home = page.getByRole("link", { name: "หน้าแรก" });
  await expect(home).toHaveAttribute("href", "#/");
  await home.click();
  await expect(page.locator(".home-page")).toBeVisible();
});

test("language selection and theme still work without local storage", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, "localStorage", {
      get() { throw new DOMException("Storage unavailable", "SecurityError"); },
    });
  });
  await page.goto("/");
  await page.getByRole("button", { name: /English/ }).click();
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page.locator(".home-page")).toBeVisible();
  await page.getByTitle("Toggle theme").first().click();
  await expect(page.locator("html")).toHaveClass(/dark/);
});

test("a returning visitor can reopen the language screen and switch to Thai", async ({ page }) => {
  await page.goto("/#/language");
  await expect(page.getByRole("button", { name: /English/ })).toHaveAttribute("aria-pressed", "true");
  const thai = page.getByRole("button", { name: /ภาษาไทย/ });
  await thai.press("Enter");
  await expect(thai).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: "เข้าใช้งาน", exact: true }).click();
  await expect(page.locator(".home-page")).toBeVisible();
  expect(await page.evaluate(() => localStorage.getItem("safespace_lang"))).toBe("th");
});

test("personal History, saved Result and shared Admin totals stay consistent", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  const { user, id } = await mockSession(page);
  const saved = { id: "recent", created_by_id: id, risk_score: 36, risk_level: "moderate", created_date: "2026-12-14", analysis_source: "offline-model" };
  const account = [saved, { ...saved, id: "earlier", created_date: "2026-12-12" }];
  const guest = { id: "linked", created_at: "2026-12-11", risk_score: 20, risk_level: "low", claimed_by: id };
  await page.addInitScript(() => {
    localStorage.setItem("safespace_private_assessment_results_v1", JSON.stringify({
      recent: { risk_level: "low", risk_score: 25, ai_summary: "Stale summary" },
    }));
  });
  await page.route("https://*.supabase.co/**", route => {
    const { pathname, searchParams } = new URL(route.request().url());
    const reply = json => route.fulfill({ json });
    if (pathname.endsWith("/auth/v1/user")) return reply(user);
    if (pathname.endsWith("/rest/v1/users")) return reply(searchParams.has("id") ? { id, role: "admin", username: "tester" } : []);
    if (pathname.endsWith("/get_my_private_profile")) return reply([{ birth_date: "2000-01-01" }]);
    if (pathname.endsWith("/rest/v1/assessments")) {
      if (searchParams.get("created_by_id") !== "eq." + id) return reply([]);
      return reply(searchParams.has("id") ? [saved] : account);
    }
    if (pathname.endsWith("/get_my_guest_score_shares")) return reply([guest]);
    if (pathname.endsWith("/admin_list_shared_assessments_with_segments")) return reply(account);
    if (pathname.endsWith("/admin_list_guest_score_shares")) return reply([guest, { ...guest, id: "other", claimed_by: null }]);
    return reply([]);
  });
  await page.goto("/#/history");
  await expect(page.locator(".history-score-mini")).toHaveCount(3);
  const recent = page.locator('a[href$="/result/recent"]');
  await expect(recent).toContainText("Moderate");
  await recent.click();
  await expect(page.locator(".result-hero")).toContainText("Moderate risk");
  await expect(page.locator(".result-hero")).toContainText("36/100");
  await expect(page.getByText("Stale summary")).toHaveCount(0);
  await page.goto("/#/admin");
  await expect(page.getByText("4 shared assessments", { exact: true })).toBeVisible();
  await expect(page.getByText(/2 account · 2 guest/)).toBeVisible();
  await page.getByRole("button", { name: "Shared guest scores", exact: true }).click();
  await expect(page.getByText("Low · 20/100", { exact: true })).toHaveCount(2);
});
