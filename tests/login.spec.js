import { test, expect } from "@playwright/test";
const credentials = require("../data/credentials.json");

let cookieBtn;

test.describe("Login Feature", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("https://ask.permission.io/ai", {
      waitUntil: "domcontentloaded",
      timeout: 60000,
    });

    // Hardcoded wait (replace with smarter wait later)
    await page.waitForTimeout(10000);

    // Accept cookies if banner appears
    cookieBtn = page.locator("#onetrust-accept-btn-handler");
    if (await cookieBtn.isVisible().catch(() => false)) {
      await cookieBtn.click();
    }
  });

  test("Validate a successful login with valid credentials", async ({
    page,
  }) => {
    //   // Click on the login button
    await page.getByRole("button", { name: "Log in" }).click();
    // // Accept cookies if the banner appears
    // const cookieBtn = page.locator("#onetrust-accept-btn-handler");
    // if (await cookieBtn.isVisible({ timeout: 60000 })) {
    //   await cookieBtn.click();
    // }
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

    // Manual CAPTCHA handling
    await page.pause(); // pauses browser so you can solve manually

    // Wait for the welcome text after successful login
    await expect(page.getByText("Welcome to Permission")).toBeVisible({
      timeout: 60000,
    });
  });

  test("Test login failure with incorrect credentials", async ({ page }) => {
    //   // Click on the login button
    await page.getByRole("button", { name: "Log in" }).click();
    // // Accept cookies if the banner appears
    // const cookieBtn = page.locator("#onetrust-accept-btn-handler");
    // if (await cookieBtn.isVisible({ timeout: 60000 })) {
    //   await cookieBtn.click();
    // }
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

    // Manual CAPTCHA handling
    await page.pause(); // pauses browser so you can solve manually

    // Wait until error message is visible and validate text
    const errorMsg = page.getByRole("status");
    await expect(errorMsg).toBeVisible({ timeout: 600000 });
    await expect(errorMsg).toContainText("Invalid Credentials");
  });

  test.skip("Test account lockout after multiple failed login attempts.", async ({
    page,
  }) => {
    /*
  Unable to verify multiple failed attempts due to CAPTCHA.
  Manual testing required. Alternatively, we may need to
  remove CAPTCHA in the dev/staging environment to
  automate this test.
*/
  });

  test.afterEach(async ({ page }) => {
    await page.close();
  });
});
