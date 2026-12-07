import { expect, test } from '@playwright/test';

const TEST_PASSAGE = {
  id: 'p-1',
  slug: 'morning-coffee',
  title: 'Morning Coffee',
  summary: 'How a quiet morning routine sets up the day.',
  topic: 'Daily life',
  levelSlug: 'starter',
  cefr: 'A1',
  wordCount: 24,
  estimatedMinutes: 1,
  questionCount: 1,
  content: 'The aroma of fresh coffee fills the kitchen before sunrise. A quiet ritual helps focus the mind for reading.',
  fleschReadingEase: 82,
  fleschKincaidGrade: 4.5,
  glossary: {
    aroma: {
      word: 'aroma',
      partOfSpeech: 'noun',
      meaning: 'A pleasant, noticeable smell.',
      example: 'The aroma of bread came from the bakery.',
    },
  },
};

const TEST_QUESTIONS = [
  {
    id: 'q-1',
    prompt: 'What fills the kitchen before sunrise?',
    options: ['Cold rain', 'The aroma of fresh coffee', 'Loud music', 'Street traffic'],
  },
];

test.describe('Practice session flow', () => {
  test('completes setup, reading, glossary lookup, quiz, and result summary', async ({ page }) => {
    const pageErrors: Error[] = [];
    page.on('pageerror', (err) => pageErrors.push(err));

    // Mock Firebase anonymous sign-up (both emulator and production hosts).
    await page.route('**/v1/accounts:signUp*', (route) =>
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          idToken: 'fake-id-token',
          refreshToken: 'fake-refresh-token',
          expiresIn: '3600',
          localId: 'e2e-user-1',
        }),
      }),
    );
    await page.route('**/v1/accounts:lookup*', (route) =>
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          users: [{ localId: 'e2e-user-1', createdAt: String(Date.now()), lastLoginAt: String(Date.now()) }],
        }),
      }),
    );

    await page.route('**/api/users/me', (route) =>
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          id: 'e2e-user-1',
          email: '',
          name: 'Reader',
          role: 'USER',
          goal: 'BALANCED',
          targetWpm: 160,
          dailyGoalMinutes: 10,
          timezone: 'UTC',
          levelSlug: 'starter',
          onboarded: true,
          createdAt: new Date().toISOString(),
        }),
      }),
    );

    await page.route('**/api/passages/p-1', (route) =>
      route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(TEST_PASSAGE) }),
    );
    await page.route('**/api/passages/p-1/questions', (route) =>
      route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify([]) }),
    );
    await page.route('**/api/passages/recommended', (route) =>
      route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ passage: null }) }),
    );
    await page.route('**/api/practice/sessions', (route) =>
      route.fulfill({
        status: 201,
        contentType: 'application/json',
        body: JSON.stringify({
          id: 's-1',
          passageId: 'p-1',
          passageTitle: 'Morning Coffee',
          levelSlug: 'starter',
          mode: 'MEASURE',
          status: 'IN_PROGRESS',
          readingText: TEST_PASSAGE.content,
          questions: TEST_QUESTIONS,
          targetWpm: null,
          wordCount: 24,
          startedAt: new Date().toISOString(),
          completedAt: null,
          activeDurationMs: null,
          wpm: null,
          comprehension: null,
          effectiveWpm: null,
          correctCount: null,
          totalQuestions: 1,
        }),
      }),
    );
    await page.route('**/api/practice/sessions/s-1/complete', (route) =>
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          session: {
            id: 's-1',
            passageId: 'p-1',
            passageTitle: 'Morning Coffee',
            levelSlug: 'starter',
            mode: 'MEASURE',
            status: 'COMPLETED',
            targetWpm: null,
            wordCount: 24,
            startedAt: new Date().toISOString(),
            completedAt: new Date().toISOString(),
            activeDurationMs: 12000,
            wpm: 180,
            comprehension: 100,
            effectiveWpm: 180,
            correctCount: 1,
            totalQuestions: 1,
          },
          grade: {
            correctCount: 1,
            totalQuestions: 1,
            comprehension: 100,
            answers: [
              {
                questionId: 'q-1',
                prompt: 'What fills the kitchen before sunrise?',
                options: ['Cold rain', 'The aroma of fresh coffee', 'Loud music', 'Street traffic'],
                selectedIndex: 1,
                correctIndex: 1,
                correct: true,
                explanation: 'The passage opens with the aroma of fresh coffee filling the kitchen.',
              },
            ],
          },
          recommendation: {
            type: 'SPEED_UP',
            targetWpm: 200,
            levelUp: false,
            message: 'Strong understanding at 100%. Push your training pace to 200 WPM.',
          },
          nextLevel: null,
        }),
      }),
    );

    await page.goto('/practice/p-1');

    await expect(page.getByRole('heading', { name: 'Morning Coffee' })).toBeVisible();
    await page.getByRole('button', { name: 'Start reading' }).click();

    await expect(page.getByRole('button', { name: 'aroma' })).toBeVisible();
    await page.getByRole('button', { name: 'aroma' }).click();
    await expect(page.getByRole('dialog')).toContainText('A pleasant, noticeable smell.');
    await page.getByRole('button', { name: 'Close definition' }).click();

    await page.getByRole('button', { name: 'I have finished' }).click();

    await expect(page.getByText('What fills the kitchen before sunrise?')).toBeVisible();
    await page.getByText('The aroma of fresh coffee').click();
    await page.getByRole('button', { name: 'Submit answers' }).click();

    await expect(page.getByRole('heading', { name: 'Strong understanding' })).toBeVisible();
    await expect(page.getByText('180', { exact: true }).first()).toBeVisible();
    expect(pageErrors).toEqual([]);
  });
});
