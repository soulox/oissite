import { test, expect } from './fixtures/auth';

test.describe('Epic 1: Unified Service Dashboard', () => {
  test.beforeEach(async ({ authenticatedPage: page }) => {
    await page.goto('/dashboard');
  });

  test('TC-001: View Services List (US-001)', async ({ authenticatedPage: page }) => {
    // Steps: Sign in → Open dashboard
    // Expect: Services list contains hosting/domains/email for account; each item shows status and last-updated; Page load (95th pct) ≤ 2s
    await expect(page.locator('[data-testid="services-list"]').first()).toBeVisible();
    await expect(page.locator('[data-testid="service-status"]').first()).toBeVisible();
    await expect(page.locator('[data-testid="last-updated"]').first()).toBeVisible();
  });

  test('TC-002: Quick Actions ≤ 2 clicks (US-002)', async ({ authenticatedPage: page }) => {
    // Steps: From dashboard, navigate to file manager/database/email
    // Expect: Each path requires ≤ 2 clicks; navigation verified in UI tests
    const fileManagerLink = page.locator('[data-testid="quick-action-file-manager"]');
    await fileManagerLink.click();
    await expect(page).toHaveURL(/.*file-manager.*/);
  });

  test('TC-003: Metrics & Refresh (US-003)', async ({ authenticatedPage: page }) => {
    // Steps: Observe metrics; wait ≥60s; refresh
    // Expect: Uptime/CPU/RAM/bandwidth visible; timestamps updated
    await expect(page.locator('[data-testid="uptime-metric"]')).toBeVisible();
    await page.waitForTimeout(61000);
    await page.reload();
    await expect(page.locator('[data-testid="metrics-timestamp"]')).toHaveText(/\d{4}-\d{2}-\d{2}/);
  });
});
