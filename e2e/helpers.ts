import type { Page } from '@playwright/test';

export const DRIVER = { email: 'test@test.com', password: 'Password1234xxx' };
export const PASSENGER = { email: 'passager@test.com', password: 'Password1234xxx' };

/** Unique city name to isolate test data across runs */
export function uniqueCity(prefix: string): string {
  return `${prefix}${Date.now().toString().slice(-5)}`;
}

/** Returns YYYY-MM-DD for N days from now */
export function futureDate(days = 30): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().split('T')[0];
}

export async function login(page: Page, email: string, password: string): Promise<void> {
  await page.goto('/auth/login');
  await page.getByPlaceholder('prenom.nom@exemple.fr').fill(email);
  await page.locator('input[type="password"]').fill(password);
  await page.getByText('Se connecter').click();
  await page.waitForURL('**/search', { timeout: 10_000 });
}

export async function logout(page: Page): Promise<void> {
  // Navigate directly to profile — avoids relying on BottomTabBar visibility
  await page.goto('/me');
  await page.getByText('Se déconnecter').click();
  await page.waitForURL('**/login', { timeout: 8_000 });
}
