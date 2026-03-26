import { test, expect } from './fixtures/auth';

test.describe('Epic 3: Website Deployment', () => {
  test('TC-009: Template Selection (US-007)', async ({ authenticatedPage: page }) => {
    // Steps: Open deploy flow; choose template
    // Expect: Template metadata displayed; selection persisted to review step
    await page.goto('/deploy');
    await expect(page.locator('[data-testid="template-gallery"]')).toBeVisible();
    await page.locator('[data-testid="template-card"]').first().click();
    await expect(page.locator('[data-testid="selected-template"]')).toBeVisible();
    // Navigate to review step to verify persistence
    await page.locator('[data-testid="next-step"]').click(); // Domain step
    await page.locator('[data-testid="next-step"]').click(); // Plan step
    await page.locator('[data-testid="next-step"]').click(); // Review step
    await expect(page.locator('[data-testid="selected-template"]')).toBeVisible();
  });

  test('TC-010: ≤5-Step Flow & ≤10m Deploy (US-008)', async ({ authenticatedPage: page }) => {
    // Steps: template → domain → plan → review → deploy; monitor progress
    // Expect: Exactly 5 steps; baseline plan deploy completes ≤10 minutes; progress visible
    await page.goto('/deploy');
    // Step 1: Template
    await page.locator('[data-testid="template-card"]').first().click();
    await page.locator('[data-testid="next-step"]').click();
    // Step 2: Domain
    await page.fill('[data-testid="domain-input"]', 'example.com');
    await page.locator('[data-testid="next-step"]').click();
    // Step 3: Plan
    await page.locator('[data-testid="plan-basic"]').click();
    await page.locator('[data-testid="next-step"]').click();
    // Step 4: Review
    await expect(page.locator('[data-testid="review-summary"]')).toBeVisible();
    await page.locator('[data-testid="confirm-deploy"]').click();
    // Step 5: Deploy
    await expect(page.locator('[data-testid="deployment-progress"]')).toBeVisible();
    await expect(page.locator('[data-testid="deployment-complete"]')).toBeVisible({ timeout: 600000 });
  });
});
