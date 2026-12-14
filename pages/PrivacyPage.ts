import { type Locator, type Page } from '@playwright/test';

export class PrivacyPage {
  readonly heading: Locator;
  readonly sectionHeadings: Locator;
  readonly backToHomeLink: Locator;

  constructor(readonly page: Page) {
    this.heading = page.getByRole('heading', { level: 1, name: 'Polityka prywatności' });
    this.sectionHeadings = page.getByRole('heading', { level: 2 });
    this.backToHomeLink = page.getByRole('link', { name: /Wróć na stronę główną/ });
  }

  async goto() {
    await this.page.goto('/privacy');
  }
}
