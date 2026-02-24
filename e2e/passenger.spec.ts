import { expect, test } from '@playwright/test';
import { PASSENGER, login } from './helpers';

test.describe('Passenger — navigation et recherche', () => {
  test('page de recherche : champs et placeholder visibles', async ({ page }) => {
    await login(page, PASSENGER.email, PASSENGER.password);

    await expect(page.getByPlaceholder('Départ')).toBeVisible();
    await expect(page.getByPlaceholder('Destination')).toBeVisible();
    await expect(page.getByText('Renseignez un départ')).toBeVisible();
  });

  test('recherche sans résultat → "Aucun trajet trouvé"', async ({ page }) => {
    await login(page, PASSENGER.email, PASSENGER.password);

    await page.getByPlaceholder('Départ').fill('VilleQuiNExistePas999');
    await page.getByPlaceholder('Destination').fill('AutreVilleInexistante999');
    // "Rechercher" appears twice (tab + form button) — first in DOM = form button
    await page.getByText('Rechercher').first().click();

    await expect(page.getByText('Aucun trajet trouvé.')).toBeVisible({ timeout: 8_000 });
  });

  test('"Mes réservations" affiche la page (éventuellement vide)', async ({ page }) => {
    await login(page, PASSENGER.email, PASSENGER.password);

    await page.getByText('Réservations').click();
    await expect(page).toHaveURL(/me\/bookings/);
    await expect(page.getByText('Mes réservations')).toBeVisible();
  });
});
