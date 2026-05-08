import { test, expect } from '../fixtures';


test.describe('Authentification', () => {
  test.beforeEach(async ({ seedDb }) => {
    await seedDb.prepare();
  });

  test('mauvais mot de passe -> reste sur login sans redirection', async ({ page, testData }) => {
    await page.goto('/auth/login');
    await page.getByTestId('input-email').fill(testData.drivers[0].email);
    await page.getByTestId('input-password').fill('mauvais-mot-de-passe-xxx');
    await page.getByTestId('btn-login').click();

    await page.waitForResponse((r) => r.url().includes('/auth/login'), { timeout: 8_000 });

    await expect(page).toHaveURL(/login/);
  });

  test('connexion reussie -> page recherche + 5 onglets visibles', async ({ page, login, testData }) => {
    await login(testData.drivers[0]);

    await expect(page).toHaveURL(/search/);
    await expect(page.getByTestId('tab-search')).toBeVisible();
    await expect(page.getByTestId('tab-bookings')).toBeVisible();
    await expect(page.getByTestId('tab-rides')).toBeVisible();
    await expect(page.getByTestId('tab-requests')).toBeVisible();
    await expect(page.getByTestId('tab-profile')).toBeVisible();
  });

  test('deconnexion -> retour sur la page login', async ({ page, login, logout, testData }) => {
    await login(testData.drivers[0]);
    await logout();

    await expect(page).toHaveURL(/login/);
  });
});
