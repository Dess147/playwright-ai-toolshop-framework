import { test, expect } from '@playwright/test';
import { getToolshopCredentials } from '../../playwright-utils/helpers/credentials';

test.describe('Customer login', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('Customer can log in with valid credentials', async ({ page }) => {
    const { email, password } = getToolshopCredentials('customer');

    await page.getByTestId('nav-sign-in').click();
    await expect(page.getByRole('heading', { level: 3, name: 'Login' })).toBeVisible();
    await page.getByLabel('Email address *').fill(email);
    await page.getByLabel('Password *').fill(password);
    await page.getByRole('button', { name: 'Login' }).click();

    await expect(page).toHaveURL(/\/account$/);
    await expect(page.getByRole('heading', { level: 1, name: 'My account' })).toBeVisible();
    await expect(page.getByTestId('nav-sign-in')).toBeHidden();
  });
});
