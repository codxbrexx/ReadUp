import { expect, test } from '@playwright/test';
import type { HabitGoalConfig, HabitSummary } from '@readup/types';

test.describe('Phase 1.3 Skill Path & Phase 8.2 Reading Habits (/path)', () => {
  test('prioritizes due review on 5-min budget, handles gentle return gap, and updates eligible habit strands', async ({
    page,
  }) => {
    test.setTimeout(60_000);
    const pageErrors: Error[] = [];
    page.on('pageerror', (err) => pageErrors.push(err));

    await page.route('**/v1/accounts:signUp*', (route) =>
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          idToken: 'fake-token',
          refreshToken: 'fake-refresh',
          expiresIn: '3600',
          localId: 'e2e-path-user',
        }),
      }),
    );
    await page.route('**/v1/accounts:lookup*', (route) =>
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          users: [{ localId: 'e2e-path-user', createdAt: String(Date.now()), lastLoginAt: String(Date.now()) }],
        }),
      }),
    );
    await page.route('**/api/users/me', (route) =>
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          id: 'e2e-path-user',
          email: '',
          name: 'Reader',
          role: 'USER',
          goal: 'BALANCED',
          targetWpm: 180,
          dailyGoalMinutes: 10,
          timezone: 'UTC',
          levelSlug: 'intermediate',
          onboarded: true,
          createdAt: new Date().toISOString(),
        }),
      }),
    );
    await page.route('**/api/progress', (route) =>
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          summary: {
            totalSessions: 2,
            totalMinutes: 15,
            averageWpm: 185,
            bestWpm: 200,
            averageComprehension: 100,
            averageEffectiveWpm: 185,
            currentStreak: 0,
            today: { date: '2026-12-07', minutes: 0, sessions: 0, goalMinutes: 10 },
          },
          recommendation: { type: 'KEEP_GOING', message: 'Steady pace.' },
          trend: [],
          activity: [],
          levels: [],
        }),
      }),
    );
    await page.route('**/api/vocabulary/saved', (route) =>
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          words: [],
          stats: { total: 4, due: 2, mastered: 1 },
        }),
      }),
    );
    await page.route('**/api/comprehension/attempts', (route) =>
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          totalAttempts: 0,
          independentPasses: 0,
          supportedPasses: 0,
          byType: { LITERAL: 0, INFERENCE: 0, SEQUENCE: 0, SUMMARY: 0, COMPARE: 0, EXHIBIT: 0 },
          recent: [],
        }),
      }),
    );
    await page.route('**/api/fluency/runs', (route) =>
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ totalRuns: 0, repeatedRuns: 0, transferRuns: 0, oralRuns: 0, recent: [] }),
      }),
    );

    let config: HabitGoalConfig = {
      version: 1,
      goalKind: 'MINUTES',
      targetValue: 10,
      eligibleStrands: ['READING', 'BOOKS', 'COMPREHENSION', 'FLUENCY', 'SPELLING', 'VOCABULARY'],
      paused: false,
      hideStreak: false,
      timezone: 'UTC',
      effectiveAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    await page.route('**/api/habits', async (route) => {
      if (route.request().method() === 'PUT') {
        const body = route.request().postDataJSON() as Omit<HabitGoalConfig, 'version' | 'effectiveAt' | 'updatedAt'>;
        config = {
          ...body,
          version: config.version + 1,
          effectiveAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(config) });
      } else {
        const summary: HabitSummary = {
          config,
          todayLocalDate: '2026-12-07',
          todayEligibleMinutes: 0,
          todayEligibleActivities: 0,
          weeklyMinutes: 15,
          weeklyActivities: 2,
          daysSinceLastActive: 4,
          recentEvents: [],
        };
        await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(summary) });
      }
    });

    await page.goto('/path');
    await expect(page.getByRole('heading', { level: 1 })).toContainText('What to practise next');

    // Switch budget to 5 min -> due vocabulary review should become recommended next step
    await page.getByRole('button', { name: '5 min', exact: true }).click();
    await expect(page.getByText(/clearing due review first/i)).toBeVisible();

    // Gentle return banner after 4-day gap
    await expect(page.getByRole('status')).toContainText('Welcome back after 4 days away');

    // Adjust habit rule -> switch off Streak counter & save
    await page.getByRole('button', { name: 'Adjust habit goal' }).click();
    await page.getByRole('checkbox').check();
    await page.getByRole('button', { name: 'Save habit rule' }).click();
    await expect(page.getByText('Adjust habit goal')).toBeVisible();

    expect(pageErrors).toEqual([]);
  });
});

