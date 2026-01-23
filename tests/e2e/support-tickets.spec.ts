import { test, expect } from './fixtures/auth';

test.describe('Epic 8: Support Ticketing', () => {
  test.beforeEach(async ({ authenticatedPage: page }) => {
    await page.goto('/support/tickets');
  });

  test('TC-020: Create Ticket + Attachments (US-018)', async ({ page }) => {
    // Steps: Create ticket with severity and two 9MB files; try 12MB file
    // Expect: ≤10MB accepted; 12MB rejected; ticket ID returned
    await page.locator('[data-testid="create-ticket"]').click();
    await page.fill('[data-testid="ticket-subject"]', 'Test Issue');
    await page.fill('[data-testid="ticket-description"]', 'Test description');
    await page.selectOption('[data-testid="severity"]', 'high');
    
    const fileInput = page.locator('input[type="file"]');
    // TODO: Create 9MB test files
    await fileInput.setInputFiles(['test-fixtures/9mb-file1.txt', 'test-fixtures/9mb-file2.txt']);
    await page.locator('[data-testid="submit-ticket"]').click();
    await expect(page.locator('[data-testid="ticket-id"]')).toBeVisible();
    
    // Try 12MB file
    await page.locator('[data-testid="create-ticket"]').click();
    await fileInput.setInputFiles('test-fixtures/12mb-file.txt');
    await expect(page.locator('[data-testid="attachment-error"]')).toContainText(/10MB|size limit/i);
  });

  test('TC-021: Reply & Close with Notifications (US-019)', async ({ page }) => {
    // Steps: Reply as user and agent; close ticket
    // Expect: Email notifications sent on responses; SLA timer displayed; closure requires confirmation
    const ticketId = 'TICKET-123';
    await page.goto(`/support/tickets/${ticketId}`);
    
    await page.fill('[data-testid="reply-message"]', 'User reply');
    await page.locator('[data-testid="send-reply"]').click();
    // TODO: Verify email notification sent
    
    // Switch to agent view
    await page.goto(`/admin/support/tickets/${ticketId}`);
    await page.fill('[data-testid="agent-reply"]', 'Agent response');
    await page.locator('[data-testid="send-agent-reply"]').click();
    // TODO: Verify email notification sent
    
    await expect(page.locator('[data-testid="sla-timer"]')).toBeVisible();
    await page.locator('[data-testid="close-ticket"]').click();
    await expect(page.locator('[data-testid="close-confirmation"]')).toBeVisible();
    await page.locator('[data-testid="confirm-close"]').click();
    await expect(page.locator('[data-testid="ticket-status"]')).toHaveText(/closed/i);
  });
});
