import { type Locator, type Page } from '@playwright/test';

/** Passwordless (magic link) login page: /login */
export class LoginPage {
  readonly heading: Locator;
  readonly emailInput: Locator;
  readonly submitButton: Locator;

  constructor(readonly page: Page) {
    this.heading = page.getByText('Zaloguj się', { exact: true });
    this.emailInput = page.getByLabel('Adres email');
    this.submitButton = page.getByRole('button', { name: 'Wyślij link do logowania' });
  }

  async goto() {
    await this.page.goto('/login');
  }
}
