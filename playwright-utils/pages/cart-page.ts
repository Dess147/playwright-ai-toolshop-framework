import { type Page, expect } from '@playwright/test';

export class CartPage {
  constructor(private page: Page) {}

  async expectProductInCart(name: string, quantity: number, linePrice: string) {
    const cartRow = this.page.getByRole('row').filter({ has: this.page.getByTestId('product-title').filter({ hasText: name }) });
    await expect(cartRow).toBeVisible();
    await expect(cartRow.getByTestId('product-quantity')).toHaveValue(String(quantity));
    await expect(cartRow.getByTestId('line-price')).toHaveText(`$${linePrice}`);
  }
}
