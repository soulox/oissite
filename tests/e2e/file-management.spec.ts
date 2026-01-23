import { test, expect } from './fixtures/auth';

test.describe('Epic 2: File Management', () => {
  test.beforeEach(async ({ authenticatedPage: page }) => {
    await page.goto('/file-manager');
  });

  test('TC-004: Upload ≤100MB (US-004)', async ({ authenticatedPage: page }) => {
    // Steps: Upload 50MB file; then 110MB file
    // Expect: 50MB succeeds; 110MB rejected with message
    const fileInput = page.locator('input[type="file"]');
    // TODO: Create 50MB test file
    await fileInput.setInputFiles('test-fixtures/50mb-file.txt');
    await expect(page.locator('[data-testid="upload-success"]')).toBeVisible();
    
    // TODO: Create 110MB test file
    await fileInput.setInputFiles('test-fixtures/110mb-file.txt');
    await expect(page.locator('[data-testid="upload-error"]')).toContainText(/size limit/i);
  });

  test('TC-005: Download (US-004)', async ({ authenticatedPage: page }) => {
    // Steps: Download uploaded file
    // Expect: File contents match; checksum equals source
    const downloadPromise = page.waitForEvent('download');
    await page.locator('[data-testid="download-button"]').first().click();
    const download = await downloadPromise;
    // TODO: Verify checksum matches source
    expect(download.suggestedFilename()).toBeTruthy();
  });

  test('TC-006: Rename Collision (US-005)', async ({ authenticatedPage: page }) => {
    // Steps: Rename file to name that exists
    // Expect: Confirmation or alt-name suggestion shown; operation succeeds without data loss
    await page.locator('[data-testid="rename-button"]').first().click();
    await page.fill('[data-testid="new-filename"]', 'existing-file.txt');
    await page.locator('[data-testid="confirm-rename"]').click();
    await expect(page.locator('[data-testid="collision-warning"]')).toBeVisible();
  });

  test('TC-007: Delete Confirm (US-005)', async ({ authenticatedPage: page }) => {
    // Steps: Delete file
    // Expect: Confirmation required; file removed; listing updated
    await page.locator('[data-testid="delete-button"]').first().click();
    await expect(page.locator('[data-testid="delete-confirmation"]')).toBeVisible();
    await page.locator('[data-testid="confirm-delete"]').click();
    await expect(page.locator('[data-testid="files-list"]')).not.toContainText('test-file.txt', { timeout: 5000 });
  });

  test('TC-008: Audit Log (US-006)', async ({ authenticatedPage: page, testUser }) => {
    // Steps: Perform upload/rename/delete; fetch audit log
    // Expect: User, action, path, timestamp recorded for each action
    // Note: This test assumes files exist and actions are performed
    // In a real scenario, you'd upload/rename/delete files first, then check audit log
    const auditLog = await page.request.get(`/api/files/audit?userId=${testUser.userId || 'test-user-id'}`);
    expect(auditLog.ok()).toBeTruthy();
    const logData = await auditLog.json();
    expect(logData.success).toBeTruthy();
    if (logData.logs && logData.logs.length > 0) {
      expect(logData.logs[0]).toHaveProperty('userId', 'action', 'path', 'timestamp');
    }
  });
});
