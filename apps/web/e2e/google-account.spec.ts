import { expect, test } from '@playwright/test';

test('Google signup keeps the guest UID and Google sign-in reopens it', async ({
  page,
  context,
}, testInfo) => {
  test.skip(
    !process.env.NEXT_PUBLIC_FIREBASE_AUTH_EMULATOR_HOST,
    'Requires the Firebase Auth emulator.'
  );
  test.setTimeout(90_000);
  const email = `reader-${crypto.randomUUID()}@example.test`;

  // The emulator widget's external styles and scripts are optional for its local flow.
  await context.route(/https:\/\/(unpkg\.com|fonts\.googleapis\.com)\//, (route) => route.abort());
  const guestSignup = page.waitForResponse(
    (response) =>
      response.url().includes('accounts:signUp') && response.request().method() === 'POST'
  );
  await page.goto('/account');
  const guestUid = (await (await guestSignup).json()).localId;
  expect(guestUid).toBeTruthy();

  const switchProfile = page.getByRole('checkbox', { name: /Switch profiles/ });
  await expect(switchProfile).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Sign in to ReadUp' })).toBeVisible();
  await page.screenshot({ path: testInfo.outputPath('sign-in-desktop.png'), fullPage: true });

  await page.getByRole('button', { name: 'Sign in with Google' }).click();
  await expect(switchProfile).toBeFocused();
  await expect(
    page.getByText('Confirm the profile switch before signing in with Google.')
  ).toBeVisible();

  await page.setViewportSize({ width: 375, height: 812 });
  await page.getByRole('button', { name: 'Create account', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Create your account' })).toBeVisible();
  await expect(page.getByLabel('Password', { exact: true })).toHaveAttribute(
    'autocomplete',
    'new-password'
  );
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(375);
  await page.screenshot({ path: testInfo.outputPath('sign-up-mobile.png'), fullPage: true });

  const signupPopup = page.waitForEvent('popup');
  await page.getByRole('button', { name: 'Sign up with Google' }).click();
  const chooser = await signupPopup;
  await chooser.getByRole('button', { name: 'Add new account' }).click();
  await chooser.locator('#email-input').fill(email);
  const linkedResponse = page.waitForResponse(
    (response) =>
      response.url().includes('accounts:signInWithIdp') && response.request().method() === 'POST'
  );
  await chooser.locator('#sign-in').click();
  expect((await (await linkedResponse).json()).localId).toBe(guestUid);
  await expect(page.getByText(`Signed in as ${email}`)).toBeVisible();

  await page.getByRole('button', { name: 'Sign out' }).click();
  await switchProfile.check();
  const loginPopup = page.waitForEvent('popup');
  await page.getByRole('button', { name: 'Sign in with Google' }).click();
  const loginChooser = await loginPopup;
  const loginResponse = page.waitForResponse(
    (response) =>
      response.url().includes('accounts:signInWithIdp') && response.request().method() === 'POST'
  );
  await loginChooser.getByText(email, { exact: true }).click();
  expect((await (await loginResponse).json()).localId).toBe(guestUid);
  await expect(page.getByText(`Signed in as ${email}`)).toBeVisible();
});
