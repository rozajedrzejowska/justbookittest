import { test as base, expect } from '@playwright/test';
import { LandingPage } from '../pages/LandingPage';
import { DemoBookingPage } from '../pages/DemoBookingPage';
import { LoginPage } from '../pages/LoginPage';
import { PrivacyPage } from '../pages/PrivacyPage';

/**
 * React hydration mismatches (minified errors #418, #423, #425) currently occur on
 * justbookit.pl – most likely because "today" is rendered on the server and in the
 * browser in different time zones. They are reported as test annotations instead of
 * failing every test. Any OTHER uncaught page error fails the test.
 */
const KNOWN_ERRORS = [/Minified React error #(418|423|425)/];

type Fixtures = {
  landingPage: LandingPage;
  demoPage: DemoBookingPage;
  loginPage: LoginPage;
  privacyPage: PrivacyPage;
  pageErrors: string[];
};

export const test = base.extend<Fixtures>({
  pageErrors: [
    async ({ page }, use, testInfo) => {
      const errors: string[] = [];
      page.on('pageerror', (err) => errors.push(err.message));

      await use(errors);

      const known = errors.filter((e) => KNOWN_ERRORS.some((re) => re.test(e)));
      const unexpected = errors.filter((e) => !KNOWN_ERRORS.some((re) => re.test(e)));

      for (const e of known) {
        testInfo.annotations.push({ type: 'known-issue', description: e.split('\n')[0] });
      }
      expect(unexpected, 'Uncaught JavaScript errors on the page').toEqual([]);
    },
    { auto: true },
  ],

  landingPage: async ({ page }, use) => use(new LandingPage(page)),
  demoPage: async ({ page }, use) => use(new DemoBookingPage(page)),
  loginPage: async ({ page }, use) => use(new LoginPage(page)),
  privacyPage: async ({ page }, use) => use(new PrivacyPage(page)),
});

export { expect };
