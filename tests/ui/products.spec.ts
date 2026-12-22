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
});
