import { test, expect } from "@playwright/test";

test("Google sign-up starts OAuth after consent, before collecting profile details", async ({ page }) => {
  await page.addInitScript(() => {
    sessionStorage.setItem("safespace:booted", "1");
    localStorage.setItem("safespace_lang", "en");
  });
  await page.route("**/auth/v1/authorize?**", (route) =>
    route.fulfill({ contentType: "text/html", body: "<title>Test identity provider</title>" })
  );

  await page.goto("/#/register?returnTo=%2Fhistory");
  await page.getByRole("button", { name: "Continue with Google" }).click();
  const policy = page.getByRole("dialog");
  const accept = policy.getByRole("button", { name: "Agree and Continue" });
  await expect(accept).toBeDisabled();
  for (const checkbox of await policy.getByRole("checkbox").all()) {
    await checkbox.check();
  }

  const request = page.waitForRequest("**/auth/v1/authorize?**");
  await accept.click();
  expect(new URL((await request).url()).searchParams.get("provider")).toBe("google");
});
