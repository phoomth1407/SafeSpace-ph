import { test, expect } from "@playwright/test";
import { assessmentCategories } from "../../src/lib/assessmentQuestions.js";

test("a guest can review, edit, and submit assessment answers in their selected language", async ({ page }) => {
  await page.addInitScript(() => {
    sessionStorage.setItem("safespace:booted", "1");
    localStorage.setItem("safespace_lang", "en");
  });
  await page.goto("/#/assessment");
  await page.getByRole("button", { name: "Continue as guest" }).click();
  const policy = page.getByRole("dialog");
  await policy.getByRole("button", { name: "Decline" }).click();
  await page.getByRole("spinbutton").fill("16");
  await page.getByRole("button", { name: "Yes, I'm Thai" }).click();
  await page.getByRole("button", { name: "Review policy & continue" }).click();
  for (const checkbox of await policy.getByRole("checkbox").all()) await checkbox.check();
  await policy.getByRole("button", { name: "Agree and Continue" }).click();
  await page.getByRole("button", { name: "Start assessment" }).click();

  const questionCard = page.locator(".assessment-question-card");
  const questions = assessmentCategories.flatMap((category) => category.questions.en);
  for (const [index, category] of assessmentCategories.entries()) {
    await page.getByRole("button", { name: "Start this chapter" }).click();
    for (const [questionIndex, question] of category.questions.en.entries()) {
      await expect(questionCard.getByRole("heading", { name: question.q, exact: true })).toBeVisible();
      await questionCard.getByRole("button", { name: question.options[0], exact: true }).click();
      const finalQuestion = index === assessmentCategories.length - 1 && questionIndex === category.questions.en.length - 1;
      await page.getByRole("button", { name: finalQuestion ? "Review your answers" : "Next", exact: true }).click();
    }
  }

  const review = page.getByRole("region", { name: "Review your answers" });
  await expect(review.getByRole("listitem")).toHaveCount(questions.length);
  await expect(review.getByRole("heading", { name: "Review your answers" })).toBeFocused();
  await review.getByRole("button", { name: `Edit · ${questions[0].q}`, exact: true }).click();
  await expect(questionCard.getByRole("button", { name: questions[0].options[0], exact: true })).toHaveAttribute("aria-pressed", "true");
  await questionCard.getByRole("button", { name: questions[0].options[1], exact: true }).click();
  await page.getByRole("button", { name: "Back to review" }).click();
  await expect(review.getByRole("listitem").first()).toContainText(questions[0].options[1]);

  await page.getByRole("button", { name: "EN", exact: true }).click();
  await page.getByRole("button", { name: "ภาษาไทย", exact: true }).click();
  const thaiReview = page.getByRole("region", { name: "ทบทวนคำตอบ" });
  const firstThaiQuestion = assessmentCategories[0].questions.th[0];
  await expect(thaiReview.getByRole("listitem").first()).toContainText(firstThaiQuestion.options[1]);
  await thaiReview.getByRole("button", { name: "ดูผลลัพธ์", exact: true }).click();

  await expect(page).toHaveURL(/#\/result$/);
  const result = await page.evaluate(() => window.history.state.usr.result);
  expect(result.answers).toHaveLength(questions.length);
  expect(result.answers[0]).toMatchObject({ question: firstThaiQuestion.q, answer: firstThaiQuestion.options[1] });
  expect(result.language).toBe("th");
});
