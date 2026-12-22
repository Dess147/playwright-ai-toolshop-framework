import { type Page, expect } from '@playwright/test';

export class ProductListPage {
  constructor(private page: Page) {}

  async readFirstProductName() {
    const firstProductName = this.page.locator('a[data-test^="product-"]').first().getByTestId('product-name');
    await expect(firstProductName).toBeVisible();
    return (await firstProductName.innerText()).trim();
  }

  async openFirstInStockProduct() {
    const firstProduct = this.page.locator('a[data-test^="product-"]').filter({ hasNot: this.page.getByTestId('out-of-stock') }).first();
    const name = (await firstProduct.getByTestId('product-name').innerText()).trim();
    await firstProduct.click();
    await expect(this.page).toHaveURL(/\/product\/[^/]+$/);
    return name;
  }

  async searchForProduct(searchTerm: string) {
    await this.page.getByTestId('search-query').fill(searchTerm);
    await this.page.getByTestId('search-submit').click();
    await expect(this.page.getByTestId('search-term')).toHaveText(searchTerm);
  }

  async expectSearchResultsMatch(searchTerm: string) {
    const products = this.page.locator('a[data-test^="product-"]');
    const nameMatchingTerm = this.page.getByTestId('product-name').filter({ hasText: new RegExp(searchTerm, 'i') });
    await expect(products).not.toHaveCount(0);
    await expect(products.filter({ hasNot: nameMatchingTerm })).toHaveCount(0);
  }
}
