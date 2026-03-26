/**
 * Example test demonstrating authentication fixture usage
 * This file can be used as a reference or deleted once you understand the pattern
 */

import { test, expect } from './fixtures/auth';
import { waitForPageReady, fillFormField, clickButton } from './helpers/page-helpers';

test.describe('Authentication Example', () => {
  test('should be authenticated via fixture', async ({ authenticatedPage: page }) => {
    // The authenticatedPage fixture automatically logs in before this test runs
    await page.goto('/dashboard');
    
    // Verify we're authenticated by checking for user-specific content
    // Adjust selectors based on your actual dashboard implementation
    const pageTitle = await page.title();
    expect(pageTitle).toBeTruthy();
    
    // Verify we're not on the login page
    expect(page.url()).not.toContain('/login');
  });

  test('can navigate to protected routes', async ({ authenticatedPage: page }) => {
    await page.goto('/dashboard');
    await waitForPageReady(page);
    
    // Example: Check if dashboard elements are visible
    // Replace with actual selectors from your dashboard
    const body = page.locator('body');
    await expect(body).toBeVisible();
  });
});
