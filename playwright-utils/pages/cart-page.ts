import { type Page, expect } from '@playwright/test';

export class CartPage {
  constructor(private page: Page) {}

  async expectProductInCart(name: string, quantity: number, unitPrice: string) {
    const cartRow = this.page.getByRole('row').filter({ has: this.page.getByTestId('product-title').filter({ hasText: name }) });
    const linePrice = ((Math.round(Number(unitPrice) * 100) * quantity) / 100).toFixed(2);
    await expect(cartRow).toBeVisible();
    await expect(cartRow.getByTestId('product-quantity')).toHaveValue(String(quantity));
    await expect(cartRow.getByTestId('line-price')).toHaveText(`$${linePrice}`);
  }

  async updateQuantity(name: string, quantity: number) {
    const cartRow = this.page.getByRole('row').filter({ has: this.page.getByTestId('product-title').filter({ hasText: name }) });
    await cartRow.getByTestId('product-quantity').fill(String(quantity));
    await cartRow.getByTestId('product-quantity').blur();
    await expect(this.page.getByRole('alert', { name: 'Product quantity updated.' })).toBeVisible();
  }

  async removeProduct(name: string) {
    const cartRow = this.page.getByRole('row').filter({ has: this.page.getByTestId('product-title').filter({ hasText: name }) });
    await cartRow.locator('.btn-danger').click();
    await expect(cartRow).toBeHidden();
  }

  async expectCartEmpty() {
    await expect(this.page.getByText('The cart is empty. Nothing to display.')).toBeVisible();
  }

  async proceedToCheckout() {
    await this.page.getByTestId('proceed-1').click();
    await expect(this.page.getByTestId('proceed-2')).toBeVisible();
  }
}
