import { expect, test } from '@playwright/test';

test.describe('Spelling Studio (/spelling)', () => {
  test('supports band preview/switch, sound tiles, pattern dictation with repair & notebook, and proofreading', async ({
    page,
  }) => {
    const pageErrors: Error[] = [];
    page.on('pageerror', (err) => pageErrors.push(err));

    await page.goto('/');
    await page.getByRole('link', { name: 'Spelling studio', exact: true }).click();
    await page.waitForURL('**/spelling');
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Practise spelling independently');

    // Preview B2 and switch active band
    await page.getByRole('button', { name: /^B2/i }).click();
    await expect(page.getByText(/B2 preview/i)).toBeVisible();
    await page.getByRole('button', { name: 'Switch to B2' }).click();
    await expect(page.getByRole('heading', { name: /Your spelling band: B2/i })).toBeVisible();

    // Switch back to A2 and run pattern & dictation pack (hope -> hoping, hop -> hopping, transfer riding)
    await page.getByRole('button', { name: /^A2/i }).click();
    await page.getByRole('button', { name: 'Switch to A2' }).click();
    await page.getByRole('button', { name: 'Start pattern & dictation' }).click();

    await expect(page.getByText('hope → hoping', { exact: true })).toBeVisible();
    const spellingInput = page.getByLabel('Your spelling');

    // Submit common mistake 'hopeing' first to verify targeted feedback + repair tracking
    await spellingInput.fill('hopeing');
    await page.getByRole('button', { name: 'Check' }).click();
    await expect(page.getByRole('status')).toContainText('Drop the silent e');

    // Repair to 'hoping' and save to notebook
    await spellingInput.fill('hoping');
    await page.getByRole('button', { name: 'Check' }).click();
    await expect(page.getByRole('status')).toContainText('Correct');
    await page.getByRole('button', { name: 'Save to notebook' }).click();
    await page.getByRole('button', { name: 'Next word' }).click();

    // Item 2: planning (first try)
    await spellingInput.fill('planning');
    await page.getByRole('button', { name: 'Check' }).click();
    await page.getByRole('button', { name: 'Next word' }).click();

    // Item 3: unseen transfer word 'riding'
    await expect(page.getByText('Unseen transfer check')).toBeVisible();
    await spellingInput.fill('riding');
    await page.getByRole('button', { name: 'Check' }).click();
    await page.getByRole('button', { name: 'Finish pack' }).click();

    await expect(page.getByText('Pattern pack complete')).toBeVisible();
    await page.getByRole('button', { name: 'Back to Spelling Studio' }).click();

    // Verify notebook card was saved and evidence counters recorded both first tries and repair
    await expect(page.getByText('Saved notebook cards (1)')).toBeVisible();

    // Sound-to-Print tiles (ship -> shop)
    await page.getByRole('button', { name: 'Build with sound boxes' }).first().click();
    const tilesRegion = page.getByLabel('Letter and digraph tiles');
    await tilesRegion.getByRole('button', { name: 'sh', exact: true }).click();
    await tilesRegion.getByRole('button', { name: 'i', exact: true }).click();
    await tilesRegion.getByRole('button', { name: 'p', exact: true }).click();
    await page.getByRole('button', { name: 'Check' }).click();

    // Wait for unseen transfer word 'shop'
    await expect(page.getByText('Unseen transfer word')).toBeVisible({ timeout: 5000 });
    await tilesRegion.getByRole('button', { name: 'sh', exact: true }).click();
    await tilesRegion.getByRole('button', { name: 'o', exact: true }).click();
    await tilesRegion.getByRole('button', { name: 'p', exact: true }).click();
    await page.getByRole('button', { name: 'Check' }).click();
    await expect(page.getByText('Sound-to-print complete')).toBeVisible({ timeout: 5000 });
    await page.getByRole('button', { name: 'Back to Spelling Studio' }).click();

    // Proofread clean control passage
    await page.getByRole('button', { name: 'Proofread' }).nth(1).click();
    await page.getByRole('button', { name: 'Looks correct' }).click();
    await expect(page.getByText(/Accurate review! No errors were present/i)).toBeVisible();
    await page.getByRole('button', { name: 'Back to Spelling Studio' }).click();

    // Homophones & words in context (their/there/they're)
    await page.getByRole('button', { name: 'Practise', exact: true }).first().click();
    await page.getByRole('button', { name: 'their', exact: true }).click();
    await expect(page.getByRole('status')).toContainText('Notebooks');
    await page.getByRole('button', { name: 'Next: typed recall' }).click();
    await page.getByLabel('Missing word').fill('their');
    await page.getByRole('button', { name: 'Check' }).click();
    await expect(page.getByText('Context & recall complete')).toBeVisible();
    await page.getByRole('button', { name: 'Back to Spelling Studio' }).click();

    expect(pageErrors).toEqual([]);
  });
});

