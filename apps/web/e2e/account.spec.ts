import { expect, test } from '@playwright/test';

test('links an email to the guest UID and signs back into the same account', async ({ page }) => {
  test.skip(
    !process.env.NEXT_PUBLIC_FIREBASE_AUTH_EMULATOR_HOST,
    'Requires the Firebase Auth emulator.'
  );

  const email = `reader-${crypto.randomUUID()}@example.test`;
  const password = 'Reading-test-248!';
  const linkedRequest = page.waitForRequest(
    (request) =>
      /accounts:(signUp|update)/.test(request.url()) && request.postDataJSON()?.email === email
  );
  const guestSignup = page.waitForResponse(
    (response) =>
      response.url().includes('accounts:signUp') && !response.request().postDataJSON()?.email
  );
  await page.goto('/account');
  const guestUid = (await (await guestSignup).json()).localId;
  expect(guestUid).toBeTruthy();
  await expect(page.getByRole('checkbox', { name: /Switch profiles/ })).toBeVisible();
  await page.getByRole('button', { name: 'Create account', exact: true }).click();
  await page.getByLabel('Email', { exact: true }).fill(email);
  await page.getByLabel('Password', { exact: true }).fill(password);
  await page.getByRole('button', { name: 'Sign up with email' }).click();
  const linked = await (await linkedRequest).response();
  expect((await linked?.json()).localId).toBe(guestUid);
  await expect(page.getByText(`Signed in as ${email}`)).toBeVisible();

  await page.getByRole('button', { name: 'Sign out' }).click();
  await page.getByLabel('Email', { exact: true }).fill(email);
  await page.getByLabel('Password', { exact: true }).fill(password);
  await page.getByRole('checkbox', { name: /Switch profiles/ }).check();
  const signedIn = page.waitForResponse((response) =>
    response.url().includes('accounts:signInWithPassword')
  );
  await page.getByRole('button', { name: 'Sign in with email' }).click();
  expect((await (await signedIn).json()).localId).toBe(guestUid);
  await expect(page.getByText(`Signed in as ${email}`)).toBeVisible();
});
