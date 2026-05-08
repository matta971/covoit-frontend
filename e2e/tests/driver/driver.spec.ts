import { test, expect } from '../fixtures';


test.describe('Driver - publier un trajet', () => {
  test.beforeEach(async ({ seedDb }) => {
    await seedDb.prepare({ rides: [], bookings: [] });
  });

  test('publie un trajet et le voit apparaitre dans la liste', async ({ page, login, testData }) => {
    const ride = testData.rides[0];
    const [date, timePart] = ride.departureTime.replace('Z', '').split('T');
    const time = timePart.slice(0, 5);

    await login(testData.drivers[0]);

    await page.getByTestId('tab-rides').click();
    await expect(page).toHaveURL(/driver\/rides/);

    await page.getByTestId('btn-publier').click();
    await expect(page.getByText('Publier un trajet')).toBeVisible();

    await page.getByTestId('input-from').fill(ride.from);
    await page.getByTestId('input-to').fill(ride.to);
    await page.getByTestId('input-date').fill(date);
    await page.getByTestId('input-time').fill(time);
    await page.getByTestId('input-seats').fill(String(ride.totalSeats));
    await page.getByTestId('btn-publish').click();

    await expect(page).toHaveURL(/driver\/rides$/, { timeout: 8_000 });
    await expect(page.getByTestId('ride-card').first()).toBeVisible({ timeout: 5_000 });
    await expect(page.getByTestId('ride-card').first()).toContainText(ride.from);
    await expect(page.getByTestId('ride-card').first()).toContainText(ride.to);
  });
});
