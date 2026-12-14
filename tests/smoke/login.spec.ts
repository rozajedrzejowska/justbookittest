import { test, expect } from '../../fixtures/test';

test.describe('Login (magic link)', { tag: '@smoke' }, () => {
  test('"Zaloguj się" redirects an anonymous user from /dashboard to /login', async ({ page, landingPage, loginPage }) => {
    await landingPage.goto();
    await landingPage.navLink('Zaloguj się').click();

    await expect(page).toHaveURL(/\/login/);
    await expect(loginPage.heading).toBeVisible();
    await expect(loginPage.emailInput).toBeVisible();
    await expect(loginPage.submitButton).toBeVisible();
  });

  test('email field is a required email input', async ({ loginPage }) => {
    await loginPage.goto();
    await expect(loginPage.emailInput).toHaveAttribute('type', 'email');
    await expect(loginPage.emailInput).toHaveAttribute('required');
    await expect(loginPage.emailInput).toHaveAttribute('placeholder', 'twoj@email.pl');
  });

  // Never submits a valid address – that would send a real login email.
  test('rejects an invalid email address without sending the form', async ({ page, loginPage }) => {
    await loginPage.goto();
    await loginPage.emailInput.fill('not-an-email');
    await loginPage.submitButton.click();

    await expect(page).toHaveURL(/\/login/);
    expect(await loginPage.emailInput.evaluate((el: HTMLInputElement) => el.validity.typeMismatch)).toBe(true);
  });
});
