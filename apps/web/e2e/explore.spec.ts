import { expect, test } from '@playwright/test';

test.describe('Phase 1 Explore Levels (/explore)', () => {
  test('supports Level Atlas preview, Parallel Texts across 7 levels with anchor fallback, and Quick Sampler', async ({
    page,
  }) => {
    test.setTimeout(60_000);
    const pageErrors: Error[] = [];
    page.on('pageerror', (err) => pageErrors.push(err));

    await page.goto('/');
    await page.getByRole('link', { name: 'Explore levels', exact: true }).click();
    await page.waitForURL('**/explore');
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Find your starting point');

    // 1. Level Atlas preview & Spelling strand switch
    await page.getByRole('tab', { name: /C2/i }).click();
    await expect(page.getByText(/Competing interpretations of transit data/i)).toBeVisible();
    await page.getByRole('button', { name: 'Reveal worked answer' }).click();
    await expect(page.getByText(/Worked answer:/i)).toBeVisible();

    await page.getByRole('radio', { name: 'Spelling preview' }).click();
    await page.getByRole('tab', { name: /B1/i }).click();
    await page.getByRole('button', { name: 'Set spelling band to B1' }).click();

    // 2. Parallel Texts (Same topic across 7 levels)
    await page.getByRole('button', { name: 'Same topic · 7 levels' }).click();
    await expect(page.getByRole('heading', { name: /Monday Bridge Closure/i })).toBeVisible();

    // Switch to C1, select the evidence section, then drop down to A2 and verify fallback disclosure
    await page.getByRole('button', { name: 'C1', exact: true }).click();
    await page.getByRole('button', { name: /Ridership Counts & Limits/i }).click();
    await page.getByRole('button', { name: 'A2', exact: true }).click();
    await expect(page.getByRole('status')).toContainText('moved to the closest matching section in A2');
    await page.getByRole('button', { name: 'Walkers using Park Footbridge' }).click();
    await expect(page.getByText(/Correct:/i)).toBeVisible();

    // 3. Quick Sampler (partial evidence -> 3/3 suggestion)
    await page.getByRole('button', { name: 'Quick sampler' }).click();
    await page.getByRole('button', { name: 'See suggested level' }).click();
    await expect(page.getByRole('status')).toContainText('Limited evidence (0 of 3 answered)');

    await page.getByRole('radio', { name: 'Leaving earlier' }).click();
    await page.getByRole('radio', { name: 'Surface runoff and flooding' }).click();
    await page.getByRole('radio', { name: 'Constant compass lines at the cost of distorted polar sizes' }).click();
    await page.getByRole('button', { name: 'See suggested level' }).click();
    await expect(page.getByRole('status')).toContainText('Suggested: Advanced (C1–C2)');

    expect(pageErrors).toEqual([]);
  });
});

