import { test as base, expect } from '@playwright/test';

/**
 * Test fixtures for authentication
 * Provides authenticated page and user context for tests
 */

export interface AuthenticatedUser {
  email: string;
  password: string;
  userId?: string;
  firstname?: string;
  lastname?: string;
}

/**
 * Default test user credentials
 * Override via environment variables or test-specific fixtures
 */
const defaultTestUser: AuthenticatedUser = {
  email: process.env.TEST_USER_EMAIL || 'test@example.com',
  password: process.env.TEST_USER_PASSWORD || 'TestPassword123!',
};

/**
 * Authenticated page fixture
 * Automatically logs in before each test that uses it
 */
export const test = base.extend<{
  authenticatedPage: typeof base['page'];
  testUser: AuthenticatedUser;
}>({
  testUser: [defaultTestUser, { option: true }],

  authenticatedPage: async ({ page, testUser }, use) => {
    // Navigate to login page
    await page.goto('/login');

    // Fill in login form
    await page.fill('[data-testid="email-input"], input[type="email"], input[name="email"]', testUser.email);
    await page.fill('[data-testid="password-input"], input[type="password"], input[name="password"]', testUser.password);

    // Submit login form
    const submitButton = page.locator(
      '[data-testid="login-submit"], button[type="submit"], button:has-text("Sign In"), button:has-text("Login")'
    ).first();
    await submitButton.click();

    // Wait for successful login (redirect to dashboard or session established)
    // Check for either redirect to dashboard or success indicator
    await Promise.race([
      page.waitForURL(/\/dashboard|\/client-portal/, { timeout: 10000 }),
      page.waitForSelector('[data-testid="dashboard"], [data-testid="services-list"]', { timeout: 10000 }).catch(() => null),
      // Fallback: wait for navigation away from login page
      page.waitForFunction(() => !window.location.pathname.includes('/login'), { timeout: 10000 }),
    ]);

    // Verify authentication by checking session cookie or user context
    const cookies = await page.context().cookies();
    const hasAuthSession = cookies.some(cookie => cookie.name === 'auth-session');
    
    if (!hasAuthSession) {
      // Try to verify via API call
      const sessionResponse = await page.request.get('/api/auth/session');
      const sessionData = await sessionResponse.json();
      
      if (!sessionData.success) {
        throw new Error('Authentication failed: Could not establish session');
      }
    }

    // Use the authenticated page in tests
    await use(page);

    // Cleanup: logout after test (optional, can be disabled for faster tests)
    if (process.env.TEST_KEEP_SESSION !== 'true') {
      try {
        await page.request.post('/api/auth/logout');
      } catch (error) {
        // Ignore logout errors in cleanup
      }
    }
  },
});

export { expect };
