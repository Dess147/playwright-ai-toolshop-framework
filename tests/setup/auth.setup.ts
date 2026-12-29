import { test as setup, expect } from '@playwright/test';
import { getToolshopCredentials } from '../../playwright-utils/helpers/credentials';

const customerAuthFile = '.auth/customer.json';

setup('authenticate as customer', async ({ page }) => {
  const { email, password } = getToolshopCredentials('customer');
  await page.goto('/');
  await page.getByTestId('nav-sign-in').click();
  await page.getByLabel('Email address *').fill(email);
  await page.getByLabel('Password *').fill(password);
  await page.getByRole('button', { name: 'Login' }).click();
  await expect(page).toHaveURL(/\/account$/);
  await page.context().storageState({ path: customerAuthFile });
});
