import { expect, test } from '@playwright/test';

test.describe('Landing page & daylight theme', () => {
  test('renders light editorial theme, hero, workshops grid, and navigation without runtime errors', async ({ page }) => {
    const pageErrors: Error[] = [];
    page.on('pageerror', (err) => pageErrors.push(err));

    await page.goto('/');

    await expect(page).toHaveTitle(/ReadUp/i);
    await expect(page.getByRole('banner').getByRole('link', { name: 'ReadUp' }).locator('svg')).toBeVisible();
    await expect(page.locator('link[rel="manifest"]')).toHaveAttribute('href', '/manifest.webmanifest');
    await expect(page.locator('link[rel="apple-touch-icon"]')).toHaveAttribute('href', '/apple-touch-icon.png');
    await expect(page.locator('link[rel="icon"][href="/icon.svg"]')).toHaveCount(1);
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Read faster.');
    await expect(page.getByRole('link', { name: /Start training/i })).toHaveAttribute('href', '/dashboard');
    await expect(page.getByRole('link', { name: /Browse the library/i })).toHaveAttribute('href', '/library');
    await expect(page.getByRole('heading', { name: 'Read at your own pace' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'How a session works' })).toBeVisible();

    const theme = await page.evaluate(() => {
      const style = getComputedStyle(document.body);
      const htmlStyle = getComputedStyle(document.documentElement);
      return {
        colorScheme: htmlStyle.colorScheme,
        backgroundColor: style.backgroundColor,
        overflow: document.documentElement.scrollWidth > window.innerWidth,
      };
    });
    expect(theme.colorScheme).toBe('light');
    expect(theme.backgroundColor).toBe('rgb(255, 255, 255)');
    expect(theme.overflow).toBe(false);

    // Check mobile viewport layout has zero horizontal overflow
    await page.setViewportSize({ width: 360, height: 740 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);

    expect(pageErrors).toEqual([]);
  });

  test('renders light desktop and mobile app navigation shell cleanly', async ({ page }) => {
    const pageErrors: Error[] = [];
    page.on('pageerror', (err) => pageErrors.push(err));

    await page.route('**/api/passages/topics*', (route) => route.fulfill({ json: [] }));
    await page.route('**/api/passages?*', (route) => route.fulfill({ json: { items: [], total: 0, page: 1, pageSize: 12 } }));

    await page.goto('/library');
    await expect(page.getByRole('navigation', { name: 'Main' })).toBeVisible();
    await expect(page.getByRole('navigation', { name: 'Practice studios' })).toBeVisible();

    await page.setViewportSize({ width: 390, height: 844 });
    await page.getByRole('button', { name: 'Open menu' }).click();
    await expect(page.locator('#mobile-menu')).toBeVisible();
    expect(pageErrors).toEqual([]);
  });
});
