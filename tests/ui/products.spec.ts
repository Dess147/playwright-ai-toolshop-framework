import { randomUUID } from 'crypto';
import { test } from '../../playwright-utils/fixtures';

test.describe('Product search', () => {
  test.beforeEach(async ({ pom }) => {
    await pom.homePage.open();
  });

  test('User can search for a product by name', async ({ pom }) => {
    const productName = await pom.productListPage.readFirstProductName();
    const searchTerm = productName.split(' ').at(-1)!;
    await pom.productListPage.searchForProduct(searchTerm);
    await pom.productListPage.expectSearchResultsMatch(searchTerm);
  });

  test('User sees a message when no products match the search', async ({ pom }) => {
    const searchTerm = `zz${randomUUID().replaceAll('-', '')}`;
    await pom.productListPage.searchForProduct(searchTerm);
    await pom.productListPage.expectNoResults();
  });
});

test.describe('Product sorting and filtering', () => {
  test.beforeEach(async ({ pom }) => {
    await pom.homePage.open();
  });

  test('User can sort products by price', async ({ pom }) => {
    await pom.productListPage.sortBy('Price (Low - High)');
    await pom.productListPage.expectPricesSorted('ascending');
    await pom.productListPage.sortBy('Price (High - Low)');
    await pom.productListPage.expectPricesSorted('descending');
  });

  test('User can filter products by category', async ({ pom }) => {
    const allProductNames = await pom.productListPage.readProductNames();
    await pom.productListPage.toggleCategory('Other');
    await pom.productListPage.expectProductNamesChangedFrom(allProductNames);
    await pom.productListPage.toggleCategory('Other');
    await pom.productListPage.expectProductNames(allProductNames);
  });
});
