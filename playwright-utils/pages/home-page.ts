import { type Page, expect } from '@playwright/test';

export class HomePage {
  constructor(private page: Page) {}

  async open() {
    await this.page.goto('/');
    await expect(this.page).toHaveURL(/\/$/);
  }

  async expectShopTitleVisible() {
    await expect(this.page).toHaveTitle(/Practice Software Testing - Toolshop/);
    await expect(this.page.getByRole('heading', { level: 1, name: 'Practice Software Testing - Toolshop' })).toBeVisible();
  }

  async expectProductsListed() {
    await expect(this.page.locator('a[data-test^="product-"]')).not.toHaveCount(0);
  }
}
