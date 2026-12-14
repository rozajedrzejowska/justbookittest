import { test, expect } from '../../fixtures/test';
import { CONTACT_EMAIL } from '../../pages/LandingPage';

test.describe('Landing page', { tag: '@smoke' }, () => {
  test.beforeEach(async ({ landingPage }) => {
    await landingPage.goto();
  });

  test('loads with title, hero heading and main sections', async ({ page, landingPage }) => {
    await expect(page).toHaveTitle(/JustBookIt/);
    await expect(landingPage.heading).toHaveText('Klienci umawiają się sami. Ty masz porządek w grafiku.');
    await expect(landingPage.logo).toBeVisible();
    await expect(landingPage.featuresSection).toBeAttached();
    await expect(landingPage.howItWorksSection).toBeAttached();
    await expect(landingPage.faqSection).toBeAttached();
  });

  test('header navigation contains all links with correct targets', async ({ landingPage }) => {
    const expected = {
      Funkcje: '#funkcje',
      'Jak to działa': '#jak-dziala',
      FAQ: '#faq',
      Demo: '/demo',
      'Zaloguj się': '/dashboard',
    } as const;

    for (const [name, href] of Object.entries(expected)) {
      await expect.soft(landingPage.navLink(name as keyof typeof expected)).toHaveAttribute('href', href);
    }
  });

  for (const [name, sectionId] of [
    ['Funkcje', 'funkcje'],
    ['Jak to działa', 'jak-dziala'],
    ['FAQ', 'faq'],
  ] as const) {
    test(`"${name}" anchor scrolls to its section`, async ({ page, landingPage }) => {
      await landingPage.navLink(name).click();
      await expect(page).toHaveURL(new RegExp(`#${sectionId}$`));
      await expect(page.locator(`section#${sectionId}`)).toBeInViewport();
    });
  }

  test('"Demo" link opens the demo booking page', async ({ page, landingPage, demoPage }) => {
    await landingPage.navLink('Demo').click();
    await expect(page).toHaveURL(/\/demo$/);
    await expect(demoPage.stepDay).toBeVisible();
  });

  test('"Poproś o konto" CTAs open an email to the team with a subject', async ({ landingPage }) => {
    const links = landingPage.requestAccountLinks();
    await expect(links).not.toHaveCount(0);

    for (const link of await links.all()) {
      const href = await link.getAttribute('href');
      expect(href).toMatch(new RegExp(`^mailto:${CONTACT_EMAIL}\\?subject=.+`));
      expect(decodeURIComponent(href!.split('subject=')[1])).toBe('Prośba o założenie konta');
    }
  });

  test('FAQ item expands when clicked', async ({ landingPage }) => {
    const firstItem = landingPage.faqItems.first();
    await expect(landingPage.faqItems).not.toHaveCount(0);
    await expect(firstItem).not.toHaveAttribute('open');

    await firstItem.locator('summary').click();
    await expect(firstItem).toHaveAttribute('open', '');
  });

  test('footer contains privacy, contact and demo links', async ({ landingPage }) => {
    const { footer } = landingPage;
    await expect(footer.getByRole('link', { name: 'Polityka prywatności' })).toHaveAttribute('href', '/privacy');
    await expect(footer.getByRole('link', { name: 'Kontakt' })).toHaveAttribute('href', `mailto:${CONTACT_EMAIL}`);
    await expect(footer.getByRole('link', { name: 'Demo' })).toHaveAttribute('href', '/demo');
  });
});
