import { test, expect } from '@playwright/test';

test.describe('Home page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('User sees the shop header and navigation on the home page', async ({ page }) => {
    await expect(page).toHaveTitle(/Practice Software Testing - Toolshop/);
    await expect(page.getByRole('heading', { level: 1, name: 'Practice Software Testing - Toolshop' })).toBeVisible();
    await expect(page.getByTestId('nav-home')).toBeVisible();
    await expect(page.getByTestId('nav-contact')).toBeVisible();
    await expect(page.getByTestId('nav-sign-in')).toBeVisible();
  });

  test('User sees a list of products on the home page', async ({ page }) => {
    await expect(page.locator('a[data-test^="product-"]')).not.toHaveCount(0);
  });
});
