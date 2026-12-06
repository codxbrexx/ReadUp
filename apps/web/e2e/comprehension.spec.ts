import { expect, test } from '@playwright/test';

test.describe('Phase 5 Comprehension Lab (/comprehension)', () => {
  test('exercises sequencing, summary revision, two-source comparison with citations, and timetable exhibits', async ({
    page,
  }) => {
    test.setTimeout(60_000);
    const pageErrors: Error[] = [];
    page.on('pageerror', (err) => pageErrors.push(err));

    const recordedAttempts: Array<Record<string, unknown>> = [];
    await page.route('**/v1/accounts:signUp*', (route) =>
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          idToken: 'fake-token',
          refreshToken: 'fake-refresh',
          expiresIn: '3600',
          localId: 'e2e-lab-user',
        }),
      }),
    );
    await page.route('**/v1/accounts:lookup*', (route) =>
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          users: [{ localId: 'e2e-lab-user', createdAt: String(Date.now()), lastLoginAt: String(Date.now()) }],
        }),
      }),
    );
    await page.route('**/api/users/me', (route) =>
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          id: 'e2e-lab-user',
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
    await page.route('**/api/comprehension/attempts', async (route) => {
      if (route.request().method() === 'POST') {
        const body = route.request().postDataJSON() as Record<string, unknown>;
        recordedAttempts.push(body);
        await route.fulfill({
          status: 201,
          contentType: 'application/json',
          body: JSON.stringify({ ...body, id: body.attemptId, createdAt: new Date().toISOString() }),
        });
      } else {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({
            totalAttempts: recordedAttempts.length,
            independentPasses: recordedAttempts.length,
            supportedPasses: 0,
            byType: { LITERAL: 0, INFERENCE: 0, SEQUENCE: 0, SUMMARY: 0, COMPARE: 0, EXHIBIT: 0 },
            recent: recordedAttempts,
          }),
        });
      }
    });

    await page.goto('/comprehension');
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Understand, synthesize');

    // 1. Sequencing & Retelling (Morning Tea & Toast: Move 'serve' down to last position)
    await page.getByRole('button', { name: 'Open', exact: true }).first().click();
    await page.getByRole('button', { name: /Move Pour boiling water.*later/i }).click();
    await page.getByRole('button', { name: /Move Pour boiling water.*later/i }).click();
    await page.getByRole('button', { name: 'Check order' }).click();
    await expect(page.getByText('Model retell for self-check')).toBeVisible();
    await page
      .getByPlaceholder(/Explain what happened/i)
      .fill('First boil the water and toast the bread in either order, then pour water on the tea leaves and serve.');
    const seqBoxes = await page.locator('input[type="checkbox"]').all();
    for (const box of seqBoxes) await box.check();
    await page.getByRole('button', { name: /Save sequence & retell/i }).click();
    await expect(page.getByText('Sequence & retell recorded')).toBeVisible();
    await page.getByRole('button', { name: 'Back to Comprehension Lab' }).click();

    // 2. Summary & Main-Idea Revision
    await page.getByRole('button', { name: 'Draft', exact: true }).first().click();
    await page
      .getByPlaceholder(/Write 1–3 sentences/i)
      .fill('Oak Bridge closed for inspections, detouring buses along River Road while the library stayed open.');
    await page.getByRole('button', { name: /Compare with rubric/i }).click();
    await expect(page.getByText(/Model summary/i)).toBeVisible();
    const checkboxes = await page.locator('input[type="checkbox"]').all();
    for (const box of checkboxes) await box.check();
    await page.getByRole('button', { name: /Save summary & revision/i }).click();
    await expect(page.getByText('Summary saved with revision history')).toBeVisible();
    await page.getByRole('button', { name: 'Back to Comprehension Lab' }).click();

    // 3. Two-Source Comparison with source-attributed citations
    await page.getByRole('button', { name: 'Compare', exact: true }).first().click();
    await page.getByRole('button', { name: /Recorded Route 4 boardings rose 9%/i }).click();
    await page.getByRole('button', { name: /regular walkers boarded Route 4/i }).click();
    await page.getByRole('radio', { name: /Morning buses ran along River Road/i }).click();
    await page.getByRole('radio', { name: /Source B shows walkers shifted/i }).click();
    await page.getByRole('button', { name: /Check comparison & citations/i }).click();
    await expect(page.getByRole('status')).toContainText('Both sources share the fact');
    await page.getByRole('button', { name: 'Back to Comprehension Lab' }).click();

    // 4. Timetable Exhibit: verify Weekday cue first, then Sunday 16:40 + cell sun-last
    await page.getByRole('button', { name: 'Inspect', exact: true }).first().click();
    await page.getByRole('button', { name: '17:10' }).click();
    await page.getByLabel('Your answer').fill('17:10');
    await page.getByRole('button', { name: /Check answer & cell/i }).click();
    await expect(page.getByRole('status')).toContainText('Weekday row');

    await page.getByRole('button', { name: '16:40' }).click();
    await page.getByLabel('Your answer').fill('16:40');
    await page.getByRole('button', { name: /Check answer & cell/i }).click();
    await expect(page.getByRole('status')).toContainText('Verified: both your value and table evidence cell match');
    await page.getByRole('button', { name: 'Back to Comprehension Lab' }).click();

    // 5. Phase 5.2 Literal & Evidence: right answer + wrong line first, then switch to S4
    await page.getByRole('button', { name: 'Verify', exact: true }).first().click();
    await page.getByRole('radio', { name: 'On the desk', exact: true }).click();
    await page.getByRole('button', { name: /S1/ }).click();
    await page.getByRole('button', { name: /Check answer & evidence/i }).click();
    await expect(page.getByRole('status')).toContainText('select stronger supporting sentence');
    await page.getByRole('button', { name: /S1/ }).click();
    await page.getByRole('button', { name: /S4/ }).click();
    await page.getByRole('button', { name: /Check answer & evidence/i }).click();
    await expect(page.getByRole('status')).toContainText('Verified: both your answer and supporting evidence match');
    await page.getByRole('button', { name: 'Save literal check' }).click();
    await page.getByRole('button', { name: 'Back to Comprehension Lab' }).click();

    // 6. Phase 5.4 Inference & Clues: pick supported claim + internal clues C2 + C3
    await page.getByRole('button', { name: 'Infer', exact: true }).first().click();
    await page.getByRole('button', { name: /C2/ }).click();
    await page.getByRole('button', { name: /C3/ }).click();
    await page.getByRole('radio', { name: /hurrying to pack up before rain begins/i }).click();
    await page.getByRole('button', { name: /Check inference & clues/i }).click();
    await expect(page.getByRole('status')).toContainText('Strong match: your claim is grounded in internal passage clues');
    await page.getByRole('button', { name: 'Save inference attempt' }).click();
    await page.getByRole('button', { name: 'Back to Comprehension Lab' }).click();

    await expect.poll(() => recordedAttempts.length).toBeGreaterThanOrEqual(6);
    expect(pageErrors).toEqual([]);
  });
});

