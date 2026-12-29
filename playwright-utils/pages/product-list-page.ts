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
    const searchResponse = this.page.waitForResponse((response) => response.url().endsWith('/products/search'));
    await this.page.getByTestId('search-query').fill(searchTerm);
    await this.page.getByTestId('search-submit').click();
    expect((await searchResponse).status()).toBe(200);
    await expect(this.page.getByTestId('search-term')).toHaveText(searchTerm);
  }

  async expectSearchResultsMatch(searchTerm: string) {
    const products = this.page.locator('a[data-test^="product-"]');
    const nameMatchingTerm = this.page.getByTestId('product-name').filter({ hasText: new RegExp(searchTerm, 'i') });
    await expect(products).not.toHaveCount(0);
    await expect(products.filter({ hasNot: nameMatchingTerm })).toHaveCount(0);
  }

  async sortBy(optionLabel: string) {
    const sortedResponse = this.page.waitForResponse((response) => response.url().endsWith('/products') && (response.request().postData() ?? '').includes('"sort"'));
    await this.page.getByTestId('sort').selectOption({ label: optionLabel });
    expect((await sortedResponse).status()).toBe(200);
  }

  async expectPricesSorted(order: 'ascending' | 'descending') {
    await expect(this.page.getByTestId('product-price').first()).toBeVisible();
    await expect.poll(async () => {
      const prices = (await this.page.getByTestId('product-price').allInnerTexts()).map((price) => Number(price.replace('$', '')));
      const expected = [...prices].sort((first, second) => (order === 'ascending' ? first - second : second - first));
      return prices.length > 1 && prices.join() === expected.join();
    }).toBe(true);
  }

  async readProductNames() {
    await expect(this.page.getByTestId('product-name').first()).toBeVisible();
    return this.page.getByTestId('product-name').allInnerTexts();
  }

  async toggleFilter(optionName: string) {
    await this.page.getByRole('checkbox', { name: optionName, exact: true }).click();
  }

  async resetSearch() {
    await this.page.getByTestId('search-reset').click();
    await expect(this.page.getByTestId('search-caption')).toBeHidden();
  }

  async goToPage(pageNumber: number) {
    const productsResponse = this.page.waitForResponse((response) => response.url().endsWith('/products') && response.ok());
    await this.page.getByRole('button', { name: `Page-${pageNumber}` }).click();
    await productsResponse;
  }

  async expectProductNames(expectedNames: string[]) {
    await expect.poll(() => this.page.getByTestId('product-name').allInnerTexts()).toEqual(expectedNames);
  }

  async expectProductNamesChangedFrom(previousNames: string[]) {
    await expect.poll(async () => {
      const names = await this.page.getByTestId('product-name').allInnerTexts();
      return names.length > 0 && names.join() !== previousNames.join();
    }).toBe(true);
  }

  async expectNoResults() {
    await expect(this.page.getByTestId('no-results')).toBeVisible();
    await expect(this.page.locator('a[data-test^="product-"]')).toHaveCount(0);
  }
}
