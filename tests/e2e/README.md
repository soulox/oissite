# E2E Test Suite

Test skeletons generated from `docs/test-cases.md` (derived from PRD Functional Requirements).

## Structure

- `dashboard.spec.ts` - Epic 1: Unified Service Dashboard (TC-001..TC-003)
- `file-management.spec.ts` - Epic 2: File Management (TC-004..TC-008)
- `deployment.spec.ts` - Epic 3: Website Deployment (TC-009..TC-010)
- `email-management.spec.ts` - Epic 4: Email Account Management (TC-011..TC-012)
- `domain-dns.spec.ts` - Epic 5: Domain & DNS Management (TC-013..TC-015)
- `vps.spec.ts` - Epic 6: VPS Provisioning & Scaling (TC-016..TC-017)
- `cloud-scaling.spec.ts` - Epic 7: Cloud Auto-Scaling (TC-018..TC-019)
- `support-tickets.spec.ts` - Epic 8: Support Ticketing (TC-020..TC-021)

## Setup

### Prerequisites

1. **Install dependencies** (already done):
   ```bash
   npm install -D @playwright/test
   npx playwright install chromium
   ```

2. **Configure test user credentials** (optional):
   Create a `.env.local` file or set environment variables:
   ```bash
   TEST_USER_EMAIL=test@example.com
   TEST_USER_PASSWORD=TestPassword123!
   PLAYWRIGHT_TEST_BASE_URL=http://localhost:3000
   ```

3. **Start the development server**:
   The Playwright config automatically starts the dev server, but you can also run:
   ```bash
   npm run dev
   ```

### Test Infrastructure

- **`playwright.config.ts`**: Main configuration with baseURL, browser settings, and web server
- **`fixtures/auth.ts`**: Authentication fixtures that automatically log in users
- **`fixtures/test-data.ts`**: Reusable test data generators
- **`helpers/page-helpers.ts`**: Common page interaction utilities

## Running Tests

```bash
# Run all tests (starts dev server automatically)
npm run test:e2e

# Run in UI mode (interactive)
npm run test:e2e:ui

# Run in headed mode (see browser)
npm run test:e2e:headed

# Debug tests step-by-step
npm run test:e2e:debug

# View test report
npm run test:e2e:report

# Run specific test file
npx playwright test dashboard.spec.ts

# Run tests matching a pattern
npx playwright test --grep "TC-001"
```

## Using Test Fixtures

### Authenticated Tests

Use the `authenticatedPage` fixture for tests that require login:

```typescript
import { test, expect } from './fixtures/auth';

test('My authenticated test', async ({ authenticatedPage: page }) => {
  // Page is already authenticated
  await page.goto('/dashboard');
  // ... test code
});
```

### Custom Test User

Override default test user credentials:

```typescript
test('Test with custom user', async ({ authenticatedPage: page, testUser }) => {
  // testUser.email and testUser.password are available
  // Use authenticatedPage which is already logged in
});
```

### Test Data Helpers

Import test data generators:

```typescript
import { generateTestServices, testFiles } from './fixtures/test-data';

test('Test with generated data', async ({ page }) => {
  const services = generateTestServices(5);
  // Use services in your test
});
```

## Page Helpers

Use helper functions for common operations:

```typescript
import { fillFormField, clickButton, waitForElement } from './helpers/page-helpers';

test('Form interaction', async ({ page }) => {
  await fillFormField(page, 'email-input', 'test@example.com');
  await clickButton(page, 'submit-button');
  await waitForElement(page, '[data-testid="success-message"]');
});
```

## Notes

- Tests inherit NFR gates from PRD Section 6 (performance, security, accessibility)
- Test IDs (TC-###) align to `docs/test-cases.md`
- Story IDs (US-###) align to `docs/epics-and-stories.md`
- FR IDs (FR-###) align to `PRD.md` Section 5
- Screenshots and videos are captured on test failures
- Test artifacts are stored in `tests/e2e/test-results/` and `tests/e2e/playwright-report/`
