import { test, expect } from './fixtures';
import type { UserData } from './fixtures';

const API = process.env.PW_API_BASE_URL ?? 'http://localhost:8080';

test('page de recherche : champs et placeholder visibles', {
  annotation: [
    { type: 'test_key', description: 'REC-376' },
    {
      type: 'test_summary',
      description: 'Passenger - page de recherche : champs et placeholder visibles',
    },
    {
      type: 'test_description',
      description:
        'Verifie que la page de recherche affiche les champs Depart, Destination et le placeholder attendu.',
    },
  ],
}, async ({ page, request, login, testData }) => {
  let passenger: UserData = testData.passengers[0];
  const loginCheck = await request.post(`${API}/api/auth/login`, {
    data: { email: passenger.email, password: passenger.password },
  });

  if (!loginCheck.ok()) {
    passenger = {
      ...passenger,
      email: `rec376-${Date.now()}@test.com`,
    };

    const registerRes = await request.post(`${API}/api/auth/register`, {
      data: {
        email: passenger.email,
        password: passenger.password,
        displayName: `${passenger.firstName} ${passenger.lastName}`,
        phoneDialCode: passenger.phoneDialCode,
        phoneNumber: passenger.phoneNumber,
      },
    });

    expect(registerRes.ok()).toBeTruthy();
  }

  await login(passenger);

  await expect(page.getByTestId('input-from')).toBeVisible();
  await expect(page.getByTestId('input-to')).toBeVisible();
  await expect(page.getByTestId('search-placeholder')).toBeVisible();
});
