import { expect, test } from '@playwright/test';
import { DRIVER, PASSENGER, futureDate, login, logout, uniqueCity } from './helpers';

/**
 * Full E2E flow :
 *   1. Driver publishes a ride (unique city names)
 *   2. Passenger searches, finds and books the ride
 *   3. Driver accepts the booking request
 *   4. Passenger sees the booking as "Acceptée"
 */
test('flux complet : driver publie → passager réserve → driver accepte', async ({ page }) => {
  test.setTimeout(90_000);

  const from = uniqueCity('FlowParis');
  const to   = uniqueCity('FlowLyon');
  const date = futureDate(30);

  // ── 1. Driver publie un trajet ─────────────────────────────────
  await login(page, DRIVER.email, DRIVER.password);

  await page.getByText('Mes trajets').click();
  await expect(page).toHaveURL(/driver\/rides/);

  await page.getByText('Publier').click();
  await page.getByPlaceholder('Paris').fill(from);
  await page.getByPlaceholder('Lyon').fill(to);
  await page.getByPlaceholder('2025-03-15').fill(date);
  await page.getByPlaceholder('08:30').fill('09:00');
  await page.getByPlaceholder('3', { exact: true }).fill('2');
  await page.getByText('Publier le trajet').click();

  await expect(page).toHaveURL(/driver\/rides$/, { timeout: 8_000 });
  await expect(page.getByText(from)).toBeVisible({ timeout: 5_000 });

  await logout(page);

  // ── 2. Passager cherche et réserve ────────────────────────────
  await login(page, PASSENGER.email, PASSENGER.password);

  await page.getByPlaceholder('Départ').fill(from);
  await page.getByText('Rechercher').first().click();

  // The unique ride card appears in results
  await expect(page.getByText(from)).toBeVisible({ timeout: 8_000 });
  await page.getByText(from).first().click();

  // Ride detail page — book it
  await expect(page.getByText('Réserver ce trajet')).toBeVisible({ timeout: 5_000 });
  await page.getByText('Réserver ce trajet').click();

  // Booking confirmed — status badge "En attente" appears
  await expect(page.getByText('Votre réservation')).toBeVisible({ timeout: 5_000 });
  await expect(page.getByText('En attente')).toBeVisible();

  // Navigate to "Mes réservations" to confirm booking is listed with "En attente" badge
  await page.getByText('Retour').click();
  await page.getByText('Réservations').click();
  await expect(page).toHaveURL(/me\/bookings/);
  await expect(page.getByText('En attente').first()).toBeVisible({ timeout: 5_000 });

  await logout(page);

  // ── 3. Driver accepte la demande ──────────────────────────────
  await login(page, DRIVER.email, DRIVER.password);

  await page.getByText('Mes trajets').click();
  // Click on the ride card to open its detail
  await page.getByText(from).first().click();

  await expect(page.getByText('Demandes de réservation')).toBeVisible();
  // A booking request with "Accepter" button should be there
  await expect(page.getByText('Accepter')).toBeVisible({ timeout: 5_000 });
  await page.getByText('Accepter').click();

  // After accept, the "Accepter" button disappears (booking is no longer REQUESTED)
  await expect(page.getByText('Accepter')).not.toBeVisible({ timeout: 5_000 });

  await logout(page);

  // ── 4. Passager voit la réservation "Acceptée" ────────────────
  await login(page, PASSENGER.email, PASSENGER.password);

  await page.getByText('Réservations').click();
  await expect(page).toHaveURL(/me\/bookings/);
  // Badge shows "Acceptée" (at least one booking is accepted)
  await expect(page.getByText('Acceptée').first()).toBeVisible({ timeout: 5_000 });
});
