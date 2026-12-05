import { test, expect } from "@playwright/test";

const original = "สวัสดีตอนเช้า";
const target = "Good morning";

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    sessionStorage.setItem("safespace:booted", "1");
    localStorage.setItem("safespace_lang", "en");
  });
  await page.route("**/rest/v1/community_posts?**", (route) =>
    route.fulfill({ json: [{
      id: "translation-fixture", author_name: "Demo", category: "other", content: original,
      created_date: "2026-01-01T12:00:00Z",
    }] })
  );
});

async function openCommunity(page) {
  await page.goto("/#/community");
  await page.getByRole("button", { name: "Next", exact: true }).click();
  const policy = page.getByRole("dialog");
  await policy.getByRole("checkbox").check();
  await policy.getByRole("button", { name: "Agree and Continue" }).click();
  return page.locator(".community-post-card").filter({ hasText: original });
}

test("Community translation runs on request and can be retried", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, "Translator", { value: undefined, configurable: true });
  });
  const requests = [];
  await page.route("https://api.mymemory.translated.net/get?**", (route) => {
    const params = new URL(route.request().url()).searchParams;
    requests.push({ text: params.get("q"), languages: params.get("langpair") });
    return route.fulfill({
      headers: { "Access-Control-Allow-Origin": "*" },
      ...(requests.length === 1
        ? { status: 503, json: { responseStatus: 503 } }
        : { json: { responseStatus: 200, responseData: { translatedText: target } } }),
    });
  });

  const card = await openCommunity(page);
  const translate = card.getByRole("button", { name: "Translate full text" });
  await expect(translate).toBeVisible();
  expect(requests).toHaveLength(0);
  await translate.click();
  await expect(card.getByRole("status")).toContainText("The translation service is unavailable");
  await translate.click();
  await expect(card.getByText(target, { exact: true })).toBeVisible();
  await expect(card.getByText(original, { exact: true })).toBeVisible();
  await card.getByRole("button", { name: "Hide translation" }).click();
  await expect(card.getByText(target, { exact: true })).toHaveCount(0);
  await card.getByRole("button", { name: "Show translation" }).click();
  await expect(card.getByText(target, { exact: true })).toBeVisible();
  expect(requests).toEqual(Array.from({ length: 2 }, () => ({ text: original, languages: "th|en" })));
});

test("a ready browser translator keeps the post text on the device", async ({ page }) => {
  await page.addInitScript(({ expectedText, translation }) => {
    Object.defineProperty(window, "Translator", {
      configurable: true,
      value: {
        availability: async ({ sourceLanguage, targetLanguage }) => (
          sourceLanguage === "th" && targetLanguage === "en" ? "available" : "unavailable"
        ),
        create: async () => ({
          translate: async (text) => text === expectedText ? translation : "",
          destroy: () => {},
        }),
      },
    });
  }, { expectedText: original, translation: target });
  let networkRequests = 0;
  await page.route("https://api.mymemory.translated.net/**", (route) => {
    networkRequests++;
    return route.abort();
  });
  const card = await openCommunity(page);
  await card.getByRole("button", { name: "Translate full text" }).click();
  await expect(card.getByText(target, { exact: true })).toHaveAttribute("lang", "en");
  await expect(card.getByText("On-device translation · English")).toBeVisible();
  expect(networkRequests).toBe(0);
});
