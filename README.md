# justbookittest

End-to-end functional UI **smoke tests** for [justbookit.pl](https://justbookit.pl), written in **Playwright + TypeScript** with the Page Object pattern.

## What is covered (18 tests, `@smoke`)

| Area | File | Checks |
|---|---|---|
| Landing page | `tests/smoke/landing.spec.ts` | title & hero heading, header nav targets, `#funkcje` / `#jak-dziala` / `#faq` anchor scrolling, "Demo" navigation, "Poproś o konto" mailto + subject, FAQ accordion, footer links |
| Demo booking | `tests/smoke/demo-booking.spec.ts` | provider details & demo notice, empty summary, pick a day → hours appear, pick an hour → contact form appears and summary updates, required-field validation |
| Login | `tests/smoke/login.spec.ts` | `/dashboard` → `/login` redirect for anonymous users, email input attributes, invalid email is rejected (a valid one is never submitted, so no real e-mails are sent) |
| Privacy policy | `tests/smoke/privacy.spec.ts` | reachable from footer, 8 policy sections, link back to home |

Every test also fails on **uncaught JavaScript errors** on the page (see `fixtures/test.ts`). React hydration errors (#418/#423/#425), which currently occur on the site, are added to the report as a `known-issue` annotation instead of failing.

## Evidence for failing tests

Configured in `playwright.config.ts`:

- `screenshot: { mode: 'only-on-failure', fullPage: true }` – full-page screenshot of every failing test
- `trace: 'retain-on-failure'` – step-by-step trace (open with `npx playwright show-trace`)
- `video: 'retain-on-failure'`

All of it is attached to the HTML report (`playwright-report/`) and saved in `test-results/`.

## Run locally

Local runs use the **Google Chrome installed on your computer** (no browser download needed).
This also works on older macOS versions (e.g. macOS 13), where Playwright's bundled Chromium
is not supported. CI uses Playwright's bundled Chromium.

```bash
npm install
npm test              # all tests (in your installed Google Chrome)
PW_CHANNEL=chromium npm test   # use Playwright's bundled Chromium instead (run `npx playwright install chromium` first)
npm run test:smoke    # only @smoke
npm run test:headed   # watch the browser
npm run test:ui       # Playwright UI mode
npm run report        # open the last HTML report
```

Run against another environment (e.g. staging):

```bash
BASE_URL=https://staging.justbookit.pl npm test
```

## CI – GitHub Actions

`.github/workflows/playwright.yml` runs the smoke suite on push / PR to `main`, every day at 06:17 UTC, and on demand (with an optional `base_url` input).
Artifacts:
- **playwright-report** – HTML report (always)
- **test-results-failures** – screenshots, videos and traces (only when something fails)

After the first `npm install`, commit `package-lock.json` so CI switches to the faster `npm ci`.

## Project structure

```
├── .github/workflows/playwright.yml
├── fixtures/test.ts          # custom test with page objects + JS-error guard
├── pages/                    # Page Objects
│   ├── LandingPage.ts
│   ├── DemoBookingPage.ts
│   ├── LoginPage.ts
│   └── PrivacyPage.ts
├── tests/smoke/*.spec.ts
├── playwright.config.ts
└── tsconfig.json
```
