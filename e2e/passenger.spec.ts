import { test, expect } from './fixtures';


test.describe('Passenger - navigation et recherche', () => {
  test.beforeEach(async ({ seedDb }) => {
    await seedDb.prepare();
  });

  test('page de recherche : champs et placeholder visibles', async ({ page, login, testData }) => {
    await login(testData.passengers[0]);

    await expect(page.getByTestId('input-from')).toBeVisible();
    await expect(page.getByTestId('input-to')).toBeVisible();
    await expect(page.getByTestId('search-placeholder')).toBeVisible();
  });

  test('recherche sans resultat -> "Aucun trajet trouve"', async ({ page, login, testData }) => {
    await login(testData.passengers[0]);

    await page.getByTestId('input-from').fill('VilleQuiNExistePas999');
    await page.getByTestId('input-to').fill('AutreVilleInexistante999');
    await page.getByTestId('btn-search').click();

    await expect(page.getByTestId('search-empty')).toBeVisible({ timeout: 8_000 });
  });

  test('"Mes reservations" affiche la page', async ({ page, login, testData }) => {
    await login(testData.passengers[0]);

    await page.getByTestId('tab-bookings').click();
    await expect(page).toHaveURL(/me\/bookings/);
  });
});
