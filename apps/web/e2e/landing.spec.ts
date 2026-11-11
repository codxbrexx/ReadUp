import { expect, test } from '@playwright/test';

test.describe('Landing page', () => {
  test('renders value proposition and navigation links without runtime errors', async ({ page }) => {
    const pageErrors: Error[] = [];
    page.on('pageerror', (err) => pageErrors.push(err));

    await page.goto('/');

    await expect(page).toHaveTitle(/ReadUp/i);
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Read faster.');
    await expect(page.getByRole('link', { name: /Start training/i })).toHaveAttribute('href', '/dashboard');
    await expect(page.getByRole('link', { name: /Browse the library/i })).toHaveAttribute('href', '/library');
    await expect(page.getByRole('heading', { name: 'How a session works' })).toBeVisible();

    expect(pageErrors).toEqual([]);
  });
});

