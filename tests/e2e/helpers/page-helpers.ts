import { Page, expect } from '@playwright/test';

/**
 * Page helper utilities for common test operations
 */

/**
 * Wait for page to be fully loaded and ready
 */
export async function waitForPageReady(page: Page) {
  await page.waitForLoadState('networkidle');
  await page.waitForLoadState('domcontentloaded');
}

/**
 * Wait for API response with retry
 */
export async function waitForAPIResponse(
  page: Page,
  urlPattern: string | RegExp,
  options: { timeout?: number; retries?: number } = {}
): Promise<Response | null> {
  const { timeout = 30000, retries = 3 } = options;
  let lastError: Error | null = null;

  for (let i = 0; i < retries; i++) {
    try {
      const response = await page.waitForResponse(
        (response) => {
          const url = response.url();
          if (typeof urlPattern === 'string') {
            return url.includes(urlPattern);
          }
          return urlPattern.test(url);
        },
        { timeout: timeout / retries }
      );
      return response;
    } catch (error) {
      lastError = error as Error;
      if (i < retries - 1) {
        await page.waitForTimeout(1000); // Wait before retry
      }
    }
  }

  throw lastError || new Error(`Failed to get API response for ${urlPattern}`);
}

/**
 * Fill form field by label or data-testid
 */
export async function fillFormField(
  page: Page,
  field: string,
  value: string,
  options: { byLabel?: boolean } = {}
) {
  const { byLabel = false } = options;
  
  if (byLabel) {
    await page.getByLabel(field).fill(value);
  } else {
    const selector = `[data-testid="${field}"], input[name="${field}"], textarea[name="${field}"]`;
    await page.locator(selector).first().fill(value);
  }
}

/**
 * Click button by text or data-testid
 */
export async function clickButton(
  page: Page,
  button: string,
  options: { byText?: boolean } = {}
) {
  const { byText = false } = options;
  
  if (byText) {
    await page.getByRole('button', { name: button }).click();
  } else {
    const selector = `[data-testid="${button}"], button:has-text("${button}")`;
    await page.locator(selector).first().click();
  }
}

/**
 * Wait for element to be visible with custom timeout
 */
export async function waitForElement(
  page: Page,
  selector: string,
  options: { timeout?: number; visible?: boolean } = {}
) {
  const { timeout = 10000, visible = true } = options;
  const locator = page.locator(selector);
  
  if (visible) {
    await locator.waitFor({ state: 'visible', timeout });
  } else {
    await locator.waitFor({ state: 'attached', timeout });
  }
  
  return locator;
}

/**
 * Verify toast/notification message
 */
export async function expectToastMessage(
  page: Page,
  message: string | RegExp,
  options: { timeout?: number } = {}
) {
  const { timeout = 5000 } = options;
  const toastSelector = '[data-testid="toast"], [role="status"], .toast, [class*="toast"]';
  
  await page.waitForSelector(toastSelector, { timeout, state: 'visible' });
  const toastText = await page.locator(toastSelector).first().textContent();
  
  if (typeof message === 'string') {
    expect(toastText).toContain(message);
  } else {
    expect(toastText).toMatch(message);
  }
}

/**
 * Wait for navigation to complete
 */
export async function waitForNavigation(
  page: Page,
  urlPattern: string | RegExp,
  options: { timeout?: number } = {}
) {
  const { timeout = 10000 } = options;
  
  if (typeof urlPattern === 'string') {
    await page.waitForURL((url) => url.pathname.includes(urlPattern), { timeout });
  } else {
    await page.waitForURL(urlPattern, { timeout });
  }
}

/**
 * Take screenshot with timestamp (useful for debugging)
 */
export async function takeDebugScreenshot(page: Page, name: string) {
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  await page.screenshot({ 
    path: `tests/e2e/screenshots/${name}-${timestamp}.png`,
    fullPage: true,
  });
}

/**
 * Check if element exists without throwing
 */
export async function elementExists(page: Page, selector: string): Promise<boolean> {
  try {
    await page.locator(selector).waitFor({ state: 'attached', timeout: 1000 });
    return true;
  } catch {
    return false;
  }
}

/**
 * Get text content safely (returns empty string if element not found)
 */
export async function getTextContentSafe(page: Page, selector: string): Promise<string> {
  try {
    const element = page.locator(selector).first();
    if (await element.count() > 0) {
      return (await element.textContent()) || '';
    }
    return '';
  } catch {
    return '';
  }
}
