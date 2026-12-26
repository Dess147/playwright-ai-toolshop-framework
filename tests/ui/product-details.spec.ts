import { test } from '../../playwright-utils/fixtures';

test.describe('Product details', () => {
  test.beforeEach(async ({ pom }) => {
    await pom.homePage.open();
  });

  test('User can open a product\'s details from the list', async ({ pom }) => {
    const productName = await pom.productListPage.openFirstInStockProduct();
    await pom.productDetailPage.expectProductDetails(productName);
  });
});
