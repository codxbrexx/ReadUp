import { expect, test } from '@playwright/test';
import type { PracticeSession, ProgressOverview, UserProfile } from '@readup/types';

async function mockAuthAndProgressApis(page: import('@playwright/test').Page, uid: string) {
  let profile: UserProfile = {
    id: uid,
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
  };
  const patchPayloads: Array<Record<string, unknown>> = [];

  await page.route('**/v1/accounts:signUp*', (route) =>
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        idToken: 'fake-token',
        refreshToken: 'fake-refresh',
        expiresIn: '3600',
        localId: uid,
      }),
    }),
  );

  await page.route('**/v1/accounts:lookup*', (route) =>
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        users: [{ localId: uid, createdAt: String(Date.now()), lastLoginAt: String(Date.now()) }],
      }),
    }),
  );

  await page.route('**/api/users/me', async (route) => {
    if (route.request().method() === 'PATCH') {
      const body = route.request().postDataJSON() as Record<string, unknown>;
      patchPayloads.push(body);
      profile = { ...profile, ...body } as UserProfile;
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(profile),
      });
      return;
    }
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(profile),
    });
  });

  const now = Date.now();
  const sessions: PracticeSession[] = [
    {
      id: 'm1',
      passageId: 'p1',
      passageTitle: 'River notes',
      levelSlug: 'intermediate',
      mode: 'MEASURE',
      status: 'COMPLETED',
      targetWpm: 180,
      wordCount: 240,
      startedAt: new Date(now - 3600_000).toISOString(),
      completedAt: new Date(now - 3500_000).toISOString(),
      activeDurationMs: 75_000,
      wpm: 192,
      comprehension: 88,
      effectiveWpm: 169,
      correctCount: 4,
      totalQuestions: 5,
    },
    {
      id: 'm2',
      passageId: 'p2',
      passageTitle: 'Harbour breeze',
      levelSlug: 'intermediate',
      mode: 'MEASURE',
      status: 'COMPLETED',
      targetWpm: 180,
      wordCount: 220,
      startedAt: new Date(now - 7200_000).toISOString(),
      completedAt: new Date(now - 7100_000).toISOString(),
      activeDurationMs: 70_000,
      wpm: 188,
      comprehension: 85,
      effectiveWpm: 160,
      correctCount: 4,
      totalQuestions: 5,
    },
    {
      id: 'm3',
      passageId: 'p3',
      passageTitle: 'Night train',
      levelSlug: 'intermediate',
      mode: 'MEASURE',
      status: 'COMPLETED',
      targetWpm: 180,
      wordCount: 230,
      startedAt: new Date(now - 10_800_000).toISOString(),
      completedAt: new Date(now - 10_700_000).toISOString(),
      activeDurationMs: 74_000,
      wpm: 186,
      comprehension: 84,
      effectiveWpm: 156,
      correctCount: 4,
      totalQuestions: 5,
    },
    {
      id: 'pacer-1',
      passageId: 'p4',
      passageTitle: 'Guided pacer 1',
      levelSlug: 'intermediate',
      mode: 'PACER',
      status: 'COMPLETED',
      targetWpm: 240,
      wordCount: 240,
      startedAt: new Date(now - 14_400_000).toISOString(),
      completedAt: new Date(now - 14_300_000).toISOString(),
      activeDurationMs: 60_000,
      wpm: 240,
      comprehension: 92,
      effectiveWpm: 221,
      correctCount: 5,
      totalQuestions: 5,
    },
    {
      id: 'pacer-2',
      passageId: 'p5',
      passageTitle: 'Guided pacer 2',
      levelSlug: 'intermediate',
      mode: 'PACER',
      status: 'COMPLETED',
      targetWpm: 240,
      wordCount: 240,
      startedAt: new Date(now - 18_000_000).toISOString(),
      completedAt: new Date(now - 17_900_000).toISOString(),
      activeDurationMs: 60_000,
      wpm: 238,
      comprehension: 90,
      effectiveWpm: 214,
      correctCount: 5,
      totalQuestions: 5,
    },
  ];

  const overview: ProgressOverview = {
    summary: {
      totalSessions: sessions.length,
      totalWords: 1170,
      totalMinutes: 6,
      averageWpm: 192,
      bestWpm: 240,
      averageComprehension: 88,
      averageEffectiveWpm: 169,
      currentStreak: 2,
      longestStreak: 2,
      today: { minutes: 6, sessions: 5, goalMinutes: 10 },
    },
    trend: [
      {
        sessionId: 'm1',
        completedAt: new Date(now - 3500_000).toISOString(),
        passageTitle: 'River notes',
        wpm: 192,
        comprehension: 88,
        effectiveWpm: 169,
      },
    ],
    activity: [{ date: new Date().toISOString().slice(0, 10), minutes: 6, sessions: 5 }],
    levels: [{ levelSlug: 'intermediate', sessions: 5, averageWpm: 192, averageComprehension: 88 }],
    recommendation: {
      type: 'SPEED_UP',
      message: 'Understanding stayed strong on your recent reads.',
      targetWpm: 190,
      levelUp: false,
    },
  };

  await page.route('**/api/progress', (route) =>
    route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(overview) }),
  );
  await page.route('**/api/practice/sessions*', (route) =>
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ items: sessions, total: sessions.length, page: 1, pageSize: 30 }),
    }),
  );
  await page.route('**/api/fluency/runs', (route) =>
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ runs: [], repeatedRuns: 0, transferRuns: 0, oralRuns: 0 }),
    }),
  );
  await page.route('**/api/comprehension/attempts', (route) =>
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ attempts: [], total: 0, passed: 0, independentPassed: 0 }),
    }),
  );
  await page.route('**/api/books/progress', (route) =>
    route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify([]) }),
  );

  return { patchPayloads };
}

test.describe('Roadmap completion: Features 2.4, 2.5, 4.8, and 6.4', () => {
  test('Feature 4.8 (/spelling): recurring final-e misses unlock targeted repair + unseen transfer check', async ({
    page,
  }) => {
    await page.goto('/spelling');
    await expect(page.getByRole('heading', { name: 'Practise spelling independently' })).toBeVisible();

    const firstPackCard = page
      .locator('div')
      .filter({ has: page.getByRole('heading', { name: 'Silent-e drop vs consonant doubling (-ing)', exact: true }) })
      .filter({ has: page.getByRole('button', { name: 'Open pack' }) })
      .last();
    await firstPackCard.getByRole('button', { name: 'Open pack' }).click();

    await page.getByLabel('Your spelling').fill('hopeing');
    await page.getByRole('button', { name: 'Check' }).click();
    await page.getByRole('button', { name: 'Studio' }).click();

    const secondPackCard = page
      .locator('div')
      .filter({ has: page.getByRole('heading', { name: 'Everyday final silent-e verbs (-ing)', exact: true }) })
      .filter({ has: page.getByRole('button', { name: 'Open pack' }) })
      .last();
    await secondPackCard.getByRole('button', { name: 'Open pack' }).click();

    await page.getByLabel('Your spelling').fill('makeing');
    await page.getByRole('button', { name: 'Check' }).click();
    await page.getByRole('button', { name: 'Studio' }).click();

    await expect(page.getByRole('heading', { name: 'Targeted error-pattern transfer check' })).toBeVisible();
    await expect(page.getByText('Observed across 2 distinct words')).toBeVisible();

    await page.getByRole('button', { name: 'Practise & transfer' }).click();
    await expect(page.getByRole('heading', { name: 'Drop final silent -e before -ing' })).toBeVisible();

    await page.getByLabel('Apply the rule').fill('riding');
    await page.getByRole('button', { name: 'Check transfer' }).click();
    await expect(page.getByText('Correct: “riding”.')).toBeVisible();
  });

  test('Feature 6.4 (/progress): weighs comparable self-paced baselines separately and supports accept + undo', async ({
    page,
  }) => {
    const { patchPayloads } = await mockAuthAndProgressApis(page, 'e2e-pace-user');

    await page.goto('/progress');
    await expect(page.getByRole('heading', { name: 'Your progress' })).toBeVisible();
    await expect(page.getByText('3 comparable baseline sessions (2 paced separate)')).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Understanding stayed steady across 3 sessions' })).toBeVisible();

    await page.getByRole('button', { name: 'Accept 190 WPM' }).click();
    await expect(page.getByRole('button', { name: 'Undo change (restore 180 WPM)' })).toBeVisible();

    await page.getByRole('button', { name: 'Undo change (restore 180 WPM)' }).click();
    await expect(page.getByRole('button', { name: 'Accept 190 WPM' })).toBeVisible();

    const wpmPatches = patchPayloads.filter((payload) => 'targetWpm' in payload);
    expect(wpmPatches).toEqual([{ targetWpm: 190 }, { targetWpm: 180 }]);
  });

  test('Features 2.4 & 2.5 (/learn): decodable story preview + Sam/Tam transfer, and exception words with separate spelling review', async ({
    page,
  }) => {
    await page.goto('/learn');

    // Feature 2.4: untaught digraph preview
    await page.getByRole('tab', { name: 'Foundations · sh & th digraphs' }).click();
    await expect(page.getByText('Untaught patterns flagged for preview')).toBeVisible();
    await expect(page.getByText('ship', { exact: true })).toBeVisible();

    // Switch back to Sam sat -> Tam sat transfer fixture
    await page.getByRole('tab', { name: 'Foundations · s, a, m, t' }).click();
    await page.getByRole('button', { name: 'Reveal next line' }).click();
    await expect(page.getByText('Sam had a mat.')).toBeVisible();
    await page.getByRole('button', { name: 'Sam', exact: true }).click();
    await page.getByRole('button', { name: /Read unseen transfer story: Tam sat/i }).click();

    await page.getByRole('button', { name: 'Reveal next line' }).click();
    await page.getByRole('button', { name: 'Sam', exact: true }).click();
    await expect(page.getByText(/Sam was in the first story/i)).toBeVisible();
    await page.getByRole('button', { name: 'Tam', exact: true }).click();
    await expect(page.getByText('Completed with support.', { exact: true })).toBeVisible();

    // Feature 2.5: "said" span highlighting + "sed" queues spelling review while keeping reading credit
    const irregularSection = page.getByRole('region', {
      name: 'Common words with unexpected spellings',
    });
    await expect(irregularSection.getByLabel('Letter groups for said')).toBeVisible();
    await irregularSection.getByRole('button', { name: 'Hide model for recall' }).click();
    await irregularSection.getByRole('button', { name: 'said', exact: true }).click();
    await irregularSection.getByLabel('2. Written reconstruction in a new sentence').fill('sed');
    await irregularSection.getByRole('button', { name: 'Check recall' }).click();

    await expect(irregularSection.getByText(/Reading recognition passed · Written: Needs spelling review/)).toBeVisible();
    await expect(irregularSection.getByText(/First difference at position 2: expected "a", got "e"/)).toBeVisible();

    // Pronunciation variant changes unexpected span for "been"
    await irregularSection.getByRole('tab', { name: 'been', exact: true }).click();
    await expect(irregularSection.getByText(/US pronunciation \(\/bɪn\/\)/)).toBeVisible();
    await irregularSection.getByRole('button', { name: 'UK', exact: true }).click();
    await expect(irregularSection.getByText(/UK pronunciation \(\/biːn\/\)/)).toBeVisible();
  });
});
