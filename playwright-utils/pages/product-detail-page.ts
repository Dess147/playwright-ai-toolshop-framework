import { type Page, expect } from '@playwright/test';

export class ProductDetailPage {
  constructor(private page: Page) {}

  async addToCart(quantity = 1) {
    const name = (await this.page.getByRole('heading', { level: 1 }).innerText()).trim();
    const unitPrice = (await this.page.getByTestId('unit-price').innerText()).trim();
    await this.page.getByTestId('quantity').fill(String(quantity));
    await this.page.getByTestId('add-to-cart').click();
    await expect(this.page.getByRole('alert')).toContainText('Product added to shopping cart');
    return { name, unitPrice };
  }

  async expectProductDetails(name: string) {
    await expect(this.page.getByRole('heading', { level: 1, name })).toBeVisible();
    await expect(this.page.getByTestId('unit-price')).toBeVisible();
    await expect(this.page.getByTestId('add-to-cart')).toBeVisible();
  }
}
