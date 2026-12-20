import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test.describe("Kavi Interior Designer — Pre-Launch E2E & Accessibility Hardening", () => {
  test("1. Mobile (360px) Home -> Enquiry flow + Security Headers + No Horizontal Overflow", async ({
    page,
  }) => {
    const response = await page.goto("/en", { waitUntil: "networkidle" });
    expect(response?.status()).toBe(200);

    // Verify security headers on HTML response
    const headers = response?.headers() ?? {};
    expect(headers["x-content-type-options"]).toBe("nosniff");
    expect(headers["x-frame-options"]).toBe("SAMEORIGIN");
    expect(headers["content-security-policy"]).toContain("default-src 'self'");

    // Mobile 360px horizontal overflow check
    const hasOverflow = await page.evaluate(() => {
      return document.documentElement.scrollWidth > window.innerWidth + 1;
    });
    expect(hasOverflow).toBe(false);

    // Fill Home Enquiry Form
    const form = page
      .locator("form")
      .filter({ has: page.locator('input[name="phone"]') })
      .first();
    await form.scrollIntoViewIfNeeded();
    await form.locator('input[name="name"]').fill("Meenakshi Sundaram");
    await form.locator('input[name="phone"]').fill("9876543210");
    await form.locator('select[name="service"]').selectOption("modular-kitchen");
    await form.locator('input[name="city"]').fill("Coimbatore");
    await form
      .locator('textarea[name="message"]')
      .fill("Need BWP plywood L-shape modular kitchen quote.");

    await form.getByRole("button", { name: /Request Free Consultation/i }).click();

    await expect(page.getByText(/Enquiry Received Successfully!/i)).toBeVisible({
      timeout: 10_000,
    });
  });

  test("2. Cost Estimator Flow: Service -> Sizes -> Material -> Range + Disclaimer -> Enquiry", async ({
    page,
  }) => {
    await page.goto("/en/estimate", { waitUntil: "networkidle" });

    // Clear saved draft so wizard starts reliably at Step 1
    await page.evaluate(() => localStorage.removeItem("kavi_estimator_progress_v2"));
    await page.reload({ waitUntil: "networkidle" });

    // Step 1 -> Step 2
    await page.getByRole("button", { name: /Next: Space Details/i }).click();

    // Step 2 -> Step 3
    await page.getByRole("button", { name: /Next: Material Quality/i }).click();

    // Step 3 -> Step 4
    await page.getByRole("button", { name: /Calculate My Estimate/i }).click();

    // Step 4: Verify Range & Mandatory Disclaimer
    await expect(page.getByText(/approximate estimate range/i)).toBeVisible({ timeout: 10_000 });
    await expect(page.getByText(/₹/)).toBeVisible();

    // Step 4 -> Step 5
    await page.getByRole("button", { name: /Book Free Site Measurement/i }).click();

    // Step 5: Submit Estimate Lead
    await page.getByPlaceholder("e.g. Anand Kumar").fill("Karthikeyan R");
    await page.getByPlaceholder("e.g. 98765 43210").fill("9842211223");
    await page.getByRole("button", { name: /Submit & Schedule Visit/i }).click();

    await expect(page.getByText(/Reference:/i)).toBeVisible({ timeout: 10_000 });
  });

  test("3. Admin Auth & Lead Flow: Login -> Leads -> Lead Detail -> Analytics", async ({
    page,
  }) => {
    await page.goto("/admin/login", { waitUntil: "networkidle" });

    await page.locator("#email").fill("owner@kavi-interiors.com");
    await page.locator("#password").fill("KaviInteriors@2026");
    await page.locator('button[type="submit"]').click();

    // Redirects to /admin after successful login
    await page.waitForURL(/\/admin/, { timeout: 10_000 });

    // Navigate to Leads Management
    await page.goto("/admin/leads", { waitUntil: "networkidle" });
    await expect(
      page.getByRole("heading", { name: /Leads & Enquiries Management/i })
    ).toBeVisible();

    // Verify Analytics KPI dashboard loads for authenticated Owner
    await page.goto("/admin/analytics", { waitUntil: "networkidle" });
    await expect(
      page.getByRole("heading", { name: /Business KPIs & Conversion Analytics/i })
    ).toBeVisible();
  });

  test("4. Axe Accessibility Audit (EN, TA, Estimator, Design Ideas) + Quanta Escape/Focus Return", async ({
    page,
  }) => {
    const routesToAudit = ["/en", "/ta", "/en/estimate", "/en/design-ideas"];

    for (const route of routesToAudit) {
      await page.goto(route, { waitUntil: "networkidle" });
      const results = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
        .analyze();

      const blockingViolations = results.violations.filter(
        (v) => v.impact === "critical" || v.impact === "serious"
      );

      expect(
        blockingViolations,
        `Critical/Serious Axe violations on ${route}: ${JSON.stringify(blockingViolations, null, 2)}`
      ).toEqual([]);
    }

    // Verify Quanta Chat Widget Keyboard Escape & Focus Return on /en
    await page.goto("/en", { waitUntil: "networkidle" });
    const launcher = page.locator('button[aria-label="Chat with Quanta AI interior assistant"]');
    await expect(launcher).toBeVisible();
    await launcher.click();

    const dialog = page.locator('[role="dialog"][aria-modal="true"]');
    await expect(dialog).toBeVisible();

    // Verify Axe cleanliness inside open Quanta chat drawer too
    const dialogAxe = await new AxeBuilder({ page })
      .include('[role="dialog"][aria-modal="true"]')
      .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
      .analyze();

    const dialogBlocking = dialogAxe.violations.filter(
      (v) => v.impact === "critical" || v.impact === "serious"
    );
    expect(dialogBlocking).toEqual([]);

    // Press Escape -> Dialog closes & focus returns to launcher button
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(launcher).toBeFocused();
  });
});
