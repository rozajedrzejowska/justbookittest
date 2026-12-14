import { test, expect } from '../../fixtures/test';

test.describe('Demo booking calendar', { tag: '@smoke' }, () => {
  test.beforeEach(async ({ demoPage }) => {
    await demoPage.goto();
  });

  test('shows provider details, demo notice and an empty booking summary', async ({ demoPage }) => {
    await expect(demoPage.providerName).toBeVisible();
    await expect(demoPage.demoNotice.first()).toBeVisible();
    await expect(demoPage.prevMonth).toBeVisible();
    await expect(demoPage.nextMonth).toBeVisible();

    await expect(demoPage.summaryValue('Data')).toHaveText('Nie wybrano');
    await expect(demoPage.summaryValue('Godzina')).toHaveText('Nie wybrano');
    await expect(demoPage.summaryValue('Miejsce')).toContainText('Siłownia FitZone');

    // Steps 2 and 3 appear only after a selection
    await expect(demoPage.stepTime).toBeHidden();
    await expect(demoPage.stepDetails).toBeHidden();
  });

  test('selecting a day shows time slots and updates the summary', async ({ demoPage }) => {
    const dayLabel = await demoPage.selectFirstAvailableDay();
    const dayNumber = dayLabel.split(' ')[0];

    await expect(demoPage.stepTime).toBeVisible();
    await expect(demoPage.timeSlots.first()).toBeVisible();
    await expect(demoPage.summaryValue('Data')).not.toHaveText('Nie wybrano');
    await expect(demoPage.summaryValue('Data')).toContainText(dayNumber);
  });

  test('selecting a time slot shows the contact form and updates the summary', async ({ demoPage }) => {
    await demoPage.selectFirstAvailableDay();
    const slot = demoPage.timeSlots.first();
    const time = (await slot.innerText()).trim();

    await demoPage.selectTime(time);

    await expect(demoPage.summaryValue('Godzina')).toHaveText(time);
    await expect(demoPage.stepDetails).toBeVisible();
    await expect(demoPage.nameInput).toBeVisible();
    await expect(demoPage.emailInput).toBeVisible();
    await expect(demoPage.phoneInput).toBeVisible();
    await expect(demoPage.notesInput).toBeVisible();
    await expect(demoPage.consentCheckbox).not.toBeChecked();
    await expect(demoPage.confirmButton).toBeEnabled();
  });

  test('contact form blocks submission when required fields are empty', async ({ page, demoPage }) => {
    await demoPage.selectFirstAvailableDay();
    await demoPage.selectTime((await demoPage.timeSlots.first().innerText()).trim());

    await demoPage.confirmButton.click();

    // Native HTML validation keeps the user on the form
    await expect(page).toHaveURL(/\/demo$/);
    await expect(demoPage.stepDetails).toBeVisible();
    for (const field of [demoPage.nameInput, demoPage.emailInput, demoPage.phoneInput]) {
      await expect(field).toHaveAttribute('required');
      expect(await field.evaluate((el: HTMLInputElement) => el.validity.valueMissing)).toBe(true);
    }
  });
});
