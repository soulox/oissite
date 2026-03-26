import { test, expect } from './fixtures/auth';

test.describe('Epic 6: VPS Provisioning & Scaling', () => {
  test('TC-016: Provision with SSH Key (US-014)', async ({ authenticatedPage: page }) => {
    // Steps: Provide SSH key; select Ubuntu; provision
    // Expect: Complete ≤15 minutes; SSH reachable; fingerprint matches
    await page.goto('/vps/provision');
    await page.selectOption('[data-testid="os-image"]', 'ubuntu-22.04');
    await page.fill('[data-testid="ssh-public-key"]', 'ssh-rsa AAAAB3NzaC1yc2EAAAADAQABAAACAQ...');
    await page.locator('[data-testid="provision-vps"]').click();
    
    await expect(page.locator('[data-testid="provision-status"]')).toHaveText(/complete/i, { timeout: 900000 });
    const vpsIp = await page.locator('[data-testid="vps-ip"]').textContent();
    expect(vpsIp).toMatch(/^\d+\.\d+\.\d+\.\d+$/);
    // TODO: Verify SSH fingerprint matches
  });

  test('TC-017: Scale CPU/RAM (US-015)', async ({ authenticatedPage: page }) => {
    // Steps: Scale up then down within plan limits
    // Expect: Minimal downtime; billing and dashboard update promptly
    await page.goto('/vps/scale');
    const initialCpu = await page.locator('[data-testid="current-cpu"]').textContent();
    
    await page.selectOption('[data-testid="new-cpu"]', '4');
    await page.locator('[data-testid="scale-up"]').click();
    await expect(page.locator('[data-testid="scale-status"]')).toHaveText(/complete/i, { timeout: 900000 });
    await expect(page.locator('[data-testid="current-cpu"]')).toHaveText('4');
    
    await page.selectOption('[data-testid="new-cpu"]', initialCpu || '2');
    await page.locator('[data-testid="scale-down"]').click();
    await expect(page.locator('[data-testid="scale-status"]')).toHaveText(/complete/i, { timeout: 900000 });
  });
});
