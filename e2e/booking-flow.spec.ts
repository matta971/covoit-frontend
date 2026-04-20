import { test, expect } from './fixtures';

test('flux complet : driver publie -> passager reserve -> driver accepte', async ({ page, login, logout, testData }) => {
  test.setTimeout(90_000);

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
  await page.getByTestId('input-from').fill(ride.from);
  await page.getByTestId('input-to').fill(ride.to);
  await page.getByTestId('input-date').fill(date);
  await page.getByTestId('input-time').fill(time);
  await page.getByTestId('input-seats').fill(String(ride.totalSeats));
  await page.getByTestId('btn-publish').click();

  await expect(page).toHaveURL(/driver\/rides$/, { timeout: 8_000 });
  await expect(page.getByTestId('ride-card').first()).toBeVisible({ timeout: 5_000 });

  await logout();

  await login(testData.passengers[0]);

  await page.getByTestId('input-from').fill(ride.from);
  await page.getByTestId('btn-search').click();

  const publishedRideCard = page.getByTestId('ride-card').filter({ hasText: ride.from });
  await expect(publishedRideCard).toBeVisible({ timeout: 8_000 });
  await publishedRideCard.click();

  await expect(page.getByTestId('btn-book')).toBeVisible({ timeout: 5_000 });
  await page.getByTestId('btn-book').click();

  await expect(page.getByTestId('booking-status')).toBeVisible({ timeout: 5_000 });
  await expect(page.getByTestId('booking-status')).toContainText('En attente');

  await page.getByTestId('btn-back').click();
  await page.getByTestId('tab-bookings').click();
  await expect(page).toHaveURL(/me\/bookings/);
  await expect(page.getByTestId('booking-status').first()).toContainText('En attente', { timeout: 5_000 });

  await logout();

  await login(testData.drivers[0]);

  await page.getByTestId('tab-rides').click();
  await page.getByTestId('ride-card').filter({ hasText: ride.from }).click();

  await expect(page.getByTestId('section-booking-requests')).toBeVisible();
  await expect(page.getByTestId('btn-accept').first()).toBeVisible({ timeout: 5_000 });
  await page.getByTestId('btn-accept').first().click();

  await expect(page.getByTestId('btn-accept')).not.toBeVisible({ timeout: 5_000 });

  await logout();

  await login(testData.passengers[0]);

  await page.getByTestId('tab-bookings').click();
  await expect(page).toHaveURL(/me\/bookings/);
  await expect(page.getByTestId('booking-status').first()).toContainText('Acceptée', { timeout: 5_000 });
});
