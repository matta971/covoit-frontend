import AxeBuilder from '@axe-core/playwright';
import type { APIRequestContext, Page } from '@playwright/test';
import { test, expect } from './fixtures';
import type { TestData } from './fixtures';

async function skipIfAuthApiUnavailable(request: APIRequestContext, testData: TestData) {
  try {
    await request.post('http://localhost:8080/api/auth/login', {
      data: {
        email: testData.drivers[0].email,
        password: testData.drivers[0].password,
      },
      timeout: 5_000,
    });
  } catch (error) {
    test.skip(`API backend indisponible pour les écrans authentifiés: ${(error as Error).message}`);
  }
}

async function expectNoSeriousViolations(page: Page) {
  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();

  const blockingViolations = results.violations.filter(
    (violation) => violation.impact === 'serious' || violation.impact === 'critical',
  );

  expect(blockingViolations, JSON.stringify(blockingViolations, null, 2)).toEqual([]);
}

test.describe('Accessibilité', () => {
  test('login: axe + navigation clavier minimale', async ({ page }) => {
    await page.goto('/auth/login');

    await expect(page.getByText('Connexion')).toBeVisible();
    await expectNoSeriousViolations(page);

    await page.keyboard.press('Tab');
    await expect(page.getByTestId('input-email')).toBeFocused();
    await page.keyboard.type('a11y@test.com');
    await page.keyboard.press('Tab');
    await expect(page.getByTestId('input-password')).toBeFocused();
    await page.keyboard.type('Password1234xxx');
    await page.keyboard.press('Tab');
    await expect(page.getByTestId('btn-login')).toBeFocused();
  });

  test('register: axe + labels de formulaire', async ({ page }) => {
    await page.goto('/auth/register');

    await expect(page.getByText('Inscription')).toBeVisible();
    await expectNoSeriousViolations(page);

    await expect(page.getByLabel("Nom d'affichage")).toBeVisible();
    await expect(page.getByLabel('Adresse e-mail')).toBeVisible();
    await expect(page.getByLabel('Mot de passe (12 caractères minimum)')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Créer mon compte' })).toBeVisible();
  });

  test('search: axe + onglets nommés', async ({ page, request, login, testData }) => {
    await skipIfAuthApiUnavailable(request, testData);
    await login(testData.passengers[0]);

    await expect(page).toHaveURL(/search/);
    await expectNoSeriousViolations(page);

    await expect(page.getByLabel('Départ')).toBeVisible();
    await expect(page.getByLabel('Destination')).toBeVisible();
    await expect(page.getByLabel('Date')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Rechercher' })).toBeVisible();
    await expect(page.getByRole('tab', { name: 'Rechercher' })).toBeVisible();
    await expect(page.getByRole('tab', { name: 'Réservations' })).toBeVisible();
    await expect(page.getByRole('tab', { name: 'Mes trajets' })).toBeVisible();
    await expect(page.getByRole('tab', { name: 'Demandes' })).toBeVisible();
    await expect(page.getByRole('tab', { name: 'Profil' })).toBeVisible();
  });

  test('ride detail passenger: axe + action réserver', async ({ page, request, login, testData }) => {
    await skipIfAuthApiUnavailable(request, testData);
    await login(testData.passengers[0]);

    await page.getByLabel('Départ').fill('Paris');
    await page.getByRole('button', { name: 'Rechercher' }).click();
    await page.getByTestId('ride-card').first().click();

    await expect(page.getByTestId('btn-back')).toBeVisible();
    await expectNoSeriousViolations(page);
  });

  test('bookings: axe + lecture des statuts', async ({ page, request, login, testData }) => {
    await skipIfAuthApiUnavailable(request, testData);
    await login(testData.passengers[0]);

    await page.getByTestId('tab-bookings').click();
    await expect(page).toHaveURL(/me\/bookings/);
    await expect(page.getByText('Mes réservations')).toBeVisible();
    await expectNoSeriousViolations(page);
  });

  test('driver rides: axe + action publier exposée', async ({ page, request, login, testData }) => {
    await skipIfAuthApiUnavailable(request, testData);
    await login(testData.drivers[0]);

    await page.getByTestId('tab-rides').click();
    await expect(page).toHaveURL(/driver\/rides/);
    await expect(page.getByText('Mes trajets')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Publier un trajet' })).toBeVisible();
    await expectNoSeriousViolations(page);
  });

  test('new ride: axe + champs du formulaire', async ({ page, request, login, testData }) => {
    await skipIfAuthApiUnavailable(request, testData);
    await login(testData.drivers[0]);

    await page.getByTestId('tab-rides').click();
    await page.getByTestId('btn-publier').click();

    await expect(page.getByText('Publier un trajet')).toBeVisible();
    await expect(page.getByLabel('Ville de départ')).toBeVisible();
    await expect(page.getByLabel("Ville d'arrivée")).toBeVisible();
    await expect(page.getByLabel('Date de départ (AAAA-MM-JJ)')).toBeVisible();
    await expect(page.getByLabel('Heure de départ (HH:MM)')).toBeVisible();
    await expect(page.getByLabel('Nombre de places disponibles')).toBeVisible();
    await expectNoSeriousViolations(page);
  });

  test('driver ride detail: axe + section demandes', async ({ page, request, login, testData }) => {
    await skipIfAuthApiUnavailable(request, testData);
    await login(testData.drivers[0]);

    await page.getByTestId('tab-rides').click();
    await page.getByTestId('ride-card').first().click();

    await expect(page.getByTestId('section-booking-requests')).toBeVisible();
    await expectNoSeriousViolations(page);
  });

  test('driver requests: axe + actions accessibles', async ({ page, request, login, testData }) => {
    await skipIfAuthApiUnavailable(request, testData);
    await login(testData.drivers[0]);

    await page.getByTestId('tab-requests').click();
    await expect(page.getByText('Demandes reçues')).toBeVisible();
    await expectNoSeriousViolations(page);
  });

  test('profil: axe + bouton de déconnexion accessible', async ({ page, request, login, testData }) => {
    await skipIfAuthApiUnavailable(request, testData);
    await login(testData.drivers[0]);

    await page.getByTestId('tab-profile').click();
    await expect(page).toHaveURL(/\/me$/);
    await expect(page.getByText('Mon profil')).toBeVisible();
    await expect(page.getByTestId('btn-logout')).toBeVisible();
    await expectNoSeriousViolations(page);
  });
});
