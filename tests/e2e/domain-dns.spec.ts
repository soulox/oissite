import { test, expect } from './fixtures/auth';

test.describe('Epic 5: Domain & DNS Management', () => {
  test('TC-013: Search & Register (US-011)', async ({ authenticatedPage: page }) => {
    // Steps: Search available domain; register with privacy on/off
    // Expect: Real-time availability feedback; registration succeeds; privacy flag stored
    await page.goto('/domains/search');
    await page.fill('[data-testid="domain-search"]', 'example123.com');
    await page.locator('[data-testid="search-button"]').click();
    await expect(page.locator('[data-testid="availability-status"]')).toContainText(/available|unavailable/i);
    
    if (await page.locator('[data-testid="availability-status"]').textContent() === 'available') {
      await page.locator('[data-testid="register-button"]').click();
      await page.check('[data-testid="whois-privacy"]');
      await page.locator('[data-testid="complete-registration"]').click();
      await expect(page.locator('[data-testid="registration-success"]')).toBeVisible();
    }
  });

  test('TC-014: Transfer Status Tracking (US-012)', async ({ authenticatedPage: page }) => {
    // Steps: Start transfer; poll status
    // Expect: Status shows pending → approved/failed with reason
    await page.goto('/domains/transfer');
    await page.fill('[data-testid="domain-name"]', 'example.com');
    await page.fill('[data-testid="auth-code"]', 'ABC123');
    await page.locator('[data-testid="start-transfer"]').click();
    
    await expect(page.locator('[data-testid="transfer-status"]')).toHaveText(/pending/i);
    // TODO: Poll or wait for status change
    await page.waitForFunction(() => {
      const status = document.querySelector('[data-testid="transfer-status"]')?.textContent;
      return status === 'approved' || status === 'failed';
    }, { timeout: 300000 });
  });

  test('TC-015: DNS CRUD (US-013)', async ({ authenticatedPage: page }) => {
    // Steps: Add A, AAAA, CNAME, MX, TXT; edit; delete
    // Expect: Provider updates; UI reflects changes within expected latency
    await page.goto('/domains/example.com/dns');
    
    // Add A record
    await page.locator('[data-testid="add-record"]').click();
    await page.selectOption('[data-testid="record-type"]', 'A');
    await page.fill('[data-testid="record-name"]', '@');
    await page.fill('[data-testid="record-value"]', '192.0.2.1');
    await page.locator('[data-testid="save-record"]').click();
    await expect(page.locator('[data-testid="dns-record"]')).toContainText('192.0.2.1', { timeout: 30000 });
    
    // Edit record
    await page.locator('[data-testid="edit-record"]').first().click();
    await page.fill('[data-testid="record-value"]', '192.0.2.2');
    await page.locator('[data-testid="save-record"]').click();
    await expect(page.locator('[data-testid="dns-record"]')).toContainText('192.0.2.2', { timeout: 30000 });
    
    // Delete record
    await page.locator('[data-testid="delete-record"]').first().click();
    await page.locator('[data-testid="confirm-delete"]').click();
    await expect(page.locator('[data-testid="dns-record"]')).not.toContainText('192.0.2.2', { timeout: 30000 });
  });
});
