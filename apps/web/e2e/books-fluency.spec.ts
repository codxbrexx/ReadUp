import { expect, test } from '@playwright/test';
import type { BookProgress, FluencyRun } from '@readup/types';

async function mockAuthAndUser(page: import('@playwright/test').Page, uid: string) {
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
  await page.route('**/api/users/me', (route) =>
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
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
      }),
    }),
  );
}

test.describe('Phase 3.7 Books & Phase 6 Fluency Studio', () => {
  test('Phase 3.7 (/books): confirms Ch. 1, peeks at Ch. 3 without spoiling recaps, revisits Ch. 1, and finishes book', async ({
    page,
  }) => {
    test.setTimeout(60_000);
    const pageErrors: Error[] = [];
    page.on('pageerror', (err) => pageErrors.push(err));

    await mockAuthAndUser(page, 'e2e-books-user');

    const bookStore = new Map<string, BookProgress>();
    await page.route('**/api/books/progress', (route) =>
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(Array.from(bookStore.values())),
      }),
    );
    await page.route('**/api/books/progress/*', async (route) => {
      const bookId = route.request().url().split('/').pop() ?? 'book-river-town';
      const body = route.request().postDataJSON() as {
        version: string;
        activeChapterIndex: number;
        activeParagraphIndex: number;
        confirmChapter?: boolean;
        markFinished?: boolean;
      };
      const prev = bookStore.get(bookId);
      const prevConfirmed = prev?.furthestConfirmedChapterIndex ?? -1;
      const furthestConfirmedChapterIndex = body.confirmChapter
        ? Math.max(prevConfirmed, body.activeChapterIndex)
        : prevConfirmed;
      const updated: BookProgress = {
        bookId,
        version: body.version,
        activeChapterIndex: body.activeChapterIndex,
        activeParagraphIndex: body.activeParagraphIndex,
        furthestConfirmedChapterIndex,
        completedAt: body.markFinished ? (prev?.completedAt ?? new Date().toISOString()) : (prev?.completedAt ?? null),
        updatedAt: new Date().toISOString(),
      };
      bookStore.set(bookId, updated);
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(updated),
      });
    });

    await page.goto('/books');
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Long-form reading continuity');

    await page.getByRole('button', { name: 'Start Chapter 1' }).first().click();
    await expect(page.getByText('Confirmed through Chapter 0 of 3')).toBeVisible();

    // Confirm Chapter 1 finished
    await page.getByRole('button', { name: 'Confirm Chapter 1 finished' }).click();
    await expect(page.getByText('Confirmed through Chapter 1 of 3')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Spoiler-safe recap (1)' })).toBeVisible();

    // Peek ahead to Chapter 3 -> activeChapterIndex jumps to 2, confirmed stays 0, recap count stays 1
    await page.getByRole('button', { name: 'Ch. 3' }).click();
    await expect(page.getByRole('status')).toContainText(
      'Peeking ahead: your confirmed completion stays at Chapter 1, so later recaps remain hidden.',
    );
    await expect(page.getByRole('button', { name: 'Spoiler-safe recap (1)' })).toBeVisible();

    // Revisit Chapter 1, open recap panel and verify only Chapter 1 recap is shown
    await page.getByRole('button', { name: 'Ch. 1' }).click();
    await page.getByRole('button', { name: 'Spoiler-safe recap (1)' }).click();
    await expect(page.getByText(/Chapter 1 recap:/)).toBeVisible();
    await expect(page.getByText(/Chapter 3 recap:/)).toHaveCount(0);

    // Jump to Chapter 3 and mark the book finished
    await page.getByRole('button', { name: 'Ch. 3' }).click();
    await page.getByRole('button', { name: 'Mark book finished' }).click();
    await expect(page.getByText('Book finished')).toBeVisible();

    expect(pageErrors).toEqual([]);
  });

  test('Phase 6 (/fluency): phrase rereading + unseen transfer kept separate, plus private mic-denied oral practice', async ({
    page,
  }) => {
    test.setTimeout(60_000);
    const pageErrors: Error[] = [];
    page.on('pageerror', (err) => pageErrors.push(err));

    await mockAuthAndUser(page, 'e2e-fluency-user');

    // Simulate denied/unavailable mic before page script runs
    await page.addInitScript(() => {
      Object.defineProperty(navigator, 'mediaDevices', {
        configurable: true,
        value: {
          getUserMedia: () => Promise.reject(new DOMException('Permission denied', 'NotAllowedError')),
        },
      });
    });

    const runs: FluencyRun[] = [];
    await page.route('**/api/fluency/runs', async (route) => {
      if (route.request().method() === 'POST') {
        const body = route.request().postDataJSON() as Omit<FluencyRun, 'id' | 'createdAt'>;
        const created: FluencyRun = {
          ...body,
          id: body.runId,
          createdAt: new Date().toISOString(),
        };
        runs.unshift(created);
        await route.fulfill({
          status: 201,
          contentType: 'application/json',
          body: JSON.stringify(created),
        });
      } else {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({
            totalRuns: runs.length,
            repeatedRuns: runs.filter((r) => r.kind === 'PHRASE_REREAD' && !r.isTransfer).length,
            transferRuns: runs.filter((r) => r.isTransfer).length,
            oralRuns: runs.filter((r) => r.kind === 'ORAL_PRACTICE').length,
            recent: runs.slice(0, 12),
          }),
        });
      }
    });

    await page.goto('/fluency');
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Phrase reading & oral rehearsal');

    // 1. Phrase reading + unseen transfer check
    await page.getByRole('button', { name: 'Practise', exact: true }).first().click();
    for (let i = 0; i < 4; i++) {
      await page.getByRole('button', { name: 'Next phrase' }).click();
    }
    await page.getByRole('button', { name: /Read full sentence/i }).click();
    await page.getByRole('radio', { name: /No, everyone still arrived on time/i }).click();
    await page.getByRole('button', { name: /Continue to unseen transfer/i }).click();

    await expect(page.getByText(/Unseen transfer passage/i)).toBeVisible();
    await page.getByRole('radio', { name: /Yes, before the opening bell/i }).click();
    await page.getByRole('button', { name: /Finish phrase & transfer check/i }).click();
    await expect(page.getByText('Phrase & transfer runs recorded')).toBeVisible();
    await page.getByRole('button', { name: 'Back to Fluency Studio' }).click();

    // Verify stats distinguish repeated vs unseen transfer
    expect(runs.filter((r) => r.kind === 'PHRASE_REREAD' && !r.isTransfer)).toHaveLength(1);
    expect(runs.filter((r) => r.isTransfer)).toHaveLength(1);

    // 2. Private Oral Practice with mic denied -> graceful silent fallback
    await page.getByRole('button', { name: 'Open', exact: true }).first().click();
    await page.getByRole('button', { name: 'Record privately on device' }).click();
    await expect(page.getByRole('status')).toContainText('Microphone access is off');
    await page.getByRole('radio', { name: /To catch the River Road bus/i }).click();
    await page.getByRole('button', { name: 'Finish oral practice' }).click();
    await expect(page.getByText(/Session complete/i)).toBeVisible();
    await page.getByRole('button', { name: 'Back to Fluency Studio' }).click();

    expect(runs.filter((r) => r.kind === 'ORAL_PRACTICE')).toHaveLength(1);
    expect(pageErrors).toEqual([]);
  });
});


test('a downloaded book opens and reloads offline', async ({page,context}) => {
  await page.goto('/books');
  await page.getByRole('button',{name:/Download text pack/}).first().click();
  const link = page.getByRole('link',{name:'Open offline reader'}).first();
  await expect(link).toBeVisible();
  const path = await link.getAttribute('href');
  await context.setOffline(true);
  await page.goto(path!);
  await expect(page.getByRole('heading',{name:'The River Road Letters'})).toBeVisible();
  await page.reload();
  await expect(page.getByRole('heading',{name:/Chapter 3/})).toBeVisible();
});
