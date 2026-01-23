import { test, expect } from './fixtures/auth';

test.describe('Epic 4: Email Account Management', () => {
  test.beforeEach(async ({ authenticatedPage: page }) => {
    await page.goto('/email');
  });

  test('TC-011: Create Mailbox Policy (US-009)', async ({ authenticatedPage: page }) => {
    // Steps: Create mailbox with weak vs strong password
    // Expect: Weak rejected with policy message; strong accepted
    await page.locator('[data-testid="create-mailbox"]').click();
    await page.fill('[data-testid="email-address"]', 'test@example.com');
    await page.fill('[data-testid="password"]', 'weak');
    await page.locator('[data-testid="submit"]').click();
    await expect(page.locator('[data-testid="password-error"]')).toContainText(/policy/i);
    
    await page.fill('[data-testid="password"]', 'StrongP@ssw0rd123');
    await page.locator('[data-testid="submit"]').click();
    await expect(page.locator('[data-testid="mailbox-created"]')).toBeVisible();
  });

  test('TC-012: List & Delete Mailbox (US-010)', async ({ authenticatedPage: page }) => {
    // Steps: List mailboxes; delete one
    // Expect: Quota shown; delete confirmed; list updates ≤1 minute
    await expect(page.locator('[data-testid="mailbox-list"]')).toBeVisible();
    await expect(page.locator('[data-testid="quota-usage"]').first()).toBeVisible();
    
    await page.locator('[data-testid="delete-mailbox"]').first().click();
    await expect(page.locator('[data-testid="delete-confirmation"]')).toBeVisible();
    await page.locator('[data-testid="confirm-delete"]').click();
    await expect(page.locator('[data-testid="mailbox-list"]')).not.toContainText('test@example.com', { timeout: 60000 });
  });
});
