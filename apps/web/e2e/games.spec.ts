import { expect, test } from '@playwright/test';

test.describe('Phase 7 Games (/games)', () => {
  test('supports Word Ladder alternate routes, Story Detective clue pinning + reload persistence, and Branching Story rewind', async ({
    page,
  }) => {
    const pageErrors: Error[] = [];
    page.on('pageerror', (err) => pageErrors.push(err));

    await page.goto('/games');

    // 1. Word Ladder (alternate valid route: cat -> cot -> cog -> dog, rejecting direct cat -> dog)
    await page.getByRole('button', { name: 'Play Word ladder' }).click();
    const ladderInput = page.getByLabel('Next 3-letter word');

    await ladderInput.fill('dog');
    await page.getByRole('button', { name: 'Step', exact: true }).click();
    await expect(page.getByRole('status')).toContainText('Multiple positions changed');

    await ladderInput.fill('cot');
    await page.getByRole('button', { name: 'Step', exact: true }).click();
    await ladderInput.fill('cog');
    await page.getByRole('button', { name: 'Step', exact: true }).click();
    await ladderInput.fill('dog');
    await page.getByRole('button', { name: 'Step', exact: true }).click();
    await expect(page.getByRole('status')).toContainText('Reached “dog” in 3 steps');
    await expect(page.getByText(/Personal best 1 of/i)).toBeVisible();

    // Restart and repeat the exact same pack: distinct completed pack count stays 1
    await page.getByRole('button', { name: 'Restart ladder' }).click();
    await ladderInput.fill('cot');
    await page.getByRole('button', { name: 'Step', exact: true }).click();
    await ladderInput.fill('cog');
    await page.getByRole('button', { name: 'Step', exact: true }).click();
    await ladderInput.fill('dog');
    await page.getByRole('button', { name: 'Step', exact: true }).click();
    await expect(page.getByText(/Personal best 1 of/i)).toBeVisible();
    await page.getByRole('button', { name: 'Choose a game' }).click();

    // 2. Story Detective: partial feedback on irrelevant clue, then solve with wet umbrella clue
    await page.getByRole('button', { name: 'Play Story detective' }).click();
    await page.getByRole('button', { name: /red canvas bag/i }).click();
    await page.getByRole('radio', { name: /It was raining outside/i }).click();
    await page.getByRole('button', { name: 'Check case' }).click();
    await expect(page.getByRole('status')).toContainText('do not prove it yet');

    // Reload preserves pinned clue
    await page.reload();
    await page.getByRole('button', { name: 'Play Story detective' }).click();
    await expect(page.getByRole('button', { name: /red canvas bag/i })).toHaveAttribute(
      'aria-pressed',
      'true'
    );

    // Unpin bag, pin dripping umbrella, solve case
    await page.getByRole('button', { name: /red canvas bag/i }).click();
    await page.getByRole('button', { name: /umbrella dripping water/i }).click();
    await page.getByRole('button', { name: 'Check case' }).click();
    await expect(page.getByRole('status')).toContainText('Sentence 3 gives direct evidence');
    await page.getByRole('button', { name: 'Choose a game' }).click();

    // 3. Branching Story Adventure: explore two endings via rewind
    await page.getByRole('button', { name: 'Play Reading adventures' }).click();
    await page.getByRole('button', { name: /Take the River Road bus/i }).click();
    await page.getByRole('button', { name: /Get off to join Tariq/i }).click();
    await expect(page.getByText('Story ending reached')).toBeVisible();
    await expect(page.getByText('Endings explored: 1 of 3')).toBeVisible();

    // Rewind to decision and take the other branch
    await page.getByRole('button', { name: /Along River Road/i }).click();
    await page.getByRole('button', { name: /Stay on the bus straight to the library/i }).click();
    await expect(page.getByText('Endings explored: 2 of 3')).toBeVisible();

    expect(pageErrors).toEqual([]);
  });
});

test('offers advanced word matching independently of beginner games', async ({ page }) => {
  await page.goto('/games');
  await page.getByLabel('Word match and sentence builder level').selectOption('C2');
  await page.getByRole('button', { name: 'Play Word match' }).click();
  const options = ['corollary', 'equivocation', 'provenance'];
  for (const name of options)
    await expect(page.getByRole('button', { name, exact: true })).toBeVisible();
});
