import { expect, test } from '@playwright/test';
import { DRIVER, futureDate, login, uniqueCity } from './helpers';

test.describe('Driver — publier un trajet', () => {
  test('publie un trajet et le voit apparaître dans la liste', async ({ page }) => {
    await login(page, DRIVER.email, DRIVER.password);

    const from = uniqueCity('PwParis');
    const to = uniqueCity('PwLyon');
    const date = futureDate(30);

    // Navigate to driver rides tab
    await page.getByText('Mes trajets').click();
    await expect(page).toHaveURL(/driver\/rides/);

    // Open publish form
    await page.getByText('Publier').click();
    await expect(page.getByText('Publier un trajet')).toBeVisible();

    // Fill the form
    await page.getByPlaceholder('Paris').fill(from);
    await page.getByPlaceholder('Lyon').fill(to);
    await page.getByPlaceholder('2025-03-15').fill(date);
    await page.getByPlaceholder('08:30').fill('10:00');
    await page.getByPlaceholder('3', { exact: true }).fill('3');

    // Submit
    await page.getByText('Publier le trajet').click();

    // Back on rides list — new ride should appear
    await expect(page).toHaveURL(/driver\/rides$/, { timeout: 8_000 });
    await expect(page.getByText(from)).toBeVisible({ timeout: 5_000 });
    await expect(page.getByText(to)).toBeVisible();
  });
});
