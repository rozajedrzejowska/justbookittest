import { type Locator, type Page } from '@playwright/test';

export const CONTACT_EMAIL = 'team@justbookit.pl';

export class LandingPage {
  readonly header: Locator;
  readonly nav: Locator;
  readonly logo: Locator;
  readonly heading: Locator;
  readonly footer: Locator;

  readonly featuresSection: Locator;
  readonly howItWorksSection: Locator;
  readonly faqSection: Locator;
  readonly faqItems: Locator;

  constructor(readonly page: Page) {
    this.header = page.locator('header');
    this.nav = this.header.getByRole('navigation');
    this.logo = this.header.getByRole('link', { name: /strona główna/i });
    this.heading = page.getByRole('heading', { level: 1 });
    this.footer = page.locator('footer');

    this.featuresSection = page.locator('section#funkcje');
    this.howItWorksSection = page.locator('section#jak-dziala');
    this.faqSection = page.locator('section#faq');
    this.faqItems = this.faqSection.locator('details');
  }

  async goto() {
    await this.page.goto('/');
  }

  navLink(name: 'Funkcje' | 'Jak to działa' | 'FAQ' | 'Demo' | 'Zaloguj się') {
    return this.nav.getByRole('link', { name, exact: true });
  }

  /** Every "request an account" mailto CTA on the page. */
  requestAccountLinks() {
    return this.page.getByRole('link', { name: /^Poproś o (konto|założenie konta)$/ });
  }
}
