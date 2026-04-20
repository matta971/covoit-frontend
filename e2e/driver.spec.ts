import { test, expect } from './fixtures';


test.describe('Driver - publier un trajet', () => {
  test('publie un trajet et le voit apparaitre dans la liste', async ({ page, login, testData }) => {
    const suffix = Date.now().toString();
    const ride = {
      ...testData.rides[0],
      from: `${testData.rides[0].from}-${suffix}`,
      to: `${testData.rides[0].to}-${suffix}`,
    };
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
    const createdRideCard = page.getByTestId('ride-card').filter({ hasText: ride.from });
    await expect(createdRideCard).toBeVisible({ timeout: 5_000 });
    await expect(createdRideCard).toContainText(ride.from);
    await expect(createdRideCard).toContainText(ride.to);
  });
});
