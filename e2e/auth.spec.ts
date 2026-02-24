import { expect, test } from '@playwright/test';
import { DRIVER, login, logout } from './helpers';

test.describe('Authentification', () => {
  test('mauvais mot de passe → reste sur login sans redirection', async ({ page }) => {
    await page.goto('/auth/login');
    await page.getByPlaceholder('prenom.nom@exemple.fr').fill(DRIVER.email);
    await page.locator('input[type="password"]').fill('mauvais-mot-de-passe-xxx');
    await page.getByText('Se connecter').click();

    // Wait for the API response to come back
    await page.waitForResponse((r) => r.url().includes('/auth/login'), { timeout: 8_000 });

    // Should stay on login, not redirected to search
    await expect(page).toHaveURL(/login/);
    await expect(page.getByText('Connexion')).toBeVisible();
  });

  test('connexion réussie → page recherche + 5 onglets visibles', async ({ page }) => {
    await login(page, DRIVER.email, DRIVER.password);

    await expect(page).toHaveURL(/search/);
    await expect(page.getByText('Trouver un trajet')).toBeVisible();
    // Bottom tabs
    await expect(page.getByText('Réservations')).toBeVisible();
    await expect(page.getByText('Mes trajets')).toBeVisible();
    await expect(page.getByText('Demandes')).toBeVisible();
    await expect(page.getByText('Profil')).toBeVisible();
  });

  test('déconnexion → retour sur la page login', async ({ page }) => {
    await login(page, DRIVER.email, DRIVER.password);
    await logout(page);

    await expect(page).toHaveURL(/login/);
    await expect(page.getByText('Connexion')).toBeVisible();
    await expect(page.getByText('Content de vous revoir')).toBeVisible();
  });
});
