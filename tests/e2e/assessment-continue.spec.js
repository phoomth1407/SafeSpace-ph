import { test, expect } from "@playwright/test";
import { assessmentCategories } from "../../src/lib/assessmentQuestions.js";

test("guests can resume after browser Back or reload and choose a new assessment", async ({ page }) => {
  await page.addInitScript(() => {
    sessionStorage.setItem("safespace:booted", "1");
    localStorage.setItem("safespace_lang", "en");
  });
  await page.goto("/");
  const openAssessment = () => page.locator(".home-page").getByRole("link", { name: "Start assessment" }).click();
  await openAssessment();

  const guest = page.getByRole("button", { name: "Continue as guest" });
  const policy = page.getByRole("dialog");
  const startGuest = async (share) => {
    await guest.click();
    const prompt = page.getByRole("alertdialog");
    const next = prompt.getByRole("button", { name: "Continue", exact: true });
    const yes = prompt.getByRole("radio", { name: "Yes, share my risk score" });
    const no = prompt.getByRole("radio", { name: "No, keep my score private" });
    await expect(yes).not.toBeChecked();
    await expect(no).not.toBeChecked();
    await expect(next).toBeDisabled();
    await (share ? yes : no).check();
    await next.click();
    await policy.getByRole("button", { name: "Decline" }).click();
    await page.getByRole("spinbutton").fill("16");
    await page.getByRole("button", { name: "Yes, I'm Thai" }).click();
    const review = page.getByRole("button", { name: "Review policy & continue" });
    await expect(review).toBeEnabled();
    await review.click();
    for (const checkbox of await policy.getByRole("checkbox").all()) await checkbox.check();
    await policy.getByRole("button", { name: "Agree and Continue" }).click();
    await page.getByRole("button", { name: "Start assessment" }).click();
    await page.getByRole("button", { name: "Start this chapter" }).click();
  };

  await startGuest(false);
  const [first, second] = assessmentCategories[0].questions.en;
  const card = page.locator(".assessment-question-card");
  const mali = page.getByRole("button", { name: "Wave to Mali for another message" });
  await expect(mali).toContainText("Hi, I’m Mali");
  await mali.press("Enter");
  await expect(mali).toContainText("There’s no right or wrong answer.");
  await expect(card.locator('[aria-pressed="true"]')).toHaveCount(0);
  await page.getByRole("button", { name: "Hide Mali" }).click();
  await expect(mali).toHaveCount(0);
  const firstChoice = card.getByRole("button", { name: first.options[0], exact: true });
  await firstChoice.click();
  await page.getByRole("button", { name: "Next", exact: true }).click();
  await expect(card.getByRole("heading", { name: second.q, exact: true })).toBeVisible();
  await page.goBack();
  await openAssessment();

  const resume = page.getByRole("alertdialog", { name: "Continue your assessment?" });
  await expect(resume.getByRole("button", { name: "Continue where I left off" })).toBeFocused();
  await resume.getByRole("button", { name: "Continue where I left off" }).click();
  await expect(card.getByRole("heading", { name: second.q, exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Back", exact: true }).click();
  await expect(firstChoice).toHaveAttribute("aria-pressed", "true");

  await page.goBack();
  await openAssessment();
  await resume.getByRole("button", { name: "Start a new assessment" }).click();
  await expect(guest).toBeVisible();
  await startGuest(true);
  await expect(firstChoice).toHaveAttribute("aria-pressed", "false");

  await firstChoice.click();
  await page.getByRole("button", { name: "Next", exact: true }).click();
  await expect(card.getByRole("heading", { name: second.q, exact: true })).toBeVisible();
  await page.reload();
  await resume.getByRole("button", { name: "Continue where I left off" }).click();
  await expect(card.getByRole("heading", { name: second.q, exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Back", exact: true }).click();
  await expect(firstChoice).toHaveAttribute("aria-pressed", "true");
});
