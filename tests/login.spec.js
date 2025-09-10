import { test, expect } from "@playwright/test";
const credentials = require("../data/credentials.json");

test.describe("Login Feature", () => {
  test.beforeEach(async ({ page }) => {
    // Increase hook timeout to match slow page load
    test.setTimeout(90_000);
    await page.goto("https://ask.permission.io/", {
      waitUntil: "domcontentloaded", // more reliable than "networkidle"
      timeout: 60_000,
    });
  });

  test("Validate a successful login with valid credentials", async ({
    page,
  }) => {
    //   // Click on the login button
    await page.getByRole("button", { name: "Log in" }).click();
    // Accept cookies if the banner appears
    const cookieBtn = page.locator("#onetrust-accept-btn-handler");
    if (await cookieBtn.isVisible({ timeout: 60000 })) {
      await cookieBtn.click();
    }
    // Wait until it's attached & visible
    await cookieBtn.waitFor({ state: "visible", timeout: 60000 });
    // Then click
    await cookieBtn.click();
    // Enter email
    await page.locator('[name="email"]').fill(credentials.validUser.email);
    // Enter password
    await page
      .locator('[name="password"]')
      .fill(credentials.validUser.password);
    // Click on the submit button
    await page.locator('[type="submit"]').click();
    // Detect if reCAPTCHA iframe is present
    const captchaFrame = page
      .frameLocator('iframe[name="c-84az5si5m0bc"]')
      .locator("body"); // or any element inside the frame

    if (await captchaFrame.isVisible({ timeout: 5000 }).catch(() => false)) {
      console.log("CAPTCHA detected, please solve manually...");
      await page.pause();
    }
    // Wait for the welcome text after successful login
    await expect(page.getByText("Welcome to Permission")).toBeVisible({
      timeout: 60000,
    });
  });

  test("Test login failure with incorrect credentials", async ({ page }) => {
    //   // Click on the login button
    await page.getByRole("button", { name: "Log in" }).click();
    // Accept cookies if the banner appears
    const cookieBtn = page.locator("#onetrust-accept-btn-handler");
    if (await cookieBtn.isVisible({ timeout: 5000 })) {
      await cookieBtn.click();
    }
    // Then click
    await cookieBtn.click();
    // Enter email
    await page.locator('[name="email"]').fill(credentials.invalidUser.email);
    // Enter password
    await page
      .locator('[name="password"]')
      .fill(credentials.invalidUser.password);
    // Click on the submit button
    await page.locator('[type="submit"]').click();
    // Detect if reCAPTCHA iframe is present
    const captchaFrame = page
      .frameLocator('iframe[name="c-84az5si5m0bc"]')
      .locator("body"); // or any element inside the frame

    if (await captchaFrame.isVisible({ timeout: 5000 }).catch(() => false)) {
      console.log("CAPTCHA detected, please solve manually...");
      await page.pause();
    }
    // Wait until error message is visible and validate text
    const errorMsg = page.getByRole("status");
    await expect(errorMsg).toBeVisible({ timeout: 600000 });
    await expect(errorMsg).toContainText("Invalid Credentials");
  });

  test.afterEach(async ({ page }) => {
    await page.close();
  });
});
