import { expect, type Locator, type Page } from '@playwright/test';

/**
 * Public booking page in demo mode: /demo
 * Flow: 1) pick a day  ->  2) pick an hour  ->  3) fill in contact details.
 * Bookings made here are NOT saved (stated on the page).
 */
export class DemoBookingPage {
  readonly providerName: Locator;
  readonly demoNotice: Locator;

  readonly stepDay: Locator;
  readonly stepTime: Locator;
  readonly stepDetails: Locator;

  readonly prevMonth: Locator;
  readonly nextMonth: Locator;
  /** Day buttons that have free slots – accessible name e.g. "15 Grudzień, 12 wolnych terminów". */
  readonly availableDays: Locator;
  /** Hour buttons such as "09:00". */
  readonly timeSlots: Locator;

  readonly summary: Locator;

  readonly nameInput: Locator;
  readonly emailInput: Locator;
  readonly phoneInput: Locator;
  readonly notesInput: Locator;
  readonly consentCheckbox: Locator;
  readonly confirmButton: Locator;

  constructor(readonly page: Page) {
    this.providerName = page.getByRole('heading', { name: 'Michał Kowalski' });
    this.demoNotice = page.getByText(/rezerwacje nie są zapisywane/);

    this.stepDay = page.getByRole('heading', { name: 'Wybierz dzień' });
    this.stepTime = page.getByRole('heading', { name: 'Wybierz godzinę' });
    this.stepDetails = page.getByRole('heading', { name: 'Twoje dane' });

    this.prevMonth = page.getByRole('button', { name: 'Poprzedni miesiąc' });
    this.nextMonth = page.getByRole('button', { name: 'Następny miesiąc' });
    this.availableDays = page.getByRole('button', { name: /^\d{1,2} \S+, \d+ woln/, disabled: false });
    this.timeSlots = page.getByRole('button', { name: /^\d{2}:\d{2}$/ });

    this.summary = page.locator('aside').filter({ hasText: 'Twoja rezerwacja' });

    this.nameInput = page.locator('#name');
    this.emailInput = page.locator('#email');
    this.phoneInput = page.locator('#phone');
    this.notesInput = page.locator('#notes');
    this.consentCheckbox = page.getByRole('checkbox');
    this.confirmButton = page.getByRole('button', { name: 'Potwierdź rezerwację' });
  }

  async goto() {
    await this.page.goto('/demo');
    await expect(this.stepDay).toBeVisible();
  }

  /** Value shown next to a label in the "Twoja rezerwacja" summary (Data / Godzina / Miejsce). */
  summaryValue(label: 'Data' | 'Godzina' | 'Miejsce') {
    return this.summary
      .locator('p', { hasText: new RegExp(`^${label}$`) })
      .locator('xpath=following-sibling::p[1]');
  }

  /**
   * Selects the first enabled day with free slots. If the current month has none left
   * (e.g. at the end of a month) it moves forward up to 2 months.
   */
  async selectFirstAvailableDay(): Promise<string> {
    for (let i = 0; i < 3; i++) {
      const day = this.availableDays.first();
      const found = await day
        .waitFor({ state: 'visible', timeout: 3_000 })
        .then(() => true)
        .catch(() => false);
      if (found) {
        const label = (await day.getAttribute('aria-label')) ?? '';
        await day.click();
        await expect(day).toHaveAttribute('aria-pressed', 'true');
        return label;
      }
      await this.nextMonth.click();
    }
    throw new Error('No available day found in the demo calendar within 3 months');
  }

  async selectTime(time: string) {
    const slot = this.timeSlots.filter({ hasText: time });
    await slot.click();
    await expect(slot).toHaveAttribute('aria-pressed', 'true');
  }
}
