import { test, expect } from "@playwright/test";

const email = "test-signup@example.test";
const password = "Test-password!2026";
const user = {
  id: "00000000-0000-4000-8000-000000000001",
  email,
  aud: "authenticated",
  app_metadata: { provider: "email" },
  user_metadata: {},
};
const session = {
  user,
  access_token: "test-access-token",
  refresh_token: "test-refresh-token",
  token_type: "bearer",
  expires_in: 3600,
};

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    sessionStorage.setItem("safespace:booted", "1");
    localStorage.setItem("safespace_lang", "en");
  });
  await page.route("**/api.pwnedpasswords.com/range/**", (route) => route.fulfill({ body: "", contentType: "text/plain" }));
});

async function acceptPolicy(page) {
  const policy = page.getByRole("dialog");
  const continueButton = policy.getByRole("button", { name: "Agree and Continue" });
  await expect(continueButton).toBeDisabled();
  for (const field of await policy.getByRole("checkbox").all()) await field.check();
  await continueButton.click();
}

async function enterSignup(page) {
  await page.goto("/#/register?returnTo=%2Ftoolkit");
  await page.getByRole("button", { name: "Create an account with email" }).click();
  await acceptPolicy(page);
  await page.getByLabel("Username").fill("test_member");
  await page.getByRole("button", { name: "No, keep private" }).click();
  await page.getByRole("button", { name: "Continue", exact: true }).click();
  await page.getByLabel("Email", { exact: true }).fill(email);
  await page.getByLabel("Password", { exact: true }).fill(password);
  await page.locator("#confirm").fill(password);
  await page.getByRole("button", { name: "Create account", exact: true }).click();
}

async function mockProvider(page, options) {
  const calls = { signup: [], verify: [], resend: [], password: [], profile: [], sharing: [] };
  await page.route("https://*.supabase.co/**", (route) => {
    const pathname = new URL(route.request().url()).pathname;
    const payload = () => route.request().postDataJSON();
    if (pathname.endsWith("/signup")) {
      calls.signup.push(payload());
      return route.fulfill({ json: options.immediateSession ? session : user });
    }
    if (pathname.endsWith("/verify")) {
      calls.verify.push(payload());
      if (payload().token !== "123456") return route.fulfill({ status: 403, json: { error_code: "otp_expired", msg: "Expired code" } });
      return route.fulfill({ json: session });
    }
    if (pathname.endsWith("/resend")) {
      calls.resend.push(payload());
      return route.fulfill({ json: {} });
    }
    if (pathname.endsWith("/token")) {
      calls.password.push(payload());
      if (options.unconfirmed) return route.fulfill({ status: 400, json: { error_code: "email_not_confirmed", msg: "Email not confirmed" } });
      if (payload().password !== password) return route.fulfill({ status: 400, json: { error_code: "invalid_credentials", msg: "Invalid credentials" } });
      return route.fulfill({ json: session });
    }
    if (pathname.endsWith("/rest/v1/users")) return route.fulfill({ json: { id: user.id, username: "test_member" } });
    if (pathname.endsWith("/get_my_private_profile")) return route.fulfill({ json: [{ birth_date: "2000-01-01" }] });
    if (pathname.endsWith("/save_my_profile")) calls.profile.push(payload());
    if (pathname.endsWith("/set_my_assessment_sharing")) calls.sharing.push(payload());
    return route.fulfill({ json: [] });
  });
  return calls;
}

test("email signup verifies a code and applies the correct account details", async ({ page }) => {
  const calls = await mockProvider(page, {});
  await enterSignup(page);
  await expect(page.getByRole("heading", { name: "Verify your email" })).toBeVisible();
  const code = page.getByLabel("Verification code");
  await code.fill("000000");
  await page.getByRole("button", { name: "Verify", exact: true }).click();
  await expect(page.getByRole("alert")).toContainText("expired");
  await page.getByRole("button", { name: "Resend", exact: true }).click();
  await expect(code).toHaveValue("");
  await code.fill("123456");
  await code.press("Enter");
  await expect(page).toHaveURL(/#\/toolkit$/);
  await expect.poll(() => calls.profile.length).toBe(1);
  expect(calls.signup[0]).toMatchObject({ email });
  expect(calls.resend).toMatchObject([{ email, type: "signup" }]);
  expect(calls.verify.at(-1)).toMatchObject({ email, token: "123456", type: "email" });
  expect(calls.profile[0]).toMatchObject({ p_username: "test_member" });
  expect(calls.sharing).toEqual([{ p_share_risk_score: false }]);
});

test("email signup goes straight to the destination when Supabase returns a session", async ({ page }) => {
  const calls = await mockProvider(page, { immediateSession: true });
  await enterSignup(page);
  await expect(page).toHaveURL(/#\/toolkit$/);
  await expect(page.getByRole("heading", { name: "Verify your email" })).toHaveCount(0);
  await expect.poll(() => calls.profile.length).toBe(1);
});

test("email login handles invalid credentials and returns to the requested page after success", async ({ page }) => {
  const calls = await mockProvider(page, {});
  await page.addInitScript(() => {
    sessionStorage.setItem("safespace_pending_email_signup", JSON.stringify({
      userId: "00000000-0000-4000-8000-000000000002",
      profile: { username: "different_account", birthDate: "2000-01-01" },
      shareRiskScore: true,
    }));
  });
  await page.goto("/#/login?returnTo=%2Ftoolkit");
  await page.getByLabel("Email", { exact: true }).fill(email);
  const passwordInput = page.getByLabel("Password", { exact: true });
  await passwordInput.fill("incorrect");
  await passwordInput.press("Enter");
  await acceptPolicy(page);
  await expect(page.getByRole("alert")).toHaveText("Invalid email or password");
  await passwordInput.fill(password);
  await page.getByRole("button", { name: "Log in", exact: true }).click();
  await acceptPolicy(page);
  await expect(page).toHaveURL(/#\/toolkit$/);
  expect(calls.password).toHaveLength(2);
  await expect(page.getByRole("button", { name: "Set a gentle goal" })).toBeVisible();
  expect(calls.profile).toHaveLength(0);
  expect(calls.sharing).toHaveLength(0);
});

test("an unconfirmed login can reopen email verification and resend the confirmation", async ({ page }) => {
  const calls = await mockProvider(page, { unconfirmed: true });
  await page.goto("/#/login?returnTo=%2Ftoolkit");
  await page.getByLabel("Email", { exact: true }).fill(email);
  await page.getByLabel("Password", { exact: true }).fill(password);
  await page.getByRole("button", { name: "Log in", exact: true }).click();
  await acceptPolicy(page);
  await page.getByRole("link", { name: "Verify your email", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Verify your email" })).toBeVisible();
  await page.getByRole("button", { name: "Resend", exact: true }).click();
  await expect(page.getByRole("status")).toContainText("Check your inbox");
  expect(calls.resend).toMatchObject([{ email, type: "signup" }]);
});
