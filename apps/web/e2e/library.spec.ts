import { expect, test } from '@playwright/test';

const SAMPLE_PASSAGES = [
  {
    id: 'p-1',
    slug: 'morning-coffee',
    title: 'Morning Coffee',
    summary: 'How a quiet morning routine sets up the day.',
    topic: 'Daily life',
    levelSlug: 'starter',
    cefr: 'A1',
    wordCount: 110,
    estimatedMinutes: 1,
    questionCount: 3,
  },
  {
    id: 'p-2',
    slug: 'city-gardens',
    title: 'Rooftop Gardens',
    summary: 'Communities turning concrete roofs into shared green space.',
    topic: 'Environment',
    levelSlug: 'basic',
    cefr: 'A2',
    wordCount: 185,
    estimatedMinutes: 1,
    questionCount: 4,
  },
];

test.describe('Library & auth resilience', () => {
  test('shows a recoverable error alert when /api/passages returns 200 HTML instead of JSON', async ({ page }) => {
    const pageErrors: Error[] = [];
    page.on('pageerror', (err) => pageErrors.push(err));

    await page.route('**/api/passages/topics*', (route) =>
      route.fulfill({ status: 200, contentType: 'text/html; charset=utf-8', body: '<!DOCTYPE html><html></html>' }),
    );
    await page.route('**/api/passages?*', (route) =>
      route.fulfill({ status: 200, contentType: 'text/html; charset=utf-8', body: '<!DOCTYPE html><html></html>' }),
    );
    await page.route('**/api/passages', (route) =>
      route.fulfill({ status: 200, contentType: 'text/html; charset=utf-8', body: '<!DOCTYPE html><html></html>' }),
    );

    await page.goto('/library');

    const alert = page.locator('[role="alert"]:not(#__next-route-announcer__)');
    await expect(alert).toBeVisible({ timeout: 15_000 });
    await expect(alert).toContainText('Unexpected response from the ReadUp server');
    await expect(page.getByRole('button', { name: 'Try again' })).toBeVisible();
    expect(pageErrors).toEqual([]);
  });

  test('shows an actionable error on /dashboard when Firebase returns CONFIGURATION_NOT_FOUND', async ({ page }) => {
    const pageErrors: Error[] = [];
    page.on('pageerror', (err) => pageErrors.push(err));

    await page.route('**/v1/accounts:signUp*', (route) =>
      route.fulfill({
        status: 400,
        contentType: 'application/json',
        body: JSON.stringify({
          error: {
            code: 400,
            message: 'CONFIGURATION_NOT_FOUND',
            errors: [{ message: 'CONFIGURATION_NOT_FOUND', domain: 'global', reason: 'invalid' }],
          },
        }),
      }),
    );

    await page.goto('/dashboard');

    const alert = page.locator('[role="alert"]:not(#__next-route-announcer__)');
    await expect(alert).toBeVisible({ timeout: 15_000 });
    await expect(alert).toContainText('Firebase Authentication is not set up for this project');
    expect(pageErrors).toEqual([]);
  });

  test('filters passages by level, topic, and search query', async ({ page }) => {
    const pageErrors: Error[] = [];
    page.on('pageerror', (err) => pageErrors.push(err));

    await page.route('**/api/passages/topics*', (route) =>
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(['Daily life', 'Environment']),
      }),
    );

    await page.route('**/api/passages?*', (route) => {
      const url = new URL(route.request().url());
      const level = url.searchParams.get('level');
      const topic = url.searchParams.get('topic');
      const search = url.searchParams.get('search')?.toLowerCase();

      const items = SAMPLE_PASSAGES.filter(
        (p) =>
          (!level || p.levelSlug === level) &&
          (!topic || p.topic === topic) &&
          (!search || p.title.toLowerCase().includes(search) || p.topic.toLowerCase().includes(search)),
      );

      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ items, total: items.length, page: 1, pageSize: 9 }),
      });
    });

    await page.goto('/library');

    await expect(page.getByText('Morning Coffee')).toBeVisible();
    await expect(page.getByText('Rooftop Gardens')).toBeVisible();

    await page.getByRole('radio', { name: 'Basic' }).click();
    await expect(page.getByText('Rooftop Gardens')).toBeVisible();
    await expect(page.getByText('Morning Coffee')).toBeHidden();

    await page.getByLabel('Filter by topic').selectOption('Daily life');
    await expect(page.getByText('No passages match')).toBeVisible();

    await page.getByRole('button', { name: 'Clear filters' }).click();
    await expect(page.getByText('Morning Coffee')).toBeVisible();
    await expect(page.getByText('Rooftop Gardens')).toBeVisible();
    expect(pageErrors).toEqual([]);
  });
});
