import { test, expect } from '../../fixtures/test';

test.describe('Privacy policy', { tag: '@smoke' }, () => {
  test('is reachable from the footer and lists all policy sections', async ({ page, landingPage, privacyPage }) => {
    await landingPage.goto();
    await landingPage.footer.getByRole('link', { name: 'Polityka prywatności' }).click();

    await expect(page).toHaveURL(/\/privacy$/);
    await expect(page).toHaveTitle(/Polityka prywatności/);
    await expect(privacyPage.heading).toBeVisible();
    await expect(privacyPage.sectionHeadings).toHaveCount(8);
    await expect(privacyPage.sectionHeadings.first()).toHaveText('1. Administrator danych');
    await expect(privacyPage.sectionHeadings.last()).toHaveText('8. Zmiany polityki prywatności');
  });

  test('"Wróć na stronę główną" link returns to the home page', async ({ page, privacyPage, landingPage }) => {
    await privacyPage.goto();
    await privacyPage.backToHomeLink.click();

    await expect(page).toHaveURL(/^https?:\/\/[^/]+\/$/);
    await expect(landingPage.heading).toBeVisible();
  });
});
