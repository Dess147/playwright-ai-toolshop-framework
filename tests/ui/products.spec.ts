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

  test('User can reset a search', async ({ pom }) => {
    const allProductNames = await pom.productListPage.readProductNames();
    await pom.productListPage.searchForProduct(allProductNames[0].split(' ').at(-1)!);
    await pom.productListPage.resetSearch();
    await pom.productListPage.expectProductNames(allProductNames);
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
    await pom.productListPage.toggleFilter('Other');
    await pom.productListPage.expectProductNamesChangedFrom(allProductNames);
    await pom.productListPage.toggleFilter('Other');
    await pom.productListPage.expectProductNames(allProductNames);
  });

  test('User can filter products by brand', async ({ pom }) => {
    const allProductNames = await pom.productListPage.readProductNames();
    await pom.productListPage.toggleFilter('MightyCraft Hardware');
    await pom.productListPage.expectProductNamesChangedFrom(allProductNames);
    await pom.productListPage.toggleFilter('MightyCraft Hardware');
    await pom.productListPage.expectProductNames(allProductNames);
  });

  test('User can page through the product list', async ({ pom }) => {
    const firstPageProductNames = await pom.productListPage.readProductNames();
    await pom.productListPage.goToPage(2);
    await pom.productListPage.expectProductNamesChangedFrom(firstPageProductNames);
  });
});
